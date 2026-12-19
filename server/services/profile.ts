import type { ProfileMeResponse } from '#shared/types/profile'
import { userRepository, type UserRepository } from '../repositories/users'

export class ProfileService {
  constructor(private readonly userRepository: UserRepository) {}

  async getMe(userId: string): Promise<ProfileMeResponse | null> {
    return this.userRepository.findByUserId(userId)
  }
}

export const profileService = new ProfileService(userRepository)
