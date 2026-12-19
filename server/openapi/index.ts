import { authPaths } from './auth'

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'Portfolio API',
    version: '1.0.0',
  },
  tags: [{ name: 'Auth', description: 'Admin login and session' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    ...authPaths,
  },
}
