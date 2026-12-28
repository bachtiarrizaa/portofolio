import type { ApiSuccess, SuccessCode } from '#shared/types/api'
import type {
  ProjectListItem,
  UpdateProjectFeaturedDto,
  UpdateProjectPublishedDto,
} from '#shared/types/project'
import { errorCodes, successCodes } from '#shared/utils/api-codes'

type MockOptions = {
  method?: 'PUT'
  query?: { page?: number; perPage?: number; search?: string }
  body?: UpdateProjectFeaturedDto | UpdateProjectPublishedDto
}

type Sample = Partial<Omit<ProjectListItem, 'id' | 'title' | 'skills'>> & {
  title: string
  skills?: string[]
}

const DEMO = 'https://example.com'
const REPO = 'https://github.com'

const samples: Sample[] = [
  {
    title: 'Inventory API',
    role: 'Backend Developer',
    coverImage: cover('#0e7490'),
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

const projects: ProjectListItem[] = samples.map(({ skills = [], ...sample }) => ({
  id: crypto.randomUUID(),
  role: null,
  coverImage: null,
  startedOn: null,
  finishedOn: null,
  demoUrl: null,
  repoUrl: null,
  isFeatured: false,
  isPublished: false,
  ...sample,
  skills: skills.map((name) => ({ id: crypto.randomUUID(), name })),
}))

export function useMockProjectApi() {
  return async function api<T>(url: string, options: MockOptions = {}): Promise<T> {
    await new Promise((resolve) => setTimeout(resolve, 400))

    return structuredClone(handle(url, options)) as T
  }
}

function handle(url: string, { method, query, body }: MockOptions) {
  if (!method) return listProjects(query)

  const [id, action] = url.replace('/api/admin/projects/', '').split('/')
  const project = projects.find((item) => item.id === id)
  if (!project) throw notFound()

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
      matches.slice((page - 1) * perPage, page * perPage),
    ),
    meta: { page, perPage, total, totalPages: Math.ceil(total / perPage) },
  }
}

function cover(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><rect width="160" height="100" fill="${color}"/><rect x="16" y="16" width="128" height="68" rx="6" fill="#fff" opacity=".85"/></svg>`

  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function success<T>(code: SuccessCode, message: string, data: T): ApiSuccess<T> {
  return { success: true, code, statusCode: successCodes[code], message, data }
}

function notFound() {
  const message = 'Project not found'

  return Object.assign(new Error(message), {
    data: { success: false, code: 'NOT_FOUND', statusCode: errorCodes.NOT_FOUND, message },
  })
}
