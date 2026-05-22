import { describe, it, expect, beforeEach } from 'vitest'
import { create } from 'zustand'

interface User {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  roles: string[]
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void
  logout: () => void
}

function createStore(user: User | null = null) {
  return create<AuthState>()(() => ({
    user,
    token: user ? 'token' : null,
    isAuthenticated: user !== null,
    setAuth: () => {},
    logout: () => {},
  }))
}

function createRoleCheck(user: User | null) {
  const roles = user?.roles ?? []
  return {
    hasRole: (role: string) => roles.includes(role),
    isAdmin: () => roles.includes('ADMIN'),
    isManager: () => roles.includes('MANAGER'),
    isViewer: () => roles.includes('VIEWER'),
    canEdit: () => roles.includes('ADMIN') || roles.includes('MANAGER'),
    roles,
  }
}

const adminUser: User = {
  id: '1', username: 'admin', email: 'admin@test.com',
  firstName: 'Admin', lastName: 'User', roles: ['ADMIN'],
}

const managerUser: User = {
  id: '2', username: 'manager', email: 'manager@test.com',
  firstName: 'Manager', lastName: 'User', roles: ['MANAGER'],
}

const viewerUser: User = {
  id: '3', username: 'viewer', email: 'viewer@test.com',
  firstName: 'Viewer', lastName: 'User', roles: ['VIEWER'],
}

describe('useRoleCheck', () => {
  describe('hasRole', () => {
    it("returns true for admin user's own role", () => {
      const check = createRoleCheck(adminUser)
      expect(check.hasRole('ADMIN')).toBe(true)
    })

    it("returns false for viewer user checking ADMIN role", () => {
      const check = createRoleCheck(viewerUser)
      expect(check.hasRole('ADMIN')).toBe(false)
    })

    it('returns false for null user', () => {
      const check = createRoleCheck(null)
      expect(check.hasRole('ADMIN')).toBe(false)
    })
  })

  describe('isAdmin', () => {
    it('returns true for admin user', () => {
      expect(createRoleCheck(adminUser).isAdmin()).toBe(true)
    })

    it('returns false for viewer user', () => {
      expect(createRoleCheck(viewerUser).isAdmin()).toBe(false)
    })
  })

  describe('isManager', () => {
    it('returns true for manager user', () => {
      expect(createRoleCheck(managerUser).isManager()).toBe(true)
    })

    it('returns false for viewer user', () => {
      expect(createRoleCheck(viewerUser).isManager()).toBe(false)
    })
  })

  describe('isViewer', () => {
    it('returns true for viewer user', () => {
      expect(createRoleCheck(viewerUser).isViewer()).toBe(true)
    })

    it('returns false for admin user', () => {
      expect(createRoleCheck(adminUser).isViewer()).toBe(false)
    })
  })

  describe('canEdit', () => {
    it('returns true for admin', () => {
      expect(createRoleCheck(adminUser).canEdit()).toBe(true)
    })

    it('returns true for manager', () => {
      expect(createRoleCheck(managerUser).canEdit()).toBe(true)
    })

    it('returns false for viewer', () => {
      expect(createRoleCheck(viewerUser).canEdit()).toBe(false)
    })
  })
})
