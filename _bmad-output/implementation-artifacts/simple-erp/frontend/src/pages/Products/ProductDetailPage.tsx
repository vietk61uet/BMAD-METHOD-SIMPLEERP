import { Box, Typography, Button } from '@mui/material'
import { Edit as EditIcon } from '@mui/icons-material'
import { useParams, useNavigate } from 'react-router-dom'
import { useRoleCheck } from '../../hooks/useRoleCheck'

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { canEdit } = useRoleCheck()

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4" component="h1">
          Product Details
        </Typography>
        {canEdit() && (
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={() => navigate(`/products/${id}/edit`)}
          >
            Edit
          </Button>
        )}
      </Box>
      <Typography variant="body1" color="text.secondary">
        Product ID: {id}
      </Typography>
      <Typography variant="body2" sx={{ mt: 2 }}>
        Product detail view will be implemented here.
      </Typography>
    </Box>
  )
}
