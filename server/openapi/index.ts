import { authPaths } from './auth'
import { profilePaths } from './profile'

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'Portfolio API',
    version: '1.0.0',
  },
  tags: [
    { name: 'Auth', description: 'Admin login and session' },
    { name: 'Profile', description: 'Current user' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    ...authPaths,
    ...profilePaths,
  },
}
