import { z } from 'zod'
import type { ErrorCode, SuccessCode } from '#shared/types/api'
import { errorCodes, successCodes } from '#shared/utils/api-codes'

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

export function apiResponses(successCode: SuccessCode, data: z.ZodType, errors: ErrorCode[] = []) {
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
          ? body.extend({ errors: z.record(z.string(), z.array(z.string())) })
          : body,
      ),
    }
  }

  return responses
}
