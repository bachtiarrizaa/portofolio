import type { ExperienceResponse } from '#shared/types/experience'
import { createColumnHelper } from '@tanstack/vue-table'
import { h } from 'vue'
import type { DataTableFeatures } from '~/lib/data-table'
import ExperienceRowActions from './components/ExperienceRowActions.vue'

const columnHelper = createColumnHelper<DataTableFeatures, ExperienceResponse>()

export function createExperienceColumns({
  onEdit,
  onDelete,
}: {
  onEdit: (experience: ExperienceResponse) => void
  onDelete: (experience: ExperienceResponse) => void
}) {
  return columnHelper.columns([
    columnHelper.accessor('position', {
      header: 'Position',
      cell: ({ row }) => h('span', { class: 'font-medium' }, row.original.position),
    }),
    columnHelper.accessor('company', {
      header: 'Company',
    }),
    columnHelper.accessor('location', {
      header: 'Location',
      cell: ({ row }) =>
        row.original.location ?? h('span', { class: 'text-muted-foreground' }, '—'),
    }),
    columnHelper.display({
      id: 'period',
      header: 'Period',
      cell: ({ row }) => {
        const { startedOn, endedOn } = row.original
        return `${formatDate(startedOn)} – ${endedOn ? formatDate(endedOn) : 'Present'}`
      },
    }),
    columnHelper.display({
      id: 'actions',
      enableHiding: false,
      header: () => h('div', { class: 'text-center' }, 'Action'),
      cell: ({ row }) =>
        h(
          'div',
          { class: 'flex justify-center' },
          h(ExperienceRowActions, {
            experience: row.original,
            onEdit: () => onEdit(row.original),
            onDelete: () => onDelete(row.original),
          }),
        ),
    }),
  ])
}
