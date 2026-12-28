import { refDebounced } from '@vueuse/core'
import type { ApiSuccess } from '#shared/types/api'
import type { ExperienceResponse } from '#shared/types/experience'

export function useExperiences() {
  const api = useApi()

  const experiences = ref<ExperienceResponse[]>([])
  const total = ref(0)
  const page = ref(1)
  const perPage = ref(10)
  const search = ref('')
  const isLoading = ref(false)
  const hasError = ref(false)

  const debouncedSearch = refDebounced(search, 300)
  let latestRequest = 0

  async function fetchExperiences() {
    const request = ++latestRequest
    isLoading.value = true
    hasError.value = false

    try {
      const response = await api<ApiSuccess<ExperienceResponse[]>>('/api/admin/experiences', {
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

      experiences.value = response.data
    } catch (error) {
      if (request !== latestRequest) return

      hasError.value = true
      experiences.value = []
      total.value = 0
      notify.error(toApiError(error)?.message ?? 'Failed to load experiences. Please try again.')
    } finally {
      if (request === latestRequest) isLoading.value = false
    }
  }

  watch([debouncedSearch, perPage], () => {
    if (page.value !== 1) page.value = 1
    else fetchExperiences()
  })

  watch(page, fetchExperiences)

  return {
    experiences,
    total,
    page,
    perPage,
    search,
    debouncedSearch,
    isLoading,
    hasError,
    fetchExperiences,
  }
}
