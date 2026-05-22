import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'

import LoginPage from './LoginPage'
import { useAuthStore } from '../../stores/authStore'
import { authApi } from '../../api/auth'
import { createTheme } from '@mui/material/styles'

vi.mock('../../api/auth', () => ({
  authApi: {
    login: vi.fn(),
  },
}))

vi.mock('../../stores/authStore', () => {
  const setAuth = vi.fn()
  const logout = vi.fn()
  return {
    useAuthStore: vi.fn((selector?: any) => {
      const state = {
        user: null,
        token: null,
        isAuthenticated: false,
        setAuth,
        logout,
      }
      return selector ? selector(state) : state
    }),
  }
})

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

const theme = createTheme()

function renderLoginPage() {
  return render(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <LoginPage />
      </BrowserRouter>
    </ThemeProvider>
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders login form with username and password fields', () => {
    renderLoginPage()

    expect(screen.getByLabelText('Username')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('shows validation errors for empty fields', async () => {
    renderLoginPage()

    const submitButton = screen.getByRole('button', { name: /sign in/i })
    await userEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Username is required')).toBeInTheDocument()
      expect(screen.getByText('Password is required')).toBeInTheDocument()
    })
  })

  it('calls authApi.login on form submission', async () => {
    const mockLogin = vi.mocked(authApi.login).mockResolvedValue({
      data: {
        success: true,
        data: {
          token: 'test-token',
          user: {
            id: '1',
            username: 'admin',
            email: 'admin@test.com',
            firstName: 'Admin',
            lastName: 'User',
            roles: ['ADMIN'],
          },
        },
      },
    })

    renderLoginPage()

    await userEvent.type(screen.getByLabelText('Username'), 'admin')
    await userEvent.type(screen.getByLabelText('Password'), 'admin123')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        username: 'admin',
        password: 'admin123',
      })
    })
  })

  it('redirects to dashboard on successful login', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      data: {
        success: true,
        data: {
          token: 'test-token',
          user: {
            id: '1',
            username: 'admin',
            email: 'admin@test.com',
            firstName: 'Admin',
            lastName: 'User',
            roles: ['ADMIN'],
          },
        },
      },
    })

    renderLoginPage()

    await userEvent.type(screen.getByLabelText('Username'), 'admin')
    await userEvent.type(screen.getByLabelText('Password'), 'admin123')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/')
    })
  })

  it('shows error message on failed login', async () => {
    vi.mocked(authApi.login).mockRejectedValue({
      response: {
        data: {
          error: {
            message: 'Invalid username or password',
          },
        },
      },
    })

    renderLoginPage()

    await userEvent.type(screen.getByLabelText('Username'), 'admin')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.getByText('Invalid username or password')).toBeInTheDocument()
    })
  })

  it('disables submit button during loading', async () => {
    vi.mocked(authApi.login).mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 100))
    )

    renderLoginPage()

    await userEvent.type(screen.getByLabelText('Username'), 'admin')
    await userEvent.type(screen.getByLabelText('Password'), 'password')

    const submitButton = screen.getByRole('button', { name: /sign in/i })
    await userEvent.click(submitButton)

    expect(submitButton).toBeDisabled()
  })
})
