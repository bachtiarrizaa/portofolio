import type { LucideIcon } from '@lucide/vue'
import {
  Briefcase,
  ChartLine,
  ExternalLink,
  FolderKanban,
  Globe,
  LayoutDashboard,
  MessagesSquare,
  MonitorSmartphone,
  Newspaper,
  ShieldCheck,
  UserRound,
  Wrench,
} from '@lucide/vue'

export type NavLink = {
  title: string
  url: string
}

export type NavItem = {
  title: string
  icon: LucideIcon
} & ({ url: string; items?: never } | { url?: never; items: NavLink[] })

export type NavGroup = {
  label: string
  items: NavItem[]
}

export type NavSecondaryItem = NavLink & {
  icon: LucideIcon
}

export const navGroups: NavGroup[] = [
  {
    label: 'General',
    items: [
      { title: 'Dashboard', url: '/admin', icon: LayoutDashboard },
      {
        title: 'Insights',
        icon: ChartLine,
        items: [
          { title: 'Analytics', url: '/admin/analytics' },
          { title: 'SEO Audit', url: '/admin/seo' },
          { title: 'Health', url: '/admin/health' },
        ],
      },
    ],
  },
  {
    label: 'Content',
    items: [
      {
        title: 'Portfolio',
        icon: FolderKanban,
        items: [
          { title: 'About', url: '/admin/about' },
          { title: 'Projects', url: '/admin/projects' },
          { title: 'Case Studies', url: '/admin/case-studies' },
          { title: 'Skills', url: '/admin/skills' },
          { title: 'Services', url: '/admin/services' },
          { title: 'Clients', url: '/admin/clients' },
          { title: 'Testimonials', url: '/admin/testimonials' },
          { title: 'FAQ', url: '/admin/faqs' },
        ],
      },
      {
        title: 'Career',
        icon: Briefcase,
        items: [
          { title: 'Experiences', url: '/admin/experiences' },
          { title: 'Educations', url: '/admin/educations' },
          { title: 'Certifications', url: '/admin/certifications' },
          { title: 'Achievements', url: '/admin/achievements' },
          { title: 'Resume', url: '/admin/resume' },
        ],
      },
      {
        title: 'Blog',
        icon: Newspaper,
        items: [
          { title: 'Articles', url: '/admin/blog/articles' },
          { title: 'Categories & Tags', url: '/admin/blog/categories' },
          { title: 'Series', url: '/admin/blog/series' },
          { title: 'Comments', url: '/admin/blog/comments' },
        ],
      },
      {
        title: 'Engagement',
        icon: MessagesSquare,
        items: [
          { title: 'Messages', url: '/admin/messages' },
          { title: 'Guestbook', url: '/admin/guestbook' },
          { title: 'Subscribers', url: '/admin/subscribers' },
          { title: 'Bookings', url: '/admin/bookings' },
          { title: 'Links', url: '/admin/links' },
        ],
      },
    ],
  },
  {
    label: 'System',
    items: [
      {
        title: 'Site',
        icon: Globe,
        items: [
          { title: 'Settings', url: '/admin/settings' },
          { title: 'Navigation', url: '/admin/navigation' },
          { title: 'Translations', url: '/admin/translations' },
          { title: 'Redirects', url: '/admin/redirects' },
        ],
      },
      {
        title: 'Tools',
        icon: Wrench,
        items: [
          { title: 'Media', url: '/admin/media' },
          { title: 'Activity Log', url: '/admin/activity-log' },
          { title: 'Backups', url: '/admin/backups' },
          { title: 'API Keys', url: '/admin/api-keys' },
        ],
      },
    ],
  },
]

export const navSecondary: NavSecondaryItem[] = [
  { title: 'View site', url: '/', icon: ExternalLink },
]

export const navAccount: NavSecondaryItem[] = [
  { title: 'Account', url: '/admin/account', icon: UserRound },
  { title: 'Security', url: '/admin/account/security', icon: ShieldCheck },
  { title: 'Sessions', url: '/admin/account/sessions', icon: MonitorSmartphone },
]

export function isLinkActive(url: string, path: string) {
  return url === '/admin' ? path === url : path === url || path.startsWith(`${url}/`)
}

export function isItemActive(item: NavItem, path: string) {
  return item.items
    ? item.items.some((link) => isLinkActive(link.url, path))
    : isLinkActive(item.url, path)
}

export function getBreadcrumb(path: string): string[] {
  for (const group of navGroups) {
    for (const item of group.items) {
      if (!item.items) {
        if (isLinkActive(item.url, path)) return [item.title]
        continue
      }

      const link = item.items.find((link) => isLinkActive(link.url, path))
      if (link) return [item.title, link.title]
    }
  }

  const account = navAccount.find((link) => path === link.url)
  return account ? [account.title] : []
}
