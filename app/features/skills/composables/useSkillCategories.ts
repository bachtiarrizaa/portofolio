import { refDebounced } from '@vueuse/core'
import type { ApiSuccess } from '#shared/types/api'
import type { MoveSkillCategoryDto, SkillCategoryResponse } from '#shared/types/skill-category'
import { useMockSkillApi } from '../mock-api'
import { useSkillCategoryMutations } from './useSkillCategoryMutations'

export function useSkillCategories() {
  const api = useMockSkillApi()
  const { moveCategory: saveMove } = useSkillCategoryMutations()

  const categories = ref<SkillCategoryResponse[]>([])
  const total = ref(0)
  const page = ref(1)
  const perPage = ref(10)
  const search = ref('')
  const appliedSearch = ref('')
  const openIds = ref<string[]>([])
  const isLoading = ref(true)
  const hasError = ref(false)

  const debouncedSearch = refDebounced(search, 300)
  const isSearching = computed(() => !!search.value.trim() || !!appliedSearch.value)
  const firstRow = computed(() => (page.value - 1) * perPage.value)

  let openIdsBeforeSearch: string[] | null = null
  let openedFor = ''
  let latestRequest = 0
  let latestMove = 0
  let moveQueue = Promise.resolve()

  async function fetchCategories() {
    const request = ++latestRequest
    const term = debouncedSearch.value.trim()
    isLoading.value = true
    hasError.value = false

    try {
      const response = await api<ApiSuccess<SkillCategoryResponse[]>>(
        '/api/admin/skill-categories',
        { query: { page: page.value, perPage: perPage.value, search: term || undefined } },
      )
      if (request !== latestRequest) return

      total.value = response.meta?.total ?? response.data.length

      const lastPage = Math.max(1, Math.ceil(total.value / perPage.value))
      if (page.value > lastPage) {
        page.value = lastPage
        return
      }

      categories.value = response.data
      appliedSearch.value = term
      openMatches(term)
    } catch (error) {
      if (request !== latestRequest) return

      hasError.value = true
      categories.value = []
      total.value = 0
      notify.error(toApiError(error)?.message ?? 'Failed to load skills. Please try again.')
    } finally {
      if (request === latestRequest) isLoading.value = false
    }
  }

  function openMatches(term: string) {
    if (!term) {
      if (openIdsBeforeSearch) openIds.value = openIdsBeforeSearch
      openIdsBeforeSearch = null
      openedFor = ''
      return
    }

    openIdsBeforeSearch ??= openIds.value

    const results = [term, page.value, perPage.value].join('|')
    if (results === openedFor) return

    openedFor = results
    openIds.value = categories.value
      .filter(({ skills }) =>
        skills.some((skill) => skill.name.toLowerCase().includes(term.toLowerCase())),
      )
      .map((category) => category.id)
  }

  function openCategory(id: string) {
    if (!openIds.value.includes(id)) openIds.value = [...openIds.value, id]
  }

  async function showLastPage() {
    if (isSearching.value) return fetchCategories()

    const lastPage = Math.ceil((total.value + 1) / perPage.value)

    if (page.value === lastPage) await fetchCategories()
    else page.value = lastPage
  }

  function moveCategory(id: string, direction: MoveSkillCategoryDto['direction']) {
    const move = ++latestMove
    swapCategory(id, direction)
    moveQueue = moveQueue.then(() => sendMove(id, direction, move))

    return moveQueue
  }

  function swapCategory(id: string, direction: MoveSkillCategoryDto['direction']) {
    const moved = [...categories.value]
    const from = moved.findIndex((category) => category.id === id)
    const to = direction === 'up' ? from - 1 : from + 1
    if (from === -1 || to < 0 || to >= moved.length) return

    moved.splice(to, 0, ...moved.splice(from, 1))
    categories.value = moved
  }

  async function sendMove(id: string, direction: MoveSkillCategoryDto['direction'], move: number) {
    try {
      const response = await saveMove(id, { direction })
      notify.success(response.message)
    } catch (error) {
      notify.error(toApiError(error)?.message ?? 'Something went wrong. Please try again.')
    }

    if (move === latestMove) await fetchCategories()
  }

  watch([debouncedSearch, perPage], () => {
    if (page.value !== 1) page.value = 1
    else fetchCategories()
  })

  watch(page, fetchCategories)

  return {
    categories,
    total,
    page,
    perPage,
    search,
    appliedSearch,
    isSearching,
    openIds,
    firstRow,
    isLoading,
    hasError,
    fetchCategories,
    openCategory,
    showLastPage,
    moveCategory,
  }
}
