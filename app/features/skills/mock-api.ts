import type { ApiSuccess, ErrorCode, FieldErrors, SuccessCode } from '#shared/types/api'
import type { CreateSkillDto, UpdateSkillDto } from '#shared/types/skill'
import type {
  CreateSkillCategoryDto,
  MoveSkillCategoryDto,
  SkillCategoryResponse,
} from '#shared/types/skill-category'
import { errorCodes, successCodes } from '#shared/utils/api-codes'

type MockOptions = {
  method?: 'POST' | 'PUT' | 'DELETE'
  query?: { page?: number; perPage?: number; search?: string }
  body?: CreateSkillCategoryDto | CreateSkillDto | UpdateSkillDto | MoveSkillCategoryDto
}

const BASE = '/api/admin'

function toSkill(name: string) {
  return { id: crypto.randomUUID(), name }
}

let categories: SkillCategoryResponse[] = Object.entries({
  Backend: ['Node.js', 'PostgreSQL', 'REST API'],
  Frontend: ['Vue', 'Nuxt', 'Tailwind CSS'],
  DevOps: ['Docker', 'Nginx'],
  Testing: ['Vitest'],
  Tools: ['Git', 'Postman'],
  Cloud: [],
}).map(([name, skills]) => ({ id: crypto.randomUUID(), name, skills: skills.map(toSkill) }))

export function useMockSkillApi() {
  return async function api<T>(url: string, options: MockOptions = {}): Promise<T> {
    await new Promise((resolve) => setTimeout(resolve, 400))

    return structuredClone(handle(url.replace(BASE, ''), options)) as T
  }
}

function handle(path: string, { method, query, body }: MockOptions) {
  const [, resource, id, action] = path.split('/')

  if (resource === 'skill-categories') {
    if (!method) return listCategories(query)
    if (action === 'move') return moveCategory(id!, body as MoveSkillCategoryDto)
    if (method === 'POST') return createCategory(body as CreateSkillCategoryDto)
    if (method === 'PUT') return updateCategory(id!, body as CreateSkillCategoryDto)
    return deleteCategory(id!)
  }

  if (method === 'POST') return createSkill(body as CreateSkillDto)
  if (method === 'PUT') return updateSkill(id!, body as UpdateSkillDto)
  return deleteSkill(id!)
}

function listCategories({ page = 1, perPage = 10, search = '' }: MockOptions['query'] = {}) {
  const term = search.toLowerCase()
  const matches = categories.filter((category) =>
    [category, ...category.skills].some((item) => item.name.toLowerCase().includes(term)),
  )
  const total = matches.length
  const items = matches.slice((page - 1) * perPage, page * perPage)

  return {
    ...success('LIST_DATA', 'Skill categories retrieved', items),
    meta: { page, perPage, total, totalPages: Math.ceil(total / perPage) },
  }
}

function createCategory({ name }: CreateSkillCategoryDto) {
  ensureUnique(categories, name, 'Category already exists')

  const category = { id: crypto.randomUUID(), name, skills: [] }
  categories.push(category)

  return success('DATA_CREATED', 'Skill category created', category)
}

function updateCategory(id: string, { name }: CreateSkillCategoryDto) {
  const category = findCategory(id)
  ensureUnique(categories, name, 'Category already exists', id)
  category.name = name

  return success('DATA_UPDATED', 'Skill category updated', category)
}

function deleteCategory(id: string) {
  if (findCategory(id).skills.length) {
    throw failure('CONFLICT', 'Move or delete the skills in this category first')
  }

  categories = categories.filter((category) => category.id !== id)

  return success('DATA_DELETED', 'Skill category deleted', null)
}

function createSkill({ name, categoryId }: CreateSkillDto) {
  const category = findCategory(categoryId)
  ensureUnique(allSkills(), name, 'Skill already exists')

  const skill = toSkill(name)
  category.skills.push(skill)

  return success('DATA_CREATED', 'Skill created', skill)
}

function updateSkill(id: string, { name }: UpdateSkillDto) {
  const category = findCategoryBySkill(id)
  ensureUnique(allSkills(), name, 'Skill already exists', id)

  const skill = category.skills.find((item) => item.id === id)!
  skill.name = name

  return success('DATA_UPDATED', 'Skill updated', skill)
}

function deleteSkill(id: string) {
  const category = findCategoryBySkill(id)
  category.skills = category.skills.filter((skill) => skill.id !== id)

  return success('DATA_DELETED', 'Skill deleted', null)
}

function moveCategory(id: string, { direction }: MoveSkillCategoryDto) {
  const from = categories.indexOf(findCategory(id))
  const to = direction === 'up' ? from - 1 : from + 1

  if (to >= 0 && to < categories.length) {
    categories.splice(to, 0, ...categories.splice(from, 1))
  }

  return success('DATA_UPDATED', 'Category order updated', null)
}

function allSkills() {
  return categories.flatMap((category) => category.skills)
}

function findCategory(id: string) {
  const category = categories.find((item) => item.id === id)
  if (!category) throw failure('NOT_FOUND', 'Skill category not found')

  return category
}

function findCategoryBySkill(id: string) {
  const category = categories.find((item) => item.skills.some((skill) => skill.id === id))
  if (!category) throw failure('NOT_FOUND', 'Skill not found')

  return category
}

function ensureUnique(
  items: { id: string; name: string }[],
  name: string,
  message: string,
  ignoredId?: string,
) {
  const isTaken = items.some(
    (item) => item.id !== ignoredId && item.name.toLowerCase() === name.toLowerCase(),
  )

  if (isTaken) throw failure('CONFLICT', message, { name: [message] })
}

function success<T>(code: SuccessCode, message: string, data: T): ApiSuccess<T> {
  return { success: true, code, statusCode: successCodes[code], message, data }
}

function failure(code: ErrorCode, message: string, errors?: FieldErrors) {
  return Object.assign(new Error(message), {
    data: { success: false, code, statusCode: errorCodes[code], message, errors },
  })
}
