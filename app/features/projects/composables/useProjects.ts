import { refDebounced } from '@vueuse/core'
import type { ApiSuccess } from '#shared/types/api'
import type { ProjectListItem } from '#shared/types/project'
import { useMockProjectApi } from '../mock-api'
import { useProjectMutations } from './useProjectMutations'

export function useProjects() {
  const api = useMockProjectApi()
  const { updateFeatured, updatePublished } = useProjectMutations()

  const projects = ref<ProjectListItem[]>([])
  const total = ref(0)
  const page = ref(1)
  const perPage = ref(10)
  const search = ref('')
  const isLoading = ref(false)
  const hasError = ref(false)

  const debouncedSearch = refDebounced(search, 300)
  const pendingToggles = new Set<string>()
  let latestRequest = 0

  async function fetchProjects() {
    const request = ++latestRequest
    isLoading.value = true
    hasError.value = false

    try {
      const response = await api<ApiSuccess<ProjectListItem[]>>('/api/admin/projects', {
        query: {
          page: page.value,
          perPage: perPage.value,
          search: debouncedSearch.value || undefined,
        },
      })
      if (request !== latestRequest) return

      total.value = response.meta?.total ?? response.data.length

      const lastPage = Math.max(1, Math.ceil(total.value / perPage.value))
      if (page.value > lastPage) {
        page.value = lastPage
        return
      }

      projects.value = response.data
    } catch (error) {
      if (request !== latestRequest) return

      hasError.value = true
      projects.value = []
      total.value = 0
      notify.error(toApiError(error)?.message ?? 'Failed to load projects. Please try again.')
    } finally {
      if (request === latestRequest) isLoading.value = false
    }
  }

  function showFirstPage() {
    if (page.value === 1) return fetchProjects()

    page.value = 1
  }

  function toggleFeatured({ id, isFeatured }: ProjectListItem) {
    return toggle(id, 'isFeatured', !isFeatured, () =>
      updateFeatured(id, { isFeatured: !isFeatured }),
    )
  }

  function togglePublished({ id, isPublished }: ProjectListItem) {
    return toggle(id, 'isPublished', !isPublished, () =>
      updatePublished(id, { isPublished: !isPublished }),
    )
  }

  async function toggle(
    id: string,
    field: 'isFeatured' | 'isPublished',
    value: boolean,
    save: () => Promise<ApiSuccess<null>>,
  ) {
    const key = `${id}:${field}`
    if (pendingToggles.has(key)) return

    pendingToggles.add(key)
    setField(id, field, value)

    try {
      const response = await save()
      setField(id, field, value)
      notify.success(response.message)
    } catch (error) {
      setField(id, field, !value)
      notify.error(toApiError(error)?.message ?? 'Something went wrong. Please try again.')
    } finally {
      pendingToggles.delete(key)
    }
  }

  function setField(id: string, field: 'isFeatured' | 'isPublished', value: boolean) {
    projects.value = projects.value.map((project) =>
      project.id === id ? { ...project, [field]: value } : project,
    )
  }

  watch([debouncedSearch, perPage], () => {
    if (page.value !== 1) page.value = 1
    else fetchProjects()
  })

  watch(page, fetchProjects)

  return {
    projects,
    total,
    page,
    perPage,
    search,
    debouncedSearch,
    isLoading,
    hasError,
    fetchProjects,
    showFirstPage,
    toggleFeatured,
    togglePublished,
  }
}
