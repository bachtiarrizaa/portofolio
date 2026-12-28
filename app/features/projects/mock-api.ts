import type { ApiSuccess, ErrorCode, FieldErrors, SuccessCode } from '#shared/types/api'
import type {
  CreateProjectDto,
  ProjectResponse,
  UpdateProjectDto,
  UpdateProjectFeaturedDto,
  UpdateProjectPublishedDto,
} from '#shared/types/project'
import type { SkillResponse } from '#shared/types/skill'
import type { SkillCategoryResponse } from '#shared/types/skill-category'
import { projectListItemSchema } from '#shared/schemas/project'
import { errorCodes, successCodes } from '#shared/utils/api-codes'
import { slugify } from '#shared/utils/slugify'

type MockOptions = {
  method?: 'POST' | 'PUT' | 'DELETE'
  query?: { page?: number; perPage?: number; search?: string }
  body?: CreateProjectDto | UpdateProjectDto | UpdateProjectFeaturedDto | UpdateProjectPublishedDto
}

type Sample = Partial<Omit<ProjectResponse, 'id' | 'title' | 'skills' | 'images'>> & {
  title: string
  skills?: string[]
  images?: { image: string; caption: string | null }[]
}

const DEMO = 'https://example.com'
const REPO = 'https://github.com'

const samples: Sample[] = [
  {
    title: 'Inventory API',
    role: 'Backend Developer',
    summary: 'REST API for tracking warehouse stock in real time.',
    problem: 'Stock was tracked in separate spreadsheets that were often out of date.',
    solution: 'Built an API with stock movements stored as transactions, so totals always match.',
    result: 'Stock reports are ready in seconds instead of half a day.',
    coverImage: cover('#0e7490'),
    images: [
      { image: cover('#155e75'), caption: 'Stock list' },
      { image: cover('#0f766e'), caption: null },
    ],
    startedOn: '2026-01-05',
    finishedOn: '2026-03-20',
    demoUrl: DEMO,
    repoUrl: REPO,
    isFeatured: true,
    isPublished: true,
    skills: ['Node.js', 'PostgreSQL', 'Docker', 'REST API'],
  },
  {
    title: 'Portfolio',
    role: 'Fullstack Developer',
    coverImage: cover('#4d7c0f'),
    startedOn: '2026-12-19',
    repoUrl: REPO,
    skills: ['Nuxt'],
  },
  { title: 'Chat App' },
  {
    title: 'Online Store',
    role: 'Frontend Developer',
    coverImage: cover('#b45309'),
    startedOn: '2025-08-01',
    finishedOn: '2025-11-30',
    demoUrl: DEMO,
    isPublished: true,
    skills: ['Vue', 'Tailwind CSS'],
  },
  {
    title: 'Warehouse Stock Reporting and Forecasting Dashboard for Regional Branches',
    role: 'Fullstack Developer',
    startedOn: '2025-02-10',
    finishedOn: '2025-07-15',
    repoUrl: REPO,
    isFeatured: true,
    skills: ['Vue', 'Node.js', 'PostgreSQL'],
  },
  { title: 'URL Shortener', startedOn: '2025-01-03', finishedOn: '2025-01-28', repoUrl: REPO },
  { title: 'Booking System', role: 'Backend Developer', skills: ['Node.js', 'Redis'] },
  { title: 'Expense Tracker', coverImage: cover('#7e22ce'), startedOn: '2024-10-01' },
  { title: 'Recipe Finder', role: 'Frontend Developer', demoUrl: DEMO, skills: ['Vue'] },
  { title: 'Weather Widget', isPublished: true, demoUrl: DEMO, repoUrl: REPO },
  { title: 'Task Board', role: 'Fullstack Developer', skills: ['Nuxt', 'PostgreSQL'] },
  { title: 'Blog Engine', startedOn: '2023-05-01', finishedOn: '2023-09-01', skills: ['Node.js'] },
]

const projects: ProjectResponse[] = samples.map(({ skills = [], images = [], ...sample }) => ({
  id: crypto.randomUUID(),
  slug: slugify(sample.title),
  role: null,
  summary: null,
  problem: null,
  solution: null,
  result: null,
  coverImage: null,
  startedOn: null,
  finishedOn: null,
  demoUrl: null,
  repoUrl: null,
  isFeatured: false,
  isPublished: false,
  ...sample,
  skills: skills.map((name) => ({ id: crypto.randomUUID(), name })),
  images: withIds(images),
}))

export function useMockProjectApi() {
  const realApi = useApi()

  return async function api<T>(url: string, options: MockOptions = {}): Promise<T> {
    await new Promise((resolve) => setTimeout(resolve, 400))

    const skills =
      options.body && 'skillIds' in options.body
        ? await realApi<ApiSuccess<SkillCategoryResponse[]>>('/api/admin/skill-categories', {
            query: { perPage: 100 },
          }).then((response) => response.data.flatMap((category) => category.skills))
        : []

    return structuredClone(handle(url, options, skills)) as T
  }
}

export async function mockUploadImage(file: File) {
  await new Promise((resolve) => setTimeout(resolve, 400))

  return URL.createObjectURL(file)
}

function handle(url: string, { method, query, body }: MockOptions, skills: SkillResponse[]) {
  const [, id, action] = url.replace('/api/admin/', '').split('/')

  if (!id) {
    return method === 'POST' ? createProject(body as CreateProjectDto, skills) : listProjects(query)
  }

  const project = projects.find((item) => item.id === id)
  if (!project) throw failure('NOT_FOUND', 'Project not found')

  if (!method) return success('DETAIL_DATA', 'Project retrieved', project)
  if (method === 'DELETE') return deleteProject(project)
  if (!action) return updateProject(project, body as UpdateProjectDto, skills)

  Object.assign(project, body)

  const message =
    action === 'featured'
      ? project.isFeatured
        ? 'Project featured'
        : 'Project unfeatured'
      : project.isPublished
        ? 'Project published'
        : 'Project unpublished'

  return success('DATA_UPDATED', message, null)
}

function listProjects({ page = 1, perPage = 10, search = '' }: MockOptions['query'] = {}) {
  const term = search.toLowerCase()
  const matches = projects.filter(({ title, skills }) =>
    [title, ...skills.map((skill) => skill.name)].some((text) => text.toLowerCase().includes(term)),
  )
  const total = matches.length

  return {
    ...success(
      'LIST_DATA',
      'Projects retrieved',
      projectListItemSchema.array().parse(matches.slice((page - 1) * perPage, page * perPage)),
    ),
    meta: { page, perPage, total, totalPages: Math.ceil(total / perPage) },
  }
}

function createProject({ skillIds, images, ...data }: CreateProjectDto, skills: SkillResponse[]) {
  const project = {
    ...data,
    id: crypto.randomUUID(),
    slug: uniqueSlug(data.title),
    images: withIds(images),
    skills: pickSkills(skillIds, skills),
  }
  projects.unshift(project)

  return success('DATA_CREATED', 'Project created', project)
}

function updateProject(
  project: ProjectResponse,
  { skillIds, images, ...data }: UpdateProjectDto,
  skills: SkillResponse[],
) {
  const slug =
    slugify(data.title) === slugify(project.title)
      ? project.slug
      : uniqueSlug(data.title, project.id)

  Object.assign(project, data, {
    slug,
    images: withIds(images),
    skills: pickSkills(skillIds, [...skills, ...project.skills]),
  })

  return success('DATA_UPDATED', 'Project updated', project)
}

function deleteProject(project: ProjectResponse) {
  projects.splice(projects.indexOf(project), 1)

  return success('DATA_DELETED', 'Project deleted', null)
}

function withIds(images: CreateProjectDto['images']) {
  return images.map((image) => ({ id: crypto.randomUUID(), ...image }))
}

function pickSkills(ids: string[], skills: SkillResponse[]) {
  return skills.filter(
    (skill, index) =>
      ids.includes(skill.id) && skills.findIndex((item) => item.id === skill.id) === index,
  )
}

function uniqueSlug(title: string, ignoredId?: string) {
  const base = slugify(title)
  let slug = base

  for (
    let suffix = 2;
    projects.some((project) => project.id !== ignoredId && project.slug === slug);
    suffix++
  ) {
    slug = `${base}-${suffix}`
  }

  return slug
}

function cover(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="${color}"/><rect x="16" y="16" width="128" height="68" rx="6" fill="#fff" opacity=".85"/></svg>`

  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function success<T>(code: SuccessCode, message: string, data: T): ApiSuccess<T> {
  return { success: true, code, statusCode: successCodes[code], message, data }
}

function failure(code: ErrorCode, message: string, errors?: FieldErrors) {
  return Object.assign(new Error(message), {
    data: { success: false, code, statusCode: errorCodes[code], message, errors },
  })
}
