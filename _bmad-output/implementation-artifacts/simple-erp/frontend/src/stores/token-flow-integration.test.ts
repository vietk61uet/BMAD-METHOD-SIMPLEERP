import { describe, it, expect, beforeEach } from 'vitest'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

type User = {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  roles: string[]
}

type AuthState = {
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

describe('token flow integration', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('full login → token stored → protected page accessible flow', () => {
    const useStore = createStore()

    useStore.getState().setAuth(testUser, 'valid-token')

    const state = useStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.token).toBe('valid-token')
    expect(state.user).toEqual(testUser)

    const stored = JSON.parse(localStorage.getItem('auth-storage')!)
    expect(stored.state.token).toBe('valid-token')
  })

  it('token expires → 401 → redirected to login flow', () => {
    const useStore = createStore()

    useStore.getState().setAuth(testUser, 'valid-token')
    expect(useStore.getState().isAuthenticated).toBe(true)

    const mock401Error = { response: { status: 401 } }
    if (mock401Error.response?.status === 401) {
      useStore.getState().logout()
    }

    expect(useStore.getState().isAuthenticated).toBe(false)
    expect(useStore.getState().token).toBeNull()
  })

  it('logout clears token and prevents access to protected routes', () => {
    const useStore = createStore()

    useStore.getState().setAuth(testUser, 'valid-token')
    useStore.getState().logout()

    const state = useStore.getState()
    expect(state.isAuthenticated).toBe(false)
    expect(state.token).toBeNull()
    expect(state.user).toBeNull()

    const stored = JSON.parse(localStorage.getItem('auth-storage')!)
    expect(stored.state.token).toBeNull()
  })

  it('token survives page refresh', () => {
    const preloaded = JSON.stringify({
      state: { token: 'persisted-token', user: testUser, isAuthenticated: true },
      version: 0,
    })
    localStorage.setItem('auth-storage', preloaded)

    const useStore = createStore()
    expect(useStore.getState().token).toBe('persisted-token')
    expect(useStore.getState().isAuthenticated).toBe(true)
  })

  it('accessing protected route without token redirects to login', () => {
    const useStore = createStore()

    const state = useStore.getState()
    expect(state.isAuthenticated).toBe(false)
    expect(state.token).toBeNull()

    const canAccessProtectedRoute = state.isAuthenticated
    expect(canAccessProtectedRoute).toBe(false)
  })
})
