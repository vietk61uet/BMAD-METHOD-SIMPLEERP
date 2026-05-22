import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { createTheme } from '@mui/material/styles'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import EmployeeDetailPage from './EmployeeDetailPage'

const { mockGetById } = vi.hoisted(() => ({
  mockGetById: vi.fn(),
}))

vi.mock('../../api/employees', () => ({
  employeesApi: {
    create: vi.fn(),
    list: vi.fn(),
    getById: mockGetById,
  },
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ id: 'emp-1' }),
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

const mockEmployee = {
  id: 'emp-1',
  employeeId: 'EMP-001',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  phone: '555-0100',
  hireDate: '2024-01-15',
  position: 'Software Engineer',
  departmentId: 'dept-1',
  status: 'ACTIVE',
  address: '123 Main St',
  city: 'Springfield',
  state: 'IL',
  zip: '62701',
  country: 'USA',
  emergencyContactName: 'Jane Doe',
  emergencyContactRelationship: 'Spouse',
  emergencyContactPhone: '555-0200',
  createdAt: '2024-01-15T00:00:00',
}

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
          <EmployeeDetailPage />
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

describe('EmployeeDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows loading spinner while fetching', () => {
    mockGetById.mockReturnValue(new Promise(() => {}))

    renderPage()

    expect(screen.getByRole('progressbar')).toBeDefined()
  })

  it('renders all 4 sections with employee data', async () => {
    mockGetById.mockResolvedValue({
      data: { success: true, data: mockEmployee },
    })

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('Personal Information')).toBeDefined()
    })

    expect(screen.getByText('Employment Information')).toBeDefined()
    expect(screen.getByText('Address')).toBeDefined()
    expect(screen.getByText('Emergency Contact')).toBeDefined()
    expect(screen.getByText('John')).toBeDefined()
    expect(screen.getByText('Doe')).toBeDefined()
    expect(screen.getByText('john@example.com')).toBeDefined()
    expect(screen.getByText('555-0100')).toBeDefined()
    expect(screen.getByText('Software Engineer')).toBeDefined()
    expect(screen.getByText('123 Main St')).toBeDefined()
    expect(screen.getByText('Springfield')).toBeDefined()
    expect(screen.getByText('Jane Doe')).toBeDefined()
    expect(screen.getByText('Spouse')).toBeDefined()
  })

  it('shows error message on fetch failure', async () => {
    mockGetById.mockRejectedValue(new Error('Network error'))

    renderPage()

    await waitFor(() => {
      expect(screen.getByText(/Failed to load employee/)).toBeDefined()
    })
  })

  it('shows not found message on 404', async () => {
    const error = new Error('Not Found') as any
    error.response = { status: 404 }
    mockGetById.mockRejectedValue(error)

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('Employee not found')).toBeDefined()
    })
  })

  it('shows Edit button for admin', async () => {
    mockGetById.mockResolvedValue({
      data: { success: true, data: mockEmployee },
    })

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('Edit')).toBeDefined()
    })
  })

  it('back button navigates to employee list', async () => {
    mockGetById.mockResolvedValue({
      data: { success: true, data: mockEmployee },
    })

    renderPage()

    await waitFor(() => {
      expect(screen.getByText('Back')).toBeDefined()
    })

    const backButton = screen.getByText('Back')
    await userEvent.click(backButton)

    expect(mockNavigate).toHaveBeenCalledWith('/employees')
  })
})
