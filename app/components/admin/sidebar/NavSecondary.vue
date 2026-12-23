<script setup lang="ts">
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import type { NavSecondaryItem } from '~/lib/admin-navigation'

defineProps<{
  items: NavSecondaryItem[]
}>()
</script>

<template>
  <SidebarGroup>
    <SidebarGroupContent>
      <SidebarMenu>
        <SidebarMenuItem v-for="item in items" :key="item.url">
          <SidebarMenuButton
            as-child
            class="h-10 bg-sidebar rounded-xl shadow-[0_0_3px_rgb(0_0_0/0.18)]"
          >
            <a :href="item.url" target="_blank" rel="noopener">
              <component :is="item.icon" />
              <span>{{ item.title }}</span>
            </a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroupContent>
  </SidebarGroup>
</template>
