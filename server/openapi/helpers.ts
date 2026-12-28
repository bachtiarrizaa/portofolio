import { z } from 'zod'
import type { ErrorCode, SuccessCode } from '#shared/types/api'
import { paginationMetaSchema } from '#shared/schemas/pagination'
import { errorCodes, successCodes } from '#shared/utils/api-codes'

const fieldErrors = z.record(z.string(), z.array(z.string()))

function jsonContent(schema: z.ZodType, io: 'input' | 'output' = 'output') {
  const { $schema, ...jsonSchema } = z.toJSONSchema(schema, { io })

  return { 'application/json': { schema: jsonSchema } }
}

export function jsonBody(schema: z.ZodType) {
  return { required: true, content: jsonContent(schema, 'input') }
}

export const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'string', format: 'uuid' },
}

export const listQueryParams = [
  { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
  {
    name: 'perPage',
    in: 'query',
    schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
  },
  { name: 'search', in: 'query', schema: { type: 'string', maxLength: 100 } },
]

export function apiResponses(
  successCode: SuccessCode,
  data: z.ZodType,
  errors: ErrorCode[] = [],
  options: { paginated?: boolean } = {},
) {
  const successStatus = successCodes[successCode]

  const responses: Record<number, object> = {
    [successStatus]: {
      description: successCode,
      content: jsonContent(
        z.object({
          success: z.literal(true),
          code: z.literal(successCode),
          statusCode: z.literal(successStatus),
          message: z.string(),
          data,
          ...(options.paginated && { meta: paginationMetaSchema }),
        }),
      ),
    },
  }

  for (const status of new Set(errors.map((code) => errorCodes[code]))) {
    const codes = errors.filter((code) => errorCodes[code] === status)

    const body = z.object({
      success: z.literal(false),
      code: z.enum(codes),
      statusCode: z.literal(status),
      message: z.string(),
    })

    responses[status] = {
      description: codes.join(', '),
      content: jsonContent(
        codes.includes('VALIDATION_FAILED')
          ? body.extend({ errors: fieldErrors })
          : codes.includes('CONFLICT')
            ? body.extend({ errors: fieldErrors.optional() })
            : body,
      ),
    }
  }

  return responses
}
