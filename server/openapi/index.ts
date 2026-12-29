import { authPaths } from './auth'
import { certificationPaths } from './certification'
import { educationPaths } from './education'
import { experiencePaths } from './experience'
import { profilePaths } from './profile'
import { projectPaths } from './project'
import { skillPaths } from './skill'
import { skillCategoryPaths } from './skill-category'
import { uploadPaths } from './upload'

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
    { name: 'Certifications', description: 'Certificates and credentials' },
    { name: 'Skill Categories', description: 'Groups of skills' },
    { name: 'Skills', description: 'Skills in a category' },
    { name: 'Projects', description: 'Portfolio projects' },
    { name: 'Uploads', description: 'File uploads' },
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
    ...certificationPaths,
    ...skillCategoryPaths,
    ...skillPaths,
    ...projectPaths,
    ...uploadPaths,
  },
}
