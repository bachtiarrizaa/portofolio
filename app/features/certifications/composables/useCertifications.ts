import { refDebounced } from '@vueuse/core'
import type { ApiSuccess } from '#shared/types/api'
import type { CertificationResponse } from '#shared/types/certification'

export function useCertifications() {
  const api = useApi()

  const certifications = ref<CertificationResponse[]>([])
  const total = ref(0)
  const page = ref(1)
  const perPage = ref(10)
  const search = ref('')
  const isLoading = ref(false)
  const hasError = ref(false)

  const debouncedSearch = refDebounced(search, 300)
  let latestRequest = 0

  async function fetchCertifications() {
    const request = ++latestRequest
    isLoading.value = true
    hasError.value = false

    try {
      const response = await api<ApiSuccess<CertificationResponse[]>>('/api/admin/certifications', {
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

      certifications.value = response.data
    } catch (error) {
      if (request !== latestRequest) return

      hasError.value = true
      certifications.value = []
      total.value = 0
      notify.error(toApiError(error)?.message ?? 'Failed to load certifications. Please try again.')
    } finally {
      if (request === latestRequest) isLoading.value = false
    }
  }

  watch([debouncedSearch, perPage], () => {
    if (page.value !== 1) page.value = 1
    else fetchCertifications()
  })

  watch(page, fetchCertifications)

  return {
    certifications,
    total,
    page,
    perPage,
    search,
    debouncedSearch,
    isLoading,
    hasError,
    fetchCertifications,
  }
}
