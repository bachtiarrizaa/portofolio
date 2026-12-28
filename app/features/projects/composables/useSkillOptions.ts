import type { ApiSuccess } from '#shared/types/api'
import type { SkillCategoryResponse } from '#shared/types/skill-category'

export function useSkillOptions() {
  const api = useApi()

  const categories = ref<SkillCategoryResponse[]>([])
  const isLoading = ref(false)
  const hasError = ref(false)

  async function fetchSkillOptions() {
    isLoading.value = true
    hasError.value = false

    try {
      const response = await api<ApiSuccess<SkillCategoryResponse[]>>(
        '/api/admin/skill-categories',
        { query: { perPage: 100 } },
      )
      categories.value = response.data.filter((category) => category.skills.length)
    } catch (error) {
      hasError.value = true
      notify.error(toApiError(error)?.message ?? 'Failed to load skills. Please try again.')
    } finally {
      isLoading.value = false
    }
  }

  return { categories, isLoading, hasError, fetchSkillOptions }
}
