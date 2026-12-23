import { useAuth } from '~/features/auth'

export default defineNuxtRouteMiddleware(async (to) => {
  if (!/^\/admin(\/|$)/.test(to.path)) return

  const isAuthenticated = await useAuth().restoreSession()
  const isLoginPage = /^\/admin\/login\/?$/.test(to.path)

  if (isLoginPage && isAuthenticated) return navigateTo('/admin')
  if (!isLoginPage && !isAuthenticated) return navigateTo('/admin/login')
})
