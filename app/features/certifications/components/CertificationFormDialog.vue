<script setup lang="ts">
import type { CertificationResponse } from '#shared/types/certification'
import { LoaderCircle } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useCertificationMutations } from '../composables/useCertificationMutations'
import { certificationFormSchema, toCertificationFormValues } from '../form'

const props = defineProps<{
  certification?: CertificationResponse | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })

const { createCertification, updateCertification } = useCertificationMutations()

const form = reactive(toCertificationFormValues())

const maxExpiryYear = new Date().getFullYear() + 20

const isEdit = computed(() => !!props.certification)

const { fieldErrors, isSubmitting, submit, clearErrors } = useFormSubmit(
  certificationFormSchema,
  async (data) => {
    const response = props.certification
      ? await updateCertification(props.certification.id, data)
      : await createCertification(data)

    notify.success(response.message)
    open.value = false
    emit('saved')
  },
)

watch(open, (value) => {
  if (!value) return

  Object.assign(form, toCertificationFormValues(props.certification))
  clearErrors()
})

function onOpenChange(value: boolean) {
  if (!isSubmitting.value) open.value = value
}

function onSubmit() {
  submit(form)
}
</script>

<template>
  <Dialog :open="open" @update:open="onOpenChange">
    <DialogContent class="sm:max-w-lg">
      <form class="grid gap-6" novalidate @submit.prevent="onSubmit">
        <DialogHeader>
          <DialogTitle>{{ isEdit ? 'Edit certification' : 'Add certification' }}</DialogTitle>
          <DialogDescription>
            {{
              isEdit
                ? 'Update the details of this certification.'
                : 'Add a certification to your portfolio.'
            }}
          </DialogDescription>
        </DialogHeader>

        <FieldGroup class="gap-4">
          <Field :data-invalid="!!fieldErrors.name || undefined">
            <FieldLabel for="certification-name">Name *</FieldLabel>
            <Input
              id="certification-name"
              v-model="form.name"
              placeholder="e.g. AWS Certified Developer"
              :disabled="isSubmitting"
              :aria-invalid="!!fieldErrors.name || undefined"
            />
            <FieldError :errors="fieldErrors.name" />
          </Field>

          <Field :data-invalid="!!fieldErrors.issuer || undefined">
            <FieldLabel for="certification-issuer">Issuer *</FieldLabel>
            <Input
              id="certification-issuer"
              v-model="form.issuer"
              placeholder="e.g. Amazon Web Services"
              :disabled="isSubmitting"
              :aria-invalid="!!fieldErrors.issuer || undefined"
            />
            <FieldError :errors="fieldErrors.issuer" />
          </Field>

          <div class="grid gap-3">
            <div class="grid gap-4 sm:grid-cols-2">
              <Field :data-invalid="!!fieldErrors.issuedOn || undefined">
                <FieldLabel for="certification-issued-on">Issued date *</FieldLabel>
                <DatePicker
                  id="certification-issued-on"
                  v-model="form.issuedOn"
                  :disabled="isSubmitting"
                  :aria-invalid="!!fieldErrors.issuedOn || undefined"
                />
                <FieldError :errors="fieldErrors.issuedOn" />
              </Field>

              <Field :data-invalid="!!fieldErrors.expiresOn || undefined">
                <FieldLabel for="certification-expires-on">Expiry date</FieldLabel>
                <DatePicker
                  id="certification-expires-on"
                  v-model="form.expiresOn"
                  :max-year="maxExpiryYear"
                  :placeholder="form.hasNoExpiry ? 'No expiry' : 'Pick a date'"
                  :disabled="isSubmitting || form.hasNoExpiry"
                  :aria-invalid="!!fieldErrors.expiresOn || undefined"
                />
                <FieldError :errors="fieldErrors.expiresOn" />
              </Field>
            </div>

            <Field orientation="horizontal">
              <Checkbox
                id="certification-has-no-expiry"
                v-model="form.hasNoExpiry"
                :disabled="isSubmitting"
                @update:model-value="(checked) => checked && (form.expiresOn = null)"
              />
              <FieldLabel for="certification-has-no-expiry" class="font-normal">
                This certification does not expire
              </FieldLabel>
            </Field>
          </div>

          <Field :data-invalid="!!fieldErrors.credentialUrl || undefined">
            <FieldLabel for="certification-credential-url">Credential URL</FieldLabel>
            <Input
              id="certification-credential-url"
              v-model="form.credentialUrl"
              type="url"
              placeholder="https://..."
              :disabled="isSubmitting"
              :aria-invalid="!!fieldErrors.credentialUrl || undefined"
            />
            <FieldError :errors="fieldErrors.credentialUrl" />
          </Field>
        </FieldGroup>

        <DialogFooter>
          <DialogClose as-child>
            <Button type="button" variant="outline" :disabled="isSubmitting">Cancel</Button>
          </DialogClose>
          <Button type="submit" class="relative" :disabled="isSubmitting" :aria-busy="isSubmitting">
            <span :class="{ invisible: isSubmitting }">{{ isEdit ? 'Save changes' : 'Save' }}</span>
            <template v-if="isSubmitting">
              <LoaderCircle class="absolute animate-spin" aria-hidden="true" />
              <span class="sr-only">Saving</span>
            </template>
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
