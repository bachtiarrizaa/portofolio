import type { EducationResponse } from '#shared/types/education'
import { createColumnHelper } from '@tanstack/vue-table'
import { h } from 'vue'
import type { DataTableFeatures } from '~/lib/data-table'
import EducationRowActions from './components/EducationRowActions.vue'

const columnHelper = createColumnHelper<DataTableFeatures, EducationResponse>()

export function createEducationColumns({
  onEdit,
  onDelete,
}: {
  onEdit: (education: EducationResponse) => void
  onDelete: (education: EducationResponse) => void
}) {
  return columnHelper.columns([
    columnHelper.accessor('institution', {
      header: 'Institution',
      cell: ({ row }) => h('span', { class: 'font-medium' }, row.original.institution),
    }),
    columnHelper.accessor('degree', {
      header: 'Degree',
      cell: ({ row }) => row.original.degree || h('span', { class: 'text-muted-foreground' }, '—'),
    }),
    columnHelper.accessor('fieldOfStudy', {
      header: 'Field of study',
      cell: ({ row }) =>
        row.original.fieldOfStudy || h('span', { class: 'text-muted-foreground' }, '—'),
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
          h(EducationRowActions, {
            onEdit: () => onEdit(row.original),
            onDelete: () => onDelete(row.original),
          }),
        ),
    }),
  ])
}
