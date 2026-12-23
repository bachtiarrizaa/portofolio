<script setup lang="ts">
import AppSidebar from '~/components/admin/sidebar/AppSidebar.vue'
import UserMenu from '~/components/admin/UserMenu.vue'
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
      <header class="flex h-16 shrink-0 items-center gap-2 border-b">
        <div class="flex items-center gap-2 px-4">
          <SidebarTrigger class="-ml-1" />
          <template v-if="breadcrumb.length">
            <Separator
              orientation="vertical"
              class="mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-auto"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <template v-for="(title, index) in breadcrumb" :key="title">
                  <BreadcrumbSeparator v-if="index > 0" class="hidden md:block" />
                  <BreadcrumbItem :class="{ 'hidden md:block': index < breadcrumb.length - 1 }">
                    <BreadcrumbPage v-if="index === breadcrumb.length - 1">{{
                      title
                    }}</BreadcrumbPage>
                    <span v-else>{{ title }}</span>
                  </BreadcrumbItem>
                </template>
              </BreadcrumbList>
            </Breadcrumb>
          </template>
        </div>
        <div class="ml-auto px-4">
          <UserMenu />
        </div>
      </header>
      <div class="flex flex-1 flex-col gap-4 px-8 py-4">
        <slot />
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
