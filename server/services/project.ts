import { slugify } from '#shared/utils/slugify'
import type { FieldErrors, ListQuery, PaginationMeta } from '#shared/types/api'
import type {
  CreateProjectDto,
  ProjectListItem,
  ProjectResponse,
  UpdateProjectDto,
  UpdateProjectFeaturedDto,
  UpdateProjectPublishedDto,
} from '#shared/types/project'
import { projectRepository, type ProjectRepository } from '../repositories/projects'
import { uploadService, type UploadService } from './upload'

const UNUSED_FILE_MAX_AGE_MS = 24 * 60 * 60 * 1000
const MAX_SAVE_ATTEMPTS = 3

type ProjectFiles = {
  coverImage: string | null
  images: { image: string }[]
}

export class ProjectService {
  constructor(
    private readonly projectRepository: ProjectRepository,
    private readonly uploadService: UploadService,
  ) {}

  async getProjects(query: ListQuery): Promise<{ items: ProjectListItem[]; meta: PaginationMeta }> {
    const { items, total } = await this.projectRepository.findAll(query)

    return { items: await this.withSkills(items), meta: paginationMeta(query, total) }
  }

  async getProjectById(id: string): Promise<ProjectResponse> {
    const project = await this.projectRepository.findById(id)

    if (!project) throw apiError('NOT_FOUND', 'Project not found')

    const [[projectWithSkills], images] = await Promise.all([
      this.withSkills([project]),
      this.projectRepository.findImagesByProjectId(id),
    ])

    return { ...projectWithSkills!, images }
  }

  async createProject(createProjectDto: CreateProjectDto): Promise<ProjectResponse> {
    await this.ensureFilesExist(createProjectDto)

    const { id } = await this.saveProject(
      () => this.createSlug(createProjectDto.title),
      (slug) => this.projectRepository.create(createProjectDto, slug),
    )

    return this.getProjectById(id)
  }

  async updateProject(id: string, updateProjectDto: UpdateProjectDto): Promise<ProjectResponse> {
    const previous = await this.getProjectById(id)
    const previousPaths = this.getPaths(previous)
    const paths = this.getPaths(updateProjectDto)

    await this.ensureFilesExist(updateProjectDto, previousPaths)
    await this.releaseFiles(previousPaths.filter((path) => !paths.includes(path)))

    const isSlugUnchanged = slugify(updateProjectDto.title) === slugify(previous.title)

    const project = await this.saveProject(
      async () => (isSlugUnchanged ? previous.slug : this.createSlug(updateProjectDto.title, id)),
      (slug) => this.projectRepository.update(id, updateProjectDto, slug),
    )

    if (!project) throw apiError('NOT_FOUND', 'Project not found')

    return this.getProjectById(id)
  }

  async updateProjectFeatured(
    id: string,
    updateProjectFeaturedDto: UpdateProjectFeaturedDto,
  ): Promise<void> {
    const project = await this.projectRepository.updateFeatured(id, updateProjectFeaturedDto)

    if (!project) throw apiError('NOT_FOUND', 'Project not found')
  }

  async updateProjectPublished(
    id: string,
    updateProjectPublishedDto: UpdateProjectPublishedDto,
  ): Promise<void> {
    const project = await this.projectRepository.updatePublished(id, updateProjectPublishedDto)

    if (!project) throw apiError('NOT_FOUND', 'Project not found')
  }

  async deleteProject(id: string): Promise<void> {
    const project = await this.getProjectById(id)
    const deleted = await this.projectRepository.delete(id)

    if (!deleted) throw apiError('NOT_FOUND', 'Project not found')

    await this.releaseFiles(this.getPaths(project))
  }

  async deleteUnusedFiles(): Promise<void> {
    try {
      const date = new Date(Date.now() - UNUSED_FILE_MAX_AGE_MS)
      const paths = await this.uploadService.findFilesOlderThan('projects', date)

      for (const path of paths) await this.deleteUnusedFile(path, date)
    } catch (error) {
      console.error('Failed to delete unused project files', error)
    }
  }

  private async withSkills<T extends { id: string }>(projects: T[]) {
    const skills = await this.projectRepository.findSkillsByProjectIds(projects.map(({ id }) => id))
    const skillsByProject = Map.groupBy(skills, (skill) => skill.projectId)

    return projects.map((project) => ({
      ...project,
      skills: (skillsByProject.get(project.id) ?? []).map(({ id, name }) => ({ id, name })),
    }))
  }

  private async createSlug(title: string, ignoredId?: string) {
    const base = slugify(title)
    const takenSlugs = await this.projectRepository.findSlugsStartingWith(base, ignoredId)
    let slug = base

    for (let suffix = 2; takenSlugs.includes(slug); suffix++) slug = `${base}-${suffix}`

    return slug
  }

  private async saveProject<T>(
    getSlug: () => Promise<string>,
    save: (slug: string) => Promise<T>,
    attempt = 1,
  ): Promise<T> {
    try {
      return await save(await getSlug())
    } catch (error) {
      if (isUniqueViolation(error) && attempt < MAX_SAVE_ATTEMPTS) {
        return this.saveProject(getSlug, save, attempt + 1)
      }

      if (isForeignKeyViolation(error)) {
        throw apiError('VALIDATION_FAILED', 'Validation failed', {
          skillIds: ['Some skills no longer exist. Please choose them again.'],
        })
      }

      throw error
    }
  }

  private getPaths({ coverImage, images }: ProjectFiles) {
    return [...(coverImage ? [coverImage] : []), ...images.map(({ image }) => image)]
  }

  private async ensureFilesExist({ coverImage, images }: ProjectFiles, knownPaths: string[] = []) {
    const isMissing = async (path: string) =>
      !knownPaths.includes(path) && !(await this.uploadService.reserveFile(path))

    const [isCoverMissing, missingImages] = await Promise.all([
      coverImage ? isMissing(coverImage) : false,
      Promise.all(images.map(({ image }) => isMissing(image))),
    ])

    const errors: FieldErrors = {}

    if (isCoverMissing) {
      errors.coverImage = ['Cover image not found. Please upload it again.']
    }

    if (missingImages.includes(true)) {
      errors.images = missingImages.flatMap((missing, index) =>
        missing ? [`Image ${index + 1} not found. Please upload it again.`] : [],
      )
    }

    if (Object.keys(errors).length) throw apiError('VALIDATION_FAILED', 'Validation failed', errors)
  }

  private async releaseFiles(paths: string[]) {
    await Promise.all(paths.map((path) => this.uploadService.touchFile(path)))
  }

  private async deleteUnusedFile(path: string, date: Date) {
    if (await this.projectRepository.isImageUsed(path)) return

    await this.uploadService.deleteFileOlderThan(path, date)
  }
}

export const projectService = new ProjectService(projectRepository, uploadService)
