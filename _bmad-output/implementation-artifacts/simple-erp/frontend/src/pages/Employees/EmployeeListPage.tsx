import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Button,
  Chip,
  LinearProgress,
  Stack,
  Alert,
} from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridSortModel,
} from '@mui/x-data-grid'

import { employeesApi } from '../../api/employees'
import { useRoleCheck } from '../../hooks/useRoleCheck'
import type { Employee } from '../../types/employee'

const columns: GridColDef<Employee>[] = [
  {
    field: 'firstName',
    headerName: 'First Name',
    width: 130,
  },
  {
    field: 'lastName',
    headerName: 'Last Name',
    width: 130,
  },
  {
    field: 'email',
    headerName: 'Email',
    width: 220,
  },
  {
    field: 'position',
    headerName: 'Position',
    width: 180,
  },
  {
    field: 'status',
    headerName: 'Status',
    width: 120,
    renderCell: (params) => (
      <Chip
        label={params.value}
        size="small"
        color={params.value === 'ACTIVE' ? 'success' : 'default'}
      />
    ),
  },
]

function NoRowsOverlay() {
  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      height="100%"
      spacing={1}
    >
      <Typography variant="body1" color="text.secondary">
        No employees found
      </Typography>
    </Stack>
  )
}

export default function EmployeeListPage() {
  const navigate = useNavigate()
  const { canEdit } = useRoleCheck()

  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 10,
  })
  const [sortModel, setSortModel] = useState<GridSortModel>([
    { field: 'lastName', sort: 'asc' },
  ])

  const sortBy = sortModel.length > 0 ? sortModel[0].field : 'lastName'
  const sortDir = sortModel.length > 0 ? sortModel[0].sort ?? 'asc' : 'asc'

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'employees',
      {
        page: paginationModel.page,
        size: paginationModel.pageSize,
        sortBy,
        sortDir,
      },
    ],
    queryFn: () =>
      employeesApi.list({
        page: paginationModel.page,
        size: paginationModel.pageSize,
        sortBy,
        sortDir,
      }),
  })

  const rows = data?.data.data ?? []
  const total = data?.data.meta.total ?? 0

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4" component="h1">
          Employees
        </Typography>
        {canEdit() && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/employees/new')}
          >
            Add Employee
          </Button>
        )}
      </Box>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load employees: {(error as Error)?.message ?? 'Unknown error'}
          <Button size="small" onClick={() => refetch()} sx={{ ml: 1 }}>
            Retry
          </Button>
        </Alert>
      )}

      <Box sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          rowCount={total}
          paginationMode="server"
          sortingMode="server"
          paginationModel={paginationModel}
          onPaginationModelChange={setPaginationModel}
          sortModel={sortModel}
          onSortModelChange={setSortModel}
          loading={isLoading}
          pageSizeOptions={[10, 25, 50]}
          onRowClick={(params) => navigate(`/employees/${params.row.id}`)}
          slots={{
            loadingOverlay: LinearProgress,
            noRowsOverlay: NoRowsOverlay,
          }}
          sx={{ cursor: 'pointer' }}
          disableRowSelectionOnClick
        />
      </Box>
    </Box>
  )
}
