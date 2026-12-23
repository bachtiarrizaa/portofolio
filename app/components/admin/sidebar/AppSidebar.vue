<script setup lang="ts">
import type { SidebarProps } from '@/components/ui/sidebar'
import { Command } from '@lucide/vue'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { navGroups, navSecondary } from '~/lib/admin-navigation'
import NavMain from './NavMain.vue'
import NavSecondary from './NavSecondary.vue'

const props = withDefaults(defineProps<SidebarProps>(), {
  variant: 'inset',
})
</script>

<template>
  <Sidebar v-bind="props">
    <SidebarHeader class="h-16 justify-center">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            size="lg"
            as-child
            class="bg-sidebar rounded-xl shadow-[0_0_3px_rgb(0_0_0/0.18)]"
          >
            <NuxtLink to="/admin">
              <div
                class="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg"
              >
                <Command class="size-4" />
              </div>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="truncate font-medium">bachtiarrizap</span>
                <!-- <span class="truncate text-xs">Admin</span> -->
              </div>
            </NuxtLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent class="[&>[data-sidebar=group]:first-child]:pt-2">
      <NavMain v-for="group in navGroups" :key="group.label" :group="group" />
    </SidebarContent>
    <SidebarFooter>
      <NavSecondary :items="navSecondary" class="p-0" />
    </SidebarFooter>
  </Sidebar>
</template>
