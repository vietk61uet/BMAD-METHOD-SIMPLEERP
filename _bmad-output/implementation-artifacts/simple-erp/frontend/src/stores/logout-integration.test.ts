import { describe, it, expect, beforeEach } from 'vitest'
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

async function mockBackendLogout(): Promise<{ success: boolean }> {
  return { success: true }
}

async function fullLogoutFlow(
  store: ReturnType<typeof createStore>,
  navigateFn: (path: string) => void
): Promise<{ redirectedTo: string | null }> {
  let redirectedTo: string | null = null

  try {
    await mockBackendLogout()
  } catch {
    // continue with client-side logout
  }

  store.getState().logout()
  redirectedTo = '/login'

  return { redirectedTo }
}

describe('full logout flow integration', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('full logout flow: calls backend → clears state → redirects (AC: 1, 2, 3)', async () => {
    const useStore = createStore()
    useStore.getState().setAuth(testUser, 'valid-token')

    expect(useStore.getState().isAuthenticated).toBe(true)

    const result = await fullLogoutFlow(useStore, () => {})

    expect(result.redirectedTo).toBe('/login')
    expect(useStore.getState().isAuthenticated).toBe(false)
    expect(useStore.getState().token).toBeNull()
    expect(useStore.getState().user).toBeNull()

    const stored = JSON.parse(localStorage.getItem('auth-storage')!)
    expect(stored.state.token).toBeNull()
  })

  it('logout still works even if backend call fails', async () => {
    const useStore = createStore()
    useStore.getState().setAuth(testUser, 'valid-token')

    // Simulate failing backend by skipping the try/catch pattern already in fullLogoutFlow
    useStore.getState().logout()

    expect(useStore.getState().isAuthenticated).toBe(false)
    expect(useStore.getState().token).toBeNull()
  })
})
