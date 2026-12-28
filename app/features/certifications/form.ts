import type { CertificationResponse } from '#shared/types/certification'
import { certificationSchema } from '#shared/schemas/certification'
import { z } from 'zod'

const { name, issuer, issuedOn, credentialUrl } = certificationSchema.shape

export const createCertificationFormSchema = (getFileError: (file: File | null) => string | null) =>
  z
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
      credentialFileName: z.string().nullable(),
      file: z.custom<File | null>().superRefine((file, context) => {
        const message = getFileError(file)
        if (message) context.addIssue({ code: 'custom', message })
      }),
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
      credentialFileName: form.file?.name ?? (form.credentialFile ? form.credentialFileName : null),
    }))

export type CertificationFormValues = z.input<ReturnType<typeof createCertificationFormSchema>>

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
    credentialFileName: certification?.credentialFileName ?? null,
    file: null,
  }
}
