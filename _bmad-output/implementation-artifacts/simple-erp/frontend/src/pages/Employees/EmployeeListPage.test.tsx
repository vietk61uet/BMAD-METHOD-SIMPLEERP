import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { createTheme } from '@mui/material/styles'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import EmployeeListPage from './EmployeeListPage'

const { mockList } = vi.hoisted(() => ({
  mockList: vi.fn(),
}))

vi.mock('../../api/employees', () => ({
  employeesApi: {
    create: vi.fn(),
    list: mockList,
  },
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('../../stores/authStore', () => ({
  useAuthStore: (selector: any) => {
    const state = {
      user: { roles: ['ADMIN'] },
      isAuthenticated: true,
      token: 'test-token',
    }
    return selector(state)
  },
}))

const theme = createTheme()

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })
}

function renderPage() {
  const queryClient = createTestQueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <EmployeeListPage />
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

describe('EmployeeListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockList.mockResolvedValue({
      data: {
        success: true,
        data: [],
        meta: { page: 0, size: 10, total: 0 },
      },
    })
  })

  it('renders the page title and Add Employee button for admin', async () => {
    renderPage()

    expect(screen.getByText('Employees')).toBeDefined()
    expect(screen.getByText('Add Employee')).toBeDefined()
  })

  it('renders employee data in the table', async () => {
    mockList.mockResolvedValue({
      data: {
        success: true,
        data: [
          {
            id: 'emp-1',
            employeeId: 'EMP-001',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            position: 'Engineer',
            status: 'ACTIVE',
          },
          {
            id: 'emp-2',
            employeeId: 'EMP-002',
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane@example.com',
            position: 'Manager',
            status: 'INACTIVE',
          },
        ],
        meta: { page: 0, size: 10, total: 2 },
      },
    })

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('John')).toBeDefined()
    })
    await waitFor(() => {
      expect(screen.getByText('Jane')).toBeDefined()
    })
    await waitFor(() => {
      expect(screen.getByText('john@example.com')).toBeDefined()
    })
  })

  it('shows empty state when no employees exist', async () => {
    mockList.mockResolvedValue({
      data: {
        success: true,
        data: [],
        meta: { page: 0, size: 10, total: 0 },
      },
    })

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('No employees found')).toBeDefined()
    })
  })

  it('shows error state on fetch failure', async () => {
    mockList.mockRejectedValue(new Error('Network error'))

    renderPage()

    await waitFor(() => {
      expect(screen.getByText(/Failed to load employees/)).toBeDefined()
    })
  })

  it('navigates to employee detail on row click', async () => {
    mockList.mockResolvedValue({
      data: {
        success: true,
        data: [
          {
            id: 'emp-1',
            employeeId: 'EMP-001',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            position: 'Engineer',
            status: 'ACTIVE',
          },
        ],
        meta: { page: 0, size: 10, total: 1 },
      },
    })

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('John')).toBeDefined()
    })

    const row = screen.getByText('John')
    await userEvent.click(row)

    expect(mockNavigate).toHaveBeenCalledWith('/employees/emp-1')
  })
})
