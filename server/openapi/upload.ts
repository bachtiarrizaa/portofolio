import { uploadResponseSchema } from '#shared/schemas/upload'
import { parseMaxUploadSizeMb } from '#shared/utils/max-upload-size'
import { apiResponses } from './helpers'

const maxSizeMb = parseMaxUploadSizeMb(useRuntimeConfig().public.maxUploadSizeMb)

export const uploadPaths = {
  '/api/admin/uploads': {
    post: {
      tags: ['Uploads'],
      security: [{ bearerAuth: [] }],
      summary: 'Upload certificate file',
      description:
        `Accepts a PDF, JPG, PNG, or WebP up to ${maxSizeMb} MB. ` +
        'Send the returned path as `credentialFile` when saving a certification.',
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['file'],
              properties: { file: { type: 'string', format: 'binary' } },
            },
          },
        },
      },
      responses: apiResponses('DATA_CREATED', uploadResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'PAYLOAD_TOO_LARGE',
        'VALIDATION_FAILED',
      ]),
    },
  },
  '/api/admin/uploads/projects': {
    post: {
      tags: ['Uploads'],
      security: [{ bearerAuth: [] }],
      summary: 'Upload project image',
      description:
        `Accepts a JPG, PNG, or WebP up to ${maxSizeMb} MB. ` +
        'Send the returned path as `coverImage` or in `images` when saving a project.',
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['file'],
              properties: { file: { type: 'string', format: 'binary' } },
            },
          },
        },
      },
      responses: apiResponses('DATA_CREATED', uploadResponseSchema, [
        'MALFORMED_REQUEST',
        'UNAUTHENTICATED',
        'TOKEN_EXPIRED',
        'PAYLOAD_TOO_LARGE',
        'VALIDATION_FAILED',
      ]),
    },
  },
}
