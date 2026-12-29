import { and, asc, count, desc, eq, ilike, inArray, like, ne, or } from 'drizzle-orm'
import { projectImages } from '../db/schema/project-images'
import { projectSkills } from '../db/schema/project-skills'
import { projects } from '../db/schema/projects'
import { skillCategories } from '../db/schema/skill-categories'
import { skills } from '../db/schema/skills'
import type { ListQuery } from '#shared/types/api'
import type {
  CreateProjectDto,
  UpdateProjectDto,
  UpdateProjectFeaturedDto,
  UpdateProjectPublishedDto,
} from '#shared/types/project'

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

const projectListColumns = {
  id: projects.id,
  title: projects.title,
  role: projects.role,
  coverImage: projects.coverImage,
  startedOn: projects.startedOn,
  finishedOn: projects.finishedOn,
  demoUrl: projects.demoUrl,
  repoUrl: projects.repoUrl,
  isFeatured: projects.isFeatured,
  isPublished: projects.isPublished,
}

const projectColumns = {
  ...projectListColumns,
  slug: projects.slug,
  summary: projects.summary,
  problem: projects.problem,
  solution: projects.solution,
  result: projects.result,
}

export class ProjectRepository {
  async findAll({ page, perPage, search }: ListQuery) {
    const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`
    const where = search
      ? or(
          ilike(projects.title, pattern),
          inArray(
            projects.id,
            db
              .select({ id: projectSkills.projectId })
              .from(projectSkills)
              .innerJoin(skills, eq(skills.id, projectSkills.skillId))
              .where(ilike(skills.name, pattern)),
          ),
        )
      : undefined

    const [items, [result]] = await Promise.all([
      db
        .select(projectListColumns)
        .from(projects)
        .where(where)
        .orderBy(desc(projects.createdAt), desc(projects.id))
        .limit(perPage)
        .offset((page - 1) * perPage),
      db.select({ total: count() }).from(projects).where(where),
    ])

    return { items, total: result?.total ?? 0 }
  }

  async findById(id: string) {
    const [project] = await db.select(projectColumns).from(projects).where(eq(projects.id, id))

    return project ?? null
  }

  async findSkillsByProjectIds(projectIds: string[]) {
    if (!projectIds.length) return []

    return db
      .select({ id: skills.id, name: skills.name, projectId: projectSkills.projectId })
      .from(projectSkills)
      .innerJoin(skills, eq(skills.id, projectSkills.skillId))
      .innerJoin(skillCategories, eq(skillCategories.id, skills.categoryId))
      .where(inArray(projectSkills.projectId, projectIds))
      .orderBy(asc(skillCategories.sortOrder), asc(skills.createdAt), asc(skills.id))
  }

  async findImagesByProjectId(projectId: string) {
    return db
      .select({
        id: projectImages.id,
        image: projectImages.image,
        caption: projectImages.caption,
      })
      .from(projectImages)
      .where(eq(projectImages.projectId, projectId))
      .orderBy(asc(projectImages.sortOrder))
  }

  async findSlugsStartingWith(slug: string, ignoredId?: string) {
    const items = await db
      .select({ slug: projects.slug })
      .from(projects)
      .where(
        and(
          or(eq(projects.slug, slug), like(projects.slug, `${slug}-%`)),
          ignoredId ? ne(projects.id, ignoredId) : undefined,
        ),
      )

    return items.map((item) => item.slug)
  }

  async isImageUsed(image: string) {
    const [[project], [projectImage]] = await Promise.all([
      db.select({ id: projects.id }).from(projects).where(eq(projects.coverImage, image)).limit(1),
      db
        .select({ id: projectImages.id })
        .from(projectImages)
        .where(eq(projectImages.image, image))
        .limit(1),
    ])

    return !!project || !!projectImage
  }

  async create({ skillIds, images, ...data }: CreateProjectDto, slug: string) {
    return db.transaction(async (tx) => {
      const [project] = await tx
        .insert(projects)
        .values({ ...data, slug })
        .returning({ id: projects.id })

      await this.insertRelations(tx, project!.id, skillIds, images)

      return project!
    })
  }

  async update(id: string, { skillIds, images, ...data }: UpdateProjectDto, slug: string) {
    return db.transaction(async (tx) => {
      const [project] = await tx
        .update(projects)
        .set({ ...data, slug })
        .where(eq(projects.id, id))
        .returning({ id: projects.id })

      if (!project) return null

      await tx.delete(projectSkills).where(eq(projectSkills.projectId, id))
      await tx.delete(projectImages).where(eq(projectImages.projectId, id))
      await this.insertRelations(tx, id, skillIds, images)

      return project
    })
  }

  async updateFeatured(id: string, updateProjectFeaturedDto: UpdateProjectFeaturedDto) {
    const [project] = await db
      .update(projects)
      .set(updateProjectFeaturedDto)
      .where(eq(projects.id, id))
      .returning({ id: projects.id })

    return project ?? null
  }

  async updatePublished(id: string, updateProjectPublishedDto: UpdateProjectPublishedDto) {
    const [project] = await db
      .update(projects)
      .set(updateProjectPublishedDto)
      .where(eq(projects.id, id))
      .returning({ id: projects.id })

    return project ?? null
  }

  async delete(id: string) {
    const [project] = await db
      .delete(projects)
      .where(eq(projects.id, id))
      .returning({ id: projects.id })

    return project ?? null
  }

  private async insertRelations(
    tx: Transaction,
    projectId: string,
    skillIds: CreateProjectDto['skillIds'],
    images: CreateProjectDto['images'],
  ) {
    if (skillIds.length) {
      await tx
        .insert(projectSkills)
        .values([...new Set(skillIds)].map((skillId) => ({ projectId, skillId })))
    }

    if (images.length) {
      await tx
        .insert(projectImages)
        .values(images.map((image, sortOrder) => ({ ...image, projectId, sortOrder })))
    }
  }
}

export const projectRepository = new ProjectRepository()
