import { authPaths } from './auth'
import { educationPaths } from './education'
import { experiencePaths } from './experience'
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
    { name: 'Experiences', description: 'Work history' },
    { name: 'Educations', description: 'Education history' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    ...authPaths,
    ...profilePaths,
    ...experiencePaths,
    ...educationPaths,
  },
}
