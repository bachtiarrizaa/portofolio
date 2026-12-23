<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const route = useRoute()

const isAdmin = computed(() => /^\/admin(\/|$)/.test(route.path))
const isNotFound = computed(() => props.error.statusCode === 404)

const title = computed(() => (isNotFound.value ? 'Page not found' : 'Something went wrong'))
const description = computed(() =>
  isNotFound.value
    ? "The page you are looking for doesn't exist. Here are some helpful links:"
    : 'An unexpected error occurred. Please try again later.',
)

useHead({ title })
</script>

<template>
  <NuxtLayout :name="isAdmin ? 'admin' : false">
    <ErrorState
      :title="title"
      :description="description"
      :home-path="isAdmin ? '/admin' : '/'"
      :class="{ 'min-h-screen': !isAdmin }"
    />
  </NuxtLayout>
</template>
