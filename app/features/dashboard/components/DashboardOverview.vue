<script setup lang="ts">
import { useAuth } from '~/features/auth'

const { user } = useAuth()
</script>

<template>
  <div class="space-y-1">
    <h1 class="text-2xl font-bold tracking-tight">Dashboard</h1>
    <p class="text-muted-foreground text-sm">
      Signed in as <span class="text-foreground font-medium">{{ user?.email ?? '—' }}</span>
    </p>
  </div>
</template>
