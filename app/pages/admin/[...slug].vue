<script setup lang="ts">
definePageMeta({ layout: 'admin' })

useHead({ title: 'Page not found · Admin' })
</script>

<template>
  <ErrorState
    title="Page not found"
    description="The page you are looking for doesn't exist. Here are some helpful links:"
    home-path="/admin"
  />
</template>
