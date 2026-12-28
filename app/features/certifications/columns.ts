import type { CertificationResponse } from '#shared/types/certification'
import { createColumnHelper } from '@tanstack/vue-table'
import { h } from 'vue'
import type { DataTableFeatures } from '~/lib/data-table'
import CertificationRowActions from './components/CertificationRowActions.vue'

const columnHelper = createColumnHelper<DataTableFeatures, CertificationResponse>()

export function createCertificationColumns({
  onPreview,
  onEdit,
  onDelete,
}: {
  onPreview: (certification: CertificationResponse) => void
  onEdit: (certification: CertificationResponse) => void
  onDelete: (certification: CertificationResponse) => void
}) {
  return columnHelper.columns([
    columnHelper.accessor('name', {
      header: 'Name',
      cell: ({ row }) => h('span', { class: 'font-medium' }, row.original.name),
    }),
    columnHelper.accessor('issuer', {
      header: 'Issuer',
    }),
    columnHelper.accessor('issuedOn', {
      header: 'Issued',
      cell: ({ row }) => formatDate(row.original.issuedOn),
    }),
    columnHelper.accessor('expiresOn', {
      header: 'Expires',
      cell: ({ row }) =>
        row.original.expiresOn
          ? formatDate(row.original.expiresOn)
          : h('span', { class: 'text-muted-foreground' }, 'No expiry'),
    }),
    columnHelper.accessor('credentialUrl', {
      header: () => h('div', { class: 'text-center' }, 'Credential'),
      cell: ({ row }) => {
        const { name, credentialUrl, credentialFile } = row.original

        if (credentialFile) {
          return h(
            'div',
            { class: 'text-center' },
            h(
              'button',
              {
                type: 'button',
                'aria-label': `View certificate for ${name}`,
                class: 'cursor-pointer font-semibold text-sky-500',
                onClick: () => onPreview(row.original),
              },
              'View',
            ),
          )
        }

        if (!credentialUrl) return h('div', { class: 'text-muted-foreground text-center' }, '—')

        return h(
          'div',
          { class: 'text-center' },
          h(
            'a',
            {
              href: credentialUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              'aria-label': `View credential for ${name}`,
              class: 'font-semibold text-sky-500',
            },
            'View',
          ),
        )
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
          h(CertificationRowActions, {
            onEdit: () => onEdit(row.original),
            onDelete: () => onDelete(row.original),
          }),
        ),
    }),
  ])
}
