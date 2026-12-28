import type { CertificationResponse } from '#shared/types/certification'
import { createColumnHelper } from '@tanstack/vue-table'
import { h } from 'vue'
import type { DataTableFeatures } from '~/lib/data-table'

const columnHelper = createColumnHelper<DataTableFeatures, CertificationResponse>()

export function createCertificationColumns() {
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
      header: 'Credential',
      cell: ({ row }) => {
        const { name, credentialUrl } = row.original
        if (!credentialUrl) return h('span', { class: 'text-muted-foreground' }, '—')

        return h(
          'a',
          {
            href: credentialUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            'aria-label': `View credential for ${name}`,
            class: 'font-semibold text-sky-600',
          },
          'View',
        )
      },
    }),
  ])
}
