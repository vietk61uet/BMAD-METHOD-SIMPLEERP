import { Box, Typography, Button } from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { useRoleCheck } from '../../hooks/useRoleCheck'

export default function ProductListPage() {
  const navigate = useNavigate()
  const { canEdit } = useRoleCheck()

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Products
        </Typography>
        {canEdit() && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/products/new')}
          >
            Add Product
          </Button>
        )}
      </Box>

      <Typography variant="body1" color="text.secondary">
        Product list will be implemented here.
      </Typography>
    </Box>
  )
}
