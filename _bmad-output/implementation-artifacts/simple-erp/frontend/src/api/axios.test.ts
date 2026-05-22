import { describe, it, expect, vi, beforeEach } from 'vitest'

const { getStateMock } = vi.hoisted(() => ({
  getStateMock: vi.fn(),
}))

vi.mock('../stores/authStore', () => ({
  useAuthStore: {
    getState: getStateMock,
  },
}))

import api from './axios'

describe('axios request interceptor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('adds Authorization header when token exists in auth store', () => {
    getStateMock.mockReturnValue({
      token: 'test-jwt-token',
      user: null,
      isAuthenticated: false,
      setAuth: vi.fn(),
      logout: vi.fn(),
    })

    const interceptor = api.interceptors.request.handlers[0]
    expect(interceptor).toBeDefined()

    const config = { headers: { Authorization: '' } } as any
    const result = interceptor.fulfilled(config) as any
    expect(result.headers.Authorization).toBe('Bearer test-jwt-token')
  })

  it('does not add Authorization header when token is null', () => {
    getStateMock.mockReturnValue({
      token: null,
      user: null,
      isAuthenticated: false,
      setAuth: vi.fn(),
      logout: vi.fn(),
    })

    const interceptor = api.interceptors.request.handlers[0]
    expect(interceptor).toBeDefined()

    const config = { headers: { Authorization: '' } } as any
    const result = interceptor.fulfilled(config) as any
    expect(result.headers.Authorization).toBeUndefined()
  })
})
