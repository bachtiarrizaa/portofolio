<script setup lang="ts">
import { LoginForm } from '~/features/auth'

definePageMeta({ layout: false })

useHead({ title: 'Sign in · Admin' })

function onLoginSuccess(message: string) {
  notify.success(message)
  return navigateTo('/admin')
}
</script>

<template>
  <div class="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
    <div class="w-full max-w-sm md:max-w-4xl">
      <LoginForm @success="onLoginSuccess" />
    </div>
  </div>
</template>
