<script setup lang="ts">
import { DashboardOverview } from '~/features/dashboard'

definePageMeta({ layout: 'admin' })

useHead({ title: 'Dashboard · Admin' })
</script>

<template>
  <DashboardOverview />
</template>
