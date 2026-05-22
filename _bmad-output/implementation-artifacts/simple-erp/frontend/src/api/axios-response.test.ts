import { describe, it, expect, vi, beforeEach } from 'vitest'

const { mockLogout, getStateMock } = vi.hoisted(() => ({
  mockLogout: vi.fn(),
  getStateMock: vi.fn(),
}))

vi.mock('../stores/authStore', () => ({
  useAuthStore: {
    getState: getStateMock,
  },
}))

import api from './axios'

describe('axios response interceptor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getStateMock.mockReturnValue({
      token: null,
      user: null,
      isAuthenticated: false,
      setAuth: vi.fn(),
      logout: mockLogout,
    })
  })

  it('calls logout and redirects to /login on 401 response', () => {
    vi.stubGlobal('location', { href: '' })

    const responseInterceptor = api.interceptors.response.handlers[0] as any
    expect(responseInterceptor).toBeDefined()

    const error = {
      response: { status: 401 },
    }

    const rejected = responseInterceptor.rejected(error) as any
    expect(rejected).rejects.toEqual(error)
    expect(mockLogout).toHaveBeenCalledOnce()
    expect(window.location.href).toBe('/login')
  })

  it('does nothing for non-401 errors', () => {
    const responseInterceptor = api.interceptors.response.handlers[0] as any
    expect(responseInterceptor).toBeDefined()

    const error = {
      response: { status: 500 },
    }

    const rejected = responseInterceptor.rejected(error) as any
    expect(rejected).rejects.toEqual(error)
    expect(mockLogout).not.toHaveBeenCalled()
  })
})
