import { profileService } from '../../services/profile'

export default defineEventHandler(async (event) => {
  const { userId } = await requireAuth(event)

  const user = await profileService.getMe(userId)

  if (!user) throw apiError('UNAUTHENTICATED', 'Authentication required')

  return apiSuccess(event, 'DETAIL_DATA', 'User retrieved', user)
})
