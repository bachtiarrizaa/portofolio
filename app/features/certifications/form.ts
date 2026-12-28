import type { CertificationResponse } from '#shared/types/certification'
import { certificationSchema } from '#shared/schemas/certification'
import { z } from 'zod'

const { name, issuer, issuedOn, credentialUrl } = certificationSchema.shape

export const certificationFormSchema = z
  .object({
    name,
    issuer,
    issuedOn: z
      .string()
      .nullable()
      .transform((value) => value ?? '')
      .pipe(issuedOn),
    expiresOn: z.string().nullable(),
    hasNoExpiry: z.boolean(),
    credentialUrl: z
      .string()
      .transform((value) => value.trim() || null)
      .pipe(credentialUrl.unwrap()),
    credentialFile: z.string().nullable(),
  })
  .refine((form) => form.hasNoExpiry || !!form.expiresOn, {
    path: ['expiresOn'],
    message: 'Expiry date is required',
  })
  .refine((form) => form.hasNoExpiry || !form.expiresOn || form.expiresOn >= form.issuedOn, {
    path: ['expiresOn'],
    message: 'Expiry date must be on or after issued date',
  })
  .transform(({ hasNoExpiry, ...form }) => ({
    ...form,
    expiresOn: hasNoExpiry ? null : form.expiresOn,
  }))

export type CertificationFormValues = z.input<typeof certificationFormSchema>

export function toCertificationFormValues(
  certification?: CertificationResponse | null,
): CertificationFormValues {
  return {
    name: certification?.name ?? '',
    issuer: certification?.issuer ?? '',
    issuedOn: certification?.issuedOn ?? null,
    expiresOn: certification?.expiresOn ?? null,
    hasNoExpiry: !!certification && !certification.expiresOn,
    credentialUrl: certification?.credentialUrl ?? '',
    credentialFile: certification?.credentialFile ?? null,
  }
}
