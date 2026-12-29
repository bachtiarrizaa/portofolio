import { projectService } from '../../../services/project'
import { uploadService } from '../../../services/upload'

export default defineEventHandler(async (event) => {
  const content = await readUploadedFile(event)
  const upload = await uploadService.saveFile('projects', content)

  event.waitUntil(projectService.deleteUnusedFiles())

  return apiSuccess(event, 'DATA_CREATED', 'File uploaded', upload)
})
