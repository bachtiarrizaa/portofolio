<script setup lang="ts">
import { ArrowLeft, CircleAlert } from '@lucide/vue'
import { Button } from '@/components/ui/button'

const props = defineProps<{
  title: string
  description: string
  homePath: string
}>()

const router = useRouter()
const error = useError()

function goHome() {
  if (error.value) return clearError({ redirect: props.homePath })
  return navigateTo(props.homePath)
}

function goBack() {
  if (window.history.length > 1) return router.back()
  return goHome()
}
</script>

<template>
  <section class="bg-background flex flex-1 items-center px-6 py-12">
    <div class="mx-auto flex max-w-sm flex-col items-center text-center">
      <p class="bg-primary/10 text-primary rounded-full p-3">
        <CircleAlert class="size-6" aria-hidden="true" />
      </p>
      <h1 class="text-foreground mt-3 text-2xl font-semibold md:text-3xl">{{ title }}</h1>
      <p class="text-muted-foreground mt-4">{{ description }}</p>

      <div class="mt-6 flex w-full shrink-0 items-center gap-x-3 sm:w-auto">
        <Button variant="outline" class="w-1/2 sm:w-auto" @click="goBack">
          <ArrowLeft class="rtl:rotate-180" aria-hidden="true" />
          Go back
        </Button>
        <Button class="w-1/2 sm:w-auto" @click="goHome">Take me home</Button>
      </div>
    </div>
  </section>
</template>
