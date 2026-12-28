import type { ProjectListItem } from '#shared/types/project'
import { createColumnHelper } from '@tanstack/vue-table'
import { h } from 'vue'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import type { DataTableFeatures } from '~/lib/data-table'
import ProjectFeaturedButton from './components/ProjectFeaturedButton.vue'
import ProjectRowActions from './components/ProjectRowActions.vue'
import ProjectTitleCell from './components/ProjectTitleCell.vue'

const MAX_SKILLS = 2

const columnHelper = createColumnHelper<DataTableFeatures, ProjectListItem>()

const emptyCell = () => h('span', { class: 'text-muted-foreground' }, '—')

export function createProjectColumns({
  onToggleFeatured,
  onTogglePublished,
  onView,
  onEdit,
  onDelete,
}: {
  onToggleFeatured: (project: ProjectListItem) => void
  onTogglePublished: (project: ProjectListItem) => void
  onView: (project: ProjectListItem) => void
  onEdit: (project: ProjectListItem) => void
  onDelete: (project: ProjectListItem) => void
}) {
  return columnHelper.columns([
    columnHelper.accessor('title', {
      header: 'Project',
      cell: ({ row }) =>
        h(ProjectTitleCell, { project: row.original, onView: () => onView(row.original) }),
    }),
    columnHelper.accessor('skills', {
      header: 'Skills',
      cell: ({ row }) => {
        const names = row.original.skills.map((skill) => skill.name)
        if (!names.length) return emptyCell()

        const hidden = names.slice(MAX_SKILLS)

        return h('div', { class: 'flex items-center gap-1' }, [
          ...names
            .slice(0, MAX_SKILLS)
            .map((name) => h(Badge, { key: name, variant: 'secondary' }, () => name)),
          hidden.length
            ? h(Badge, { variant: 'outline', title: hidden.join(', ') }, () => `+${hidden.length}`)
            : null,
        ])
      },
    }),
    columnHelper.display({
      id: 'period',
      header: 'Period',
      cell: ({ row }) => {
        const { startedOn, finishedOn } = row.original
        if (!startedOn) return finishedOn ? formatDate(finishedOn) : emptyCell()

        return `${formatDate(startedOn)} – ${finishedOn ? formatDate(finishedOn) : 'Present'}`
      },
    }),
    columnHelper.display({
      id: 'links',
      header: 'Links',
      cell: ({ row }) => {
        const { title, demoUrl, repoUrl } = row.original
        if (!demoUrl && !repoUrl) return emptyCell()

        const link = (label: string, href: string | null) =>
          href &&
          h(
            'a',
            {
              href,
              target: '_blank',
              rel: 'noopener noreferrer',
              'aria-label': `${label} of ${title}`,
              class: 'font-semibold text-sky-500',
            },
            label,
          )

        return h('div', { class: 'flex gap-3' }, [link('Demo', demoUrl), link('Repo', repoUrl)])
      },
    }),
    columnHelper.accessor('isFeatured', {
      header: () => h('div', { class: 'text-center' }, 'Featured'),
      cell: ({ row }) =>
        h(
          'div',
          { class: 'flex justify-center' },
          h(ProjectFeaturedButton, {
            title: row.original.title,
            isFeatured: row.original.isFeatured,
            onToggle: () => onToggleFeatured(row.original),
          }),
        ),
    }),
    columnHelper.accessor('isPublished', {
      header: () => h('div', { class: 'text-center' }, 'Published'),
      cell: ({ row }) =>
        h(
          'div',
          { class: 'flex justify-center' },
          h(Switch, {
            modelValue: row.original.isPublished,
            class: 'cursor-pointer',
            'aria-label': `Publish ${row.original.title}`,
            'onUpdate:modelValue': () => onTogglePublished(row.original),
          }),
        ),
    }),
    columnHelper.display({
      id: 'actions',
      enableHiding: false,
      header: () => h('div', { class: 'text-center' }, 'Action'),
      cell: ({ row }) =>
        h(
          'div',
          { class: 'flex justify-center' },
          h(ProjectRowActions, {
            title: row.original.title,
            onView: () => onView(row.original),
            onEdit: () => onEdit(row.original),
            onDelete: () => onDelete(row.original),
          }),
        ),
    }),
  ])
}
