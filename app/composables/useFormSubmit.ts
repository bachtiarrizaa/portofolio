import type { FieldErrors } from '#shared/types/api'
import { z } from 'zod'

export function useFormSubmit<TSchema extends z.ZodType>(
  schema: TSchema,
  handler: (data: z.output<TSchema>) => Promise<void>,
) {
  const fieldErrors = ref<FieldErrors>({})
  const isSubmitting = ref(false)

  async function submit(values: z.input<TSchema>) {
    const parsed = schema.safeParse(values)

    if (!parsed.success) {
      fieldErrors.value = z.flattenError(parsed.error).fieldErrors
      return
    }

    fieldErrors.value = {}
    isSubmitting.value = true

    try {
      await handler(parsed.data)
    } catch (error) {
      const apiError = toApiError(error)

      if (apiError?.errors) fieldErrors.value = apiError.errors

      notify.error(apiError?.message ?? 'Something went wrong. Please try again.')
    } finally {
      isSubmitting.value = false
    }
  }

  function clearErrors() {
    fieldErrors.value = {}
  }

  return { fieldErrors, isSubmitting, submit, clearErrors }
}
