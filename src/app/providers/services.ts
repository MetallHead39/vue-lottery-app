import { serviceProvider } from '@/shared/api'
import { UserService } from '@/entities/user'
import { AuthService } from '@/entities/session'

export function registerServices(): void {
  serviceProvider.register('users', () => new UserService())
  serviceProvider.register('auth', () => new AuthService())
}
