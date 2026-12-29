import type { ProjectResponse } from '#shared/types/project'
import type { FieldErrors } from '#shared/types/api'
import { z } from 'zod'
import {
  projectFormSchema,
  projectFormSteps,
  toProjectFormValues,
  type ProjectFormValues,
} from '../form'

const LAST_STEP = projectFormSteps.length

export function useProjectForm(save: (data: z.output<typeof projectFormSchema>) => Promise<void>) {
  const form = ref<ProjectFormValues>(toProjectFormValues())
  const step = ref(1)
  const savedValues = ref(JSON.stringify(form.value))

  const {
    fieldErrors,
    isSubmitting,
    submit: submitForm,
    clearErrors,
  } = useFormSubmit(projectFormSchema, save)

  const isLastStep = computed(() => step.value === LAST_STEP)
  const isDirty = computed(() => JSON.stringify(form.value) !== savedValues.value)
  const invalidSteps = computed(() =>
    projectFormSteps.flatMap((item, index) =>
      item.fields.some((field) => fieldErrors.value[field]?.length) ? [index + 1] : [],
    ),
  )

  watch(
    () => form.value.coverImage,
    () => clearError('coverImage'),
  )

  watch(
    () => form.value.images.map((image) => image.key).join(),
    () => clearError('images'),
  )

  function clearError(field: 'coverImage' | 'images') {
    const { [field]: _, ...errors } = fieldErrors.value
    fieldErrors.value = errors
  }

  function reset(project?: ProjectResponse | null) {
    form.value = toProjectFormValues(project)
    savedValues.value = JSON.stringify(form.value)
    step.value = 1
    clearErrors()
  }

  function validateStep(target: number) {
    const parsed = projectFormSchema.safeParse(form.value)
    const errors: FieldErrors = parsed.success ? {} : z.flattenError(parsed.error).fieldErrors
    const nextErrors = { ...fieldErrors.value }

    for (const field of projectFormSteps[target - 1]!.fields) {
      delete nextErrors[field]
      if (errors[field]) nextErrors[field] = errors[field]
    }

    fieldErrors.value = nextErrors

    return !invalidSteps.value.includes(target)
  }

  function goToStep(target: number) {
    while (step.value < target) {
      if (!validateStep(step.value)) return

      step.value++
    }

    step.value = target
  }

  async function submit() {
    if (!isLastStep.value) return goToStep(step.value + 1)

    await submitForm(form.value)

    const firstInvalidStep = invalidSteps.value[0]
    if (firstInvalidStep) step.value = firstInvalidStep
  }

  return {
    form,
    step,
    fieldErrors,
    isSubmitting,
    isLastStep,
    isDirty,
    invalidSteps,
    reset,
    goToStep,
    submit,
  }
}
