import type { ListQuery, PaginationMeta } from '#shared/types/api'

export function paginationMeta({ page, perPage }: ListQuery, total: number): PaginationMeta {
  return { page, perPage, total, totalPages: Math.ceil(total / perPage) }
}
