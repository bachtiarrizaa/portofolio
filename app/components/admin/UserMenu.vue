<script setup lang="ts">
import { ChevronDown, LogOut, UserRound } from '@lucide/vue'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '~/features/auth'
import { navAccount } from '~/lib/admin-navigation'
import LogoutDialog from './LogoutDialog.vue'

const { user } = useAuth()

const name = 'Bachtiar Riza Pratama'
const email = computed(() => user.value?.email ?? '—')

const isLogoutOpen = ref(false)
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger
      class="hover:bg-accent data-[state=open]:bg-accent flex items-center gap-2 rounded-lg p-1.5 pr-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Avatar class="size-8">
        <AvatarFallback class="bg-primary text-primary-foreground">
          <UserRound class="size-4" aria-hidden="true" />
        </AvatarFallback>
      </Avatar>
      <div class="hidden text-sm leading-tight sm:grid">
        <span class="truncate font-semibold">{{ name }}</span>
        <span class="text-muted-foreground truncate text-xs">{{ email }}</span>
      </div>
      <ChevronDown class="text-muted-foreground size-4" aria-hidden="true" />
    </DropdownMenuTrigger>
    <DropdownMenuContent class="min-w-56 rounded-lg" side="bottom" align="end" :side-offset="4">
      <DropdownMenuLabel class="p-0 font-normal">
        <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
          <Avatar class="size-8">
            <AvatarFallback class="bg-primary text-primary-foreground">
              <UserRound class="size-4" aria-hidden="true" />
            </AvatarFallback>
          </Avatar>
          <div class="grid flex-1 leading-tight">
            <span class="truncate font-semibold">{{ name }}</span>
            <span class="text-muted-foreground truncate text-xs">{{ email }}</span>
          </div>
        </div>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        <DropdownMenuItem v-for="link in navAccount" :key="link.url" as-child>
          <NuxtLink :to="link.url">
            <component :is="link.icon" />
            {{ link.title }}
          </NuxtLink>
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem @select="isLogoutOpen = true">
        <LogOut />
        Log out
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  <LogoutDialog v-model:open="isLogoutOpen" />
</template>
