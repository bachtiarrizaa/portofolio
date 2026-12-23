<script setup lang="ts">
import AppSidebar from '~/components/admin/sidebar/AppSidebar.vue'
import { getBreadcrumb } from '~/lib/admin-navigation'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

const route = useRoute()

const breadcrumb = computed(() => getBreadcrumb(route.path))
</script>

<template>
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset>
      <header class="flex h-16 shrink-0 items-center gap-2">
        <div class="flex items-center gap-2 px-4">
          <SidebarTrigger class="-ml-1" />
          <Separator orientation="vertical" class="mr-2 data-[orientation=vertical]:h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem class="hidden md:block">
                <BreadcrumbLink as-child>
                  <NuxtLink to="/admin">Admin</NuxtLink>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <template v-for="(title, index) in breadcrumb" :key="title">
                <BreadcrumbSeparator class="hidden md:block" />
                <BreadcrumbItem :class="{ 'hidden md:block': index < breadcrumb.length - 1 }">
                  <BreadcrumbPage v-if="index === breadcrumb.length - 1">{{ title }}</BreadcrumbPage>
                  <span v-else>{{ title }}</span>
                </BreadcrumbItem>
              </template>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>
      <div class="flex flex-1 flex-col gap-4 p-4 pt-0">
        <slot />
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
