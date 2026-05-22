import { Navigate } from 'react-router-dom'
import { useRoleCheck } from '../../hooks/useRoleCheck'

interface RoleGuardProps {
  roles: string[]
  children: React.ReactNode
}

export default function RoleGuard({ roles, children }: RoleGuardProps) {
  const { hasRole } = useRoleCheck()
  const hasRequiredRole = roles.some((r) => hasRole(r))

  if (!hasRequiredRole) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
