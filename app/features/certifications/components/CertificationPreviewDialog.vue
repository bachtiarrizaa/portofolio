<script setup lang="ts">
import type { CertificationResponse } from '#shared/types/certification'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const props = defineProps<{
  certification: CertificationResponse | null
}>()

const open = defineModel<boolean>('open', { default: false })

const file = computed(() => props.certification?.credentialFile ?? null)
const fileName = computed(() => props.certification?.credentialFileName ?? 'Certificate file')
const isPdf = computed(() => !!file.value?.endsWith('.pdf'))
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-4xl">
      <DialogHeader class="min-w-0 pr-8">
        <DialogTitle class="wrap-anywhere">{{ certification?.name }}</DialogTitle>
        <DialogDescription class="wrap-anywhere">{{ fileName }}</DialogDescription>
      </DialogHeader>

      <template v-if="file">
        <iframe
          v-if="isPdf"
          :src="file"
          :title="`Preview of ${fileName}`"
          class="bg-muted h-[65dvh] w-full rounded-lg border"
        />
        <div v-else class="bg-muted flex justify-center rounded-lg border p-2">
          <img
            :src="file"
            :alt="`Certificate for ${certification?.name}`"
            class="max-h-[65dvh] max-w-full object-contain"
          />
        </div>
      </template>

      <DialogFooter>
        <Button v-if="certification?.credentialUrl" as-child variant="outline">
          <a :href="certification.credentialUrl" target="_blank" rel="noopener noreferrer">
            Open credential link
          </a>
        </Button>
        <Button v-if="file" as-child>
          <a :href="file" target="_blank" rel="noopener noreferrer">Open file</a>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
