import { z } from 'zod'
import { certificatePathSchema } from './upload'

export const certificationSchema = z
  .object({
    name: z.string().trim().min(1, 'Certification name is required').max(200),
    issuer: z.string().trim().min(1, 'Issuer name is required').max(200),
    issuedOn: z.iso.date({
      error: (issue) =>
        issue.input ? 'Issued date must be YYYY-MM-DD' : 'Issued date is required',
    }),
    expiresOn: z.iso.date('Expiry date must be YYYY-MM-DD').nullable().default(null),
    credentialUrl: z
      .url({ protocol: /^https?$/, error: 'Credential URL must be a valid URL' })
      .nullable()
      .default(null),
    credentialFile: certificatePathSchema.nullable().default(null),
    credentialFileName: z.string().trim().min(1).max(255).nullable().default(null),
  })
  .refine((data) => !data.expiresOn || data.expiresOn >= data.issuedOn, {
    path: ['expiresOn'],
    message: 'Expiry date must be on or after issued date',
  })
  .refine((data) => !data.credentialFileName || !!data.credentialFile, {
    path: ['credentialFileName'],
    message: 'File name requires a certificate file',
  })

export const certificationResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  issuer: z.string(),
  issuedOn: z.iso.date(),
  expiresOn: z.iso.date().nullable(),
  credentialUrl: z.string().nullable(),
  credentialFile: z.string().nullable(),
  credentialFileName: z.string().nullable(),
})
