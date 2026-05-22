import { Box, Typography } from '@mui/material'
import { useParams } from 'react-router-dom'

export default function ProductFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        {isEdit ? 'Edit Product' : 'Add Product'}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Product form will be implemented here.
      </Typography>
    </Box>
  )
}
