import { describe, it, expect, beforeEach, vi } from 'vitest'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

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

function createTestStore() {
  return create<AuthState>()(
    persist(
      (set) => ({
        user: null,
        token: null,
        isAuthenticated: false,
        setAuth: (user, token) =>
          set({
            user,
            token,
            isAuthenticated: true,
          }),
        logout: () =>
          set({
            user: null,
            token: null,
            isAuthenticated: false,
          }),
      }),
      {
        name: 'auth-storage',
        storage: createJSONStorage(() => localStorage),
      }
    )
  )
}

describe('authStore', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('setAuth', () => {
    it('sets user, token, and isAuthenticated on login', () => {
      const useStore = createTestStore()
      const user: User = { id: '1', username: 'admin', email: 'admin@test.com', firstName: 'Admin', lastName: 'User', roles: ['ADMIN'] }

      useStore.getState().setAuth(user, 'test-token')

      const state = useStore.getState()
      expect(state.token).toBe('test-token')
      expect(state.user).toEqual(user)
      expect(state.isAuthenticated).toBe(true)
    })
  })

  describe('logout', () => {
    it('clears token, user, and sets isAuthenticated to false', () => {
      const useStore = createTestStore()
      const user: User = { id: '1', username: 'admin', email: 'admin@test.com', firstName: 'Admin', lastName: 'User', roles: ['ADMIN'] }

      useStore.getState().setAuth(user, 'test-token')
      useStore.getState().logout()

      const state = useStore.getState()
      expect(state.token).toBeNull()
      expect(state.user).toBeNull()
      expect(state.isAuthenticated).toBe(false)
    })
  })

  describe('token persistence', () => {
    it('persists token to localStorage on setAuth', () => {
      const useStore = createTestStore()
      const user: User = { id: '1', username: 'admin', email: 'admin@test.com', firstName: 'Admin', lastName: 'User', roles: ['ADMIN'] }

      useStore.getState().setAuth(user, 'test-token')

      const stored = localStorage.getItem('auth-storage')
      expect(stored).toBeTruthy()
      const parsed = JSON.parse(stored!)
      expect(parsed.state.token).toBe('test-token')
      expect(parsed.state.isAuthenticated).toBe(true)
    })

    it('restores token from localStorage on rehydration', () => {
      const preloaded = JSON.stringify({
        state: {
          token: 'persisted-token',
          user: { id: '1', username: 'admin', email: 'admin@test.com', firstName: 'Admin', lastName: 'User', roles: ['ADMIN'] },
          isAuthenticated: true,
        },
        version: 0,
      })
      localStorage.setItem('auth-storage', preloaded)

      const useStore = createTestStore()
      const state = useStore.getState()
      expect(state.token).toBe('persisted-token')
      expect(state.isAuthenticated).toBe(true)
    })

    it('clears token from localStorage on logout', () => {
      const useStore = createTestStore()
      const user: User = { id: '1', username: 'admin', email: 'admin@test.com', firstName: 'Admin', lastName: 'User', roles: ['ADMIN'] }

      useStore.getState().setAuth(user, 'test-token')
      useStore.getState().logout()

      const stored = localStorage.getItem('auth-storage')
      if (stored) {
        const parsed = JSON.parse(stored)
        expect(parsed.state.token).toBeNull()
        expect(parsed.state.isAuthenticated).toBe(false)
      }
    })
  })
})
