import { refDebounced } from '@vueuse/core'
import type { ApiSuccess } from '#shared/types/api'
import type { EducationResponse } from '#shared/types/education'

export function useEducations() {
  const api = useApi()

  const educations = ref<EducationResponse[]>([])
  const total = ref(0)
  const page = ref(1)
  const perPage = ref(10)
  const search = ref('')
  const isLoading = ref(false)
  const hasError = ref(false)

  const debouncedSearch = refDebounced(search, 300)
  let latestRequest = 0

  async function fetchEducations() {
    const request = ++latestRequest
    isLoading.value = true
    hasError.value = false

    try {
      const response = await api<ApiSuccess<EducationResponse[]>>('/api/admin/educations', {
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

      educations.value = response.data
    } catch (error) {
      if (request !== latestRequest) return

      hasError.value = true
      educations.value = []
      total.value = 0
      notify.error(toApiError(error)?.message ?? 'Failed to load educations. Please try again.')
    } finally {
      if (request === latestRequest) isLoading.value = false
    }
  }

  watch([debouncedSearch, perPage], () => {
    if (page.value !== 1) page.value = 1
    else fetchEducations()
  })

  watch(page, fetchEducations)

  return {
    educations,
    total,
    page,
    perPage,
    search,
    debouncedSearch,
    isLoading,
    hasError,
    fetchEducations,
  }
}
