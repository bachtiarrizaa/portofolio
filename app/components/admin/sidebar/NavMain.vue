<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar'
import { type NavGroup, isItemActive, isLinkActive } from '~/lib/admin-navigation'

defineProps<{
  group: NavGroup
}>()

const route = useRoute()

const itemClass =
  'text-muted-foreground hover:text-sidebar-accent-foreground data-active:bg-sidebar-active data-active:text-sidebar-active-foreground data-active:hover:bg-sidebar-active data-active:hover:text-sidebar-active-foreground'
</script>

<template>
  <SidebarGroup>
    <SidebarGroupLabel class="text-[11px] tracking-wider uppercase">{{
      group.label
    }}</SidebarGroupLabel>
    <SidebarMenu>
      <template v-for="item in group.items" :key="item.title">
        <Collapsible
          v-if="item.items"
          v-slot="{ open }"
          as-child
          :default-open="isItemActive(item, route.path)"
        >
          <SidebarMenuItem>
            <CollapsibleTrigger as-child>
              <SidebarMenuButton
                :tooltip="item.title"
                :is-active="isItemActive(item, route.path) && !open"
                :class="[
                  itemClass,
                  {
                    'text-sidebar-active-foreground hover:text-sidebar-active-foreground':
                      isItemActive(item, route.path) && open,
                  },
                ]"
              >
                <component :is="item.icon" />
                <span>{{ item.title }}</span>
                <ChevronRight
                  class="ml-auto transition-transform duration-200"
                  :class="{ 'rotate-90': open }"
                />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                <SidebarMenuSubItem v-for="link in item.items" :key="link.url">
                  <SidebarMenuSubButton
                    as-child
                    :is-active="isLinkActive(link.url, route.path)"
                    :class="itemClass"
                  >
                    <NuxtLink :to="link.url">
                      <span>{{ link.title }}</span>
                    </NuxtLink>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>

        <SidebarMenuItem v-else>
          <SidebarMenuButton
            as-child
            :tooltip="item.title"
            :is-active="isItemActive(item, route.path)"
            :class="itemClass"
          >
            <NuxtLink :to="item.url">
              <component :is="item.icon" />
              <span>{{ item.title }}</span>
            </NuxtLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </template>
    </SidebarMenu>
  </SidebarGroup>
</template>
