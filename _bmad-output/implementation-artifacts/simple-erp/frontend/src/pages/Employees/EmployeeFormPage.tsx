import { useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Box, Typography, Button, TextField, Grid, Paper, CircularProgress,
  Alert, Snackbar,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { employeesApi } from '../../api/employees'
import type { CreateEmployeeRequest } from '../../types/employee'

const employeeSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().min(1, 'Email is required').email('Email must be valid'),
  phone: z.string().optional(),
  hireDate: z.date({ required_error: 'Hire date is required' }),
  position: z.string().min(1, 'Position is required'),
  departmentId: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  country: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactRelationship: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
})

type EmployeeFormData = z.infer<typeof employeeSchema>

const sectionStyle = {
  p: 3,
  mb: 2,
}

const sectionTitle: React.CSSProperties = {
  fontWeight: 600,
  marginBottom: '16px',
  paddingBottom: '8px',
  borderBottom: '1px solid',
  borderColor: 'divider',
}

export default function EmployeeFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      employeeId: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      hireDate: new Date(),
      position: '',
      departmentId: '',
      address: '',
      city: '',
      state: '',
      zip: '',
      country: 'USA',
      emergencyContactName: '',
      emergencyContactRelationship: '',
      emergencyContactPhone: '',
    },
  })

  const onSubmit = async (data: EmployeeFormData) => {
    setLoading(true)
    setError(null)

    try {
      const request: CreateEmployeeRequest = {
        ...data,
        hireDate: data.hireDate.toISOString().split('T')[0],
        phone: data.phone || undefined,
        departmentId: data.departmentId || undefined,
        address: data.address || undefined,
        city: data.city || undefined,
        state: data.state || undefined,
        zip: data.zip || undefined,
        country: data.country || undefined,
        emergencyContactName: data.emergencyContactName || undefined,
        emergencyContactRelationship: data.emergencyContactRelationship || undefined,
        emergencyContactPhone: data.emergencyContactPhone || undefined,
      }

      await employeesApi.create(request)
      setSuccess(true)
    } catch (err: any) {
      const message = err.response?.data?.message
        || err.response?.data?.error?.message
        || 'Failed to create employee'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        navigate('/employees')
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [success, navigate])

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Typography variant="h4" component="h1" gutterBottom>
          {isEdit ? 'Edit Employee' : 'Add Employee'}
        </Typography>

        {/* Section 1: Personal Info */}
        <Paper sx={sectionStyle}>
          <Typography variant="h6" sx={sectionTitle}>
            Personal Information
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="First Name"
                {...register('firstName')}
                error={!!errors.firstName}
                helperText={errors.firstName?.message}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Last Name"
                {...register('lastName')}
                error={!!errors.lastName}
                helperText={errors.lastName?.message}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Email"
                type="email"
                {...register('email')}
                error={!!errors.email}
                helperText={errors.email?.message}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Phone"
                {...register('phone')}
                error={!!errors.phone}
                helperText={errors.phone?.message}
                fullWidth
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Section 2: Employment Info */}
        <Paper sx={sectionStyle}>
          <Typography variant="h6" sx={sectionTitle}>
            Employment Information
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Employee ID"
                {...register('employeeId')}
                error={!!errors.employeeId}
                helperText={errors.employeeId?.message}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Position"
                {...register('position')}
                error={!!errors.position}
                helperText={errors.position?.message}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="hireDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    label="Hire Date"
                    value={field.value}
                    onChange={(date) => field.onChange(date)}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        required: true,
                        error: !!errors.hireDate,
                        helperText: errors.hireDate?.message,
                      },
                    }}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Department"
                {...register('departmentId')}
                error={!!errors.departmentId}
                helperText={errors.departmentId?.message}
                fullWidth
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Section 3: Address */}
        <Paper sx={sectionStyle}>
          <Typography variant="h6" sx={sectionTitle}>
            Address
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                label="Street Address"
                {...register('address')}
                error={!!errors.address}
                helperText={errors.address?.message}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="City"
                {...register('city')}
                error={!!errors.city}
                helperText={errors.city?.message}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                label="State"
                {...register('state')}
                error={!!errors.state}
                helperText={errors.state?.message}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                label="ZIP Code"
                {...register('zip')}
                error={!!errors.zip}
                helperText={errors.zip?.message}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Country"
                {...register('country')}
                error={!!errors.country}
                helperText={errors.country?.message}
                fullWidth
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Section 4: Emergency Contact */}
        <Paper sx={sectionStyle}>
          <Typography variant="h6" sx={sectionTitle}>
            Emergency Contact
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Contact Name"
                {...register('emergencyContactName')}
                error={!!errors.emergencyContactName}
                helperText={errors.emergencyContactName?.message}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Relationship"
                {...register('emergencyContactRelationship')}
                error={!!errors.emergencyContactRelationship}
                helperText={errors.emergencyContactRelationship?.message}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Contact Phone"
                {...register('emergencyContactPhone')}
                error={!!errors.emergencyContactPhone}
                helperText={errors.emergencyContactPhone?.message}
                fullWidth
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Form Actions */}
        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
          >
            {loading ? 'Saving...' : isEdit ? 'Update Employee' : 'Create Employee'}
          </Button>
          <Button variant="outlined" onClick={() => navigate('/employees')}>
            Cancel
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Snackbar
          open={success}
          autoHideDuration={5000}
          onClose={() => setSuccess(false)}
          message="Employee created successfully"
        />
      </Box>
    </LocalizationProvider>
  )
}
