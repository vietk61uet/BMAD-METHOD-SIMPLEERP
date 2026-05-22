import { useAuthStore } from '../stores/authStore'

export function useRoleCheck() {
  const roles = useAuthStore((s) => s.user?.roles ?? [])

  return {
    hasRole: (role: string) => roles.includes(role),

    isAdmin: () => roles.includes('ADMIN'),

    isManager: () => roles.includes('MANAGER'),

    isViewer: () => roles.includes('VIEWER'),

    canEdit: () => roles.includes('ADMIN') || roles.includes('MANAGER'),

    roles,
  }
}
