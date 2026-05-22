import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { createTheme } from '@mui/material/styles'

import EmployeeFormPage from './EmployeeFormPage'

const { mockCreate } = vi.hoisted(() => ({
  mockCreate: vi.fn(),
}))

vi.mock('../../api/employees', () => ({
  employeesApi: {
    create: mockCreate,
  },
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({}),
  }
})

const theme = createTheme()

function renderForm() {
  return render(
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <EmployeeFormPage />
        </BrowserRouter>
      </ThemeProvider>
    </LocalizationProvider>
  )
}

describe('EmployeeFormPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders all required field inputs', () => {
    renderForm()

    expect(screen.getByRole('textbox', { name: /first name/i })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /last name/i })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /email/i })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /employee id/i })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /position/i })).toBeInTheDocument()
  })

  it('renders all 4 form sections', () => {
    renderForm()

    expect(screen.getByText('Personal Information')).toBeInTheDocument()
    expect(screen.getByText('Employment Information')).toBeInTheDocument()
    expect(screen.getByText('Address')).toBeInTheDocument()
    expect(screen.getByText('Emergency Contact')).toBeInTheDocument()
  })

  it('shows validation errors for empty required fields on submit', async () => {
    renderForm()

    const submitButton = screen.getByRole('button', { name: /create employee/i })
    await userEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('First name is required')).toBeInTheDocument()
    })
    expect(screen.getByText('Last name is required')).toBeInTheDocument()
    expect(screen.getByText('Employee ID is required')).toBeInTheDocument()
    expect(screen.getByText('Position is required')).toBeInTheDocument()
  })

  it('shows email validation error for invalid email', async () => {
    renderForm()

    const emailInput = screen.getByRole('textbox', { name: /email/i })
    await userEvent.type(emailInput, 'not-an-email')

    const submitButton = screen.getByRole('button', { name: /create employee/i })
    await userEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('Email must be valid')).toBeInTheDocument()
    })
  })

  it('calls API and navigates on successful submit', async () => {
    mockCreate.mockResolvedValue({ data: { success: true, data: { id: '1' } } })

    renderForm()

    await userEvent.type(screen.getByRole('textbox', { name: /first name/i }), 'John')
    await userEvent.type(screen.getByRole('textbox', { name: /last name/i }), 'Doe')
    await userEvent.type(screen.getByRole('textbox', { name: /email/i }), 'john@example.com')
    await userEvent.type(screen.getByRole('textbox', { name: /employee id/i }), 'EMP-001')
    await userEvent.type(screen.getByRole('textbox', { name: /position/i }), 'Engineer')

    const submitButton = screen.getByRole('button', { name: /create employee/i })
    await userEvent.click(submitButton)

    await waitFor(() => {
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          employeeId: 'EMP-001',
          position: 'Engineer',
        })
      )
    }, { timeout: 3000 })

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/employees')
    }, { timeout: 3000 })
  })
})
