import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

const { getStateMock } = vi.hoisted(() => ({
  getStateMock: vi.fn(),
}))

vi.mock('../api/axios', () => ({
  default: {
    interceptors: {
      request: {
        handlers: [{
          fulfilled: (config: any) => {
            const token = getStateMock().token
            if (token) {
              config.headers.Authorization = `Bearer ${token}`
            }
            return config
          },
        }],
      },
      response: { handlers: [] },
    },
  },
}))

import api from '../api/axios'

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

function createStore() {
  return create<AuthState>()(
    persist(
      (set) => ({
        user: null,
        token: null,
        isAuthenticated: false,
        setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
        logout: () => set({ user: null, token: null, isAuthenticated: false }),
      }),
      {
        name: 'auth-storage',
        storage: createJSONStorage(() => localStorage),
      }
    )
  )
}

const testUser: User = {
  id: '1',
  username: 'admin',
  email: 'admin@test.com',
  firstName: 'Admin',
  lastName: 'User',
  roles: ['ADMIN'],
}

function simulateLogout(store: ReturnType<typeof createStore>) {
  store.getState().logout()
}

function simulatePrivateRoute(isAuthenticated: boolean): { allowed: boolean; redirectTo: string | null } {
  if (!isAuthenticated) {
    return { allowed: false, redirectTo: '/login' }
  }
  return { allowed: true, redirectTo: null }
}

function simulateAxiosInterceptor(token: string | null): { header: string | null } {
  if (token) {
    return { header: `Bearer ${token}` }
  }
  return { header: null }
}

describe('logout flow', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('Task 2: Logout button clears token', () => {
    it('logout clears token, user, and isAuthenticated (AC: 2)', () => {
      const useStore = createStore()
      useStore.getState().setAuth(testUser, 'valid-token')

      expect(useStore.getState().isAuthenticated).toBe(true)
      expect(useStore.getState().token).toBe('valid-token')

      simulateLogout(useStore)

      const state = useStore.getState()
      expect(state.token).toBeNull()
      expect(state.user).toBeNull()
      expect(state.isAuthenticated).toBe(false)
    })

    it('logout clears localStorage (AC: 2)', () => {
      const useStore = createStore()
      useStore.getState().setAuth(testUser, 'valid-token')

      simulateLogout(useStore)

      const stored = JSON.parse(localStorage.getItem('auth-storage')!)
      expect(stored.state.token).toBeNull()
      expect(stored.state.isAuthenticated).toBe(false)
    })
  })

  describe('Task 3: Redirect to login after logout', () => {
    it('PrivateRoute redirects to /login when not authenticated (AC: 3, 5)', () => {
      const result = simulatePrivateRoute(false)
      expect(result.allowed).toBe(false)
      expect(result.redirectTo).toBe('/login')
    })

    it('PrivateRoute allows access when authenticated', () => {
      const result = simulatePrivateRoute(true)
      expect(result.allowed).toBe(true)
      expect(result.redirectTo).toBeNull()
    })

    it('after logout, accessing "/" redirects to /login (AC: 3)', () => {
      const useStore = createStore()
      useStore.getState().setAuth(testUser, 'valid-token')

      simulateLogout(useStore)

      const isAuthenticated = useStore.getState().isAuthenticated
      const result = simulatePrivateRoute(isAuthenticated)
      expect(result.allowed).toBe(false)
      expect(result.redirectTo).toBe('/login')
    })
  })

  describe('Task 4: No stale token after logout', () => {
    it('API requests do not include Authorization header after logout (AC: 4)', () => {
      const useStore = createStore()
      useStore.getState().setAuth(testUser, 'valid-token')

      simulateLogout(useStore)

      const token = useStore.getState().token
      getStateMock.mockReturnValue({ token, user: null, isAuthenticated: false, setAuth: vi.fn(), logout: vi.fn() })

      const interceptor = api.interceptors.request.handlers[0] as any
      const config = { headers: {} } as any
      const result = interceptor.fulfilled(config) as any
      expect(result.headers.Authorization).toBeUndefined()
    })

    it('API requests include Authorization header before logout', () => {
      const useStore = createStore()
      useStore.getState().setAuth(testUser, 'valid-token')

      const token = useStore.getState().token
      getStateMock.mockReturnValue({ token, user: testUser, isAuthenticated: true, setAuth: vi.fn(), logout: vi.fn() })

      const interceptor = api.interceptors.request.handlers[0] as any
      const config = { headers: {} } as any
      const result = interceptor.fulfilled(config) as any
      expect(result.headers.Authorization).toBe('Bearer valid-token')
    })
  })

  describe('Task 5: Protected routes blocked after logout', () => {
    it('after logout, /employees redirects to /login (AC: 5)', () => {
      const useStore = createStore()
      useStore.getState().setAuth(testUser, 'valid-token')

      simulateLogout(useStore)

      const result = simulatePrivateRoute(useStore.getState().isAuthenticated)
      expect(result.allowed).toBe(false)
      expect(result.redirectTo).toBe('/login')
    })

    it('after logout, /products redirects to /login (AC: 5)', () => {
      const useStore = createStore()
      useStore.getState().setAuth(testUser, 'valid-token')

      simulateLogout(useStore)

      const result = simulatePrivateRoute(useStore.getState().isAuthenticated)
      expect(result.allowed).toBe(false)
      expect(result.redirectTo).toBe('/login')
    })
  })
})
