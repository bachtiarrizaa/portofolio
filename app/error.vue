<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()
</script>

<template>
  <main class="mx-auto max-w-5xl px-4 py-8">
    <h1 class="text-3xl font-bold">{{ error.statusCode }}</h1>
    <button class="mt-4 underline" @click="clearError({ redirect: '/' })">
      Back to home
    </button>
  </main>
</template>