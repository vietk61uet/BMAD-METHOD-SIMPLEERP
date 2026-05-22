import { Box, Typography, Button, Chip, CircularProgress, Alert, Paper, Grid } from '@mui/material'
import { Edit as EditIcon, ArrowBack as ArrowBackIcon } from '@mui/icons-material'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { employeesApi } from '../../api/employees'
import { useRoleCheck } from '../../hooks/useRoleCheck'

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

function FieldValue({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <Grid item xs={12} sm={6}>
      <Typography variant="subtitle2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1">
        {value || '—'}
      </Typography>
    </Grid>
  )
}

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { canEdit } = useRoleCheck()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeesApi.getById(id!),
    enabled: !!id,
  })

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (isError) {
    const axiosError = error as { response?: { status?: number } }
    const is404 = axiosError?.response?.status === 404

    return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/employees')}
            sx={{ mr: 2 }}
          >
            Back
          </Button>
          <Typography variant="h4" component="h1">
            Employee Details
          </Typography>
        </Box>
        <Alert severity={is404 ? 'info' : 'error'}>
          {is404
            ? 'Employee not found'
            : `Failed to load employee: ${(error as Error)?.message ?? 'Unknown error'}`}
        </Alert>
      </Box>
    )
  }

  const employee = data?.data.data

  if (!employee) {
    return (
      <Box>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/employees')}>
          Back
        </Button>
        <Alert severity="info" sx={{ mt: 2 }}>
          Employee not found
        </Alert>
      </Box>
    )
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString()
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/employees')}
            sx={{ mr: 2 }}
          >
            Back
          </Button>
          <Typography variant="h4" component="h1">
            Employee Details
          </Typography>
        </Box>
        {canEdit() && (
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={() => navigate(`/employees/${id}/edit`)}
          >
            Edit
          </Button>
        )}
      </Box>

      {/* Section 1: Personal Information */}
      <Paper sx={sectionStyle}>
        <Typography variant="h6" sx={sectionTitle}>
          Personal Information
        </Typography>
        <Grid container spacing={2}>
          <FieldValue label="First Name" value={employee.firstName} />
          <FieldValue label="Last Name" value={employee.lastName} />
          <FieldValue label="Email" value={employee.email} />
          <FieldValue label="Phone" value={employee.phone} />
        </Grid>
      </Paper>

      {/* Section 2: Employment Information */}
      <Paper sx={sectionStyle}>
        <Typography variant="h6" sx={sectionTitle}>
          Employment Information
        </Typography>
        <Grid container spacing={2}>
          <FieldValue label="Employee ID" value={employee.employeeId} />
          <FieldValue label="Position" value={employee.position} />
          <FieldValue label="Department" value={employee.departmentId} />
          <FieldValue
            label="Hire Date"
            value={employee.hireDate ? formatDate(employee.hireDate) : null}
          />
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Status
            </Typography>
            <Chip
              label={employee.status}
              size="small"
              color={employee.status === 'ACTIVE' ? 'success' : 'default'}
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
          <FieldValue label="Street Address" value={employee.address} />
          <FieldValue label="City" value={employee.city} />
          <FieldValue label="State" value={employee.state} />
          <FieldValue label="ZIP Code" value={employee.zip} />
          <FieldValue label="Country" value={employee.country} />
        </Grid>
      </Paper>

      {/* Section 4: Emergency Contact */}
      <Paper sx={sectionStyle}>
        <Typography variant="h6" sx={sectionTitle}>
          Emergency Contact
        </Typography>
        <Grid container spacing={2}>
          <FieldValue label="Contact Name" value={employee.emergencyContactName} />
          <FieldValue label="Relationship" value={employee.emergencyContactRelationship} />
          <FieldValue label="Contact Phone" value={employee.emergencyContactPhone} />
        </Grid>
      </Paper>
    </Box>
  )
}
