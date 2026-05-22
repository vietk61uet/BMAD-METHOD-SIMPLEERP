import { AppBar, Toolbar, Typography, Box, IconButton, Avatar, Chip } from '@mui/material'
import { Notifications as NotificationsIcon, Settings as SettingsIcon } from '@mui/icons-material'

import { useAuthStore } from '../../../stores/authStore'

export default function Header() {
  const { user } = useAuthStore()

  const roleColor = (role: string): 'error' | 'warning' | 'info' | 'default' => {
    switch (role) {
      case 'ADMIN': return 'error'
      case 'MANAGER': return 'warning'
      case 'VIEWER': return 'info'
      default: return 'default'
    }
  }

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor: 'background.paper',
        color: 'text.primary',
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Toolbar>
        <Box sx={{ flexGrow: 1 }} />
        <IconButton color="inherit">
          <NotificationsIcon />
        </IconButton>
        <IconButton color="inherit" sx={{ ml: 1 }}>
          <SettingsIcon />
        </IconButton>
        <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
          <Avatar sx={{ width: 32, height: 32, mr: 1 }}>
            {user?.firstName?.[0] || 'U'}
          </Avatar>
          <Box>
            <Typography variant="body2" noWrap>
              {user?.firstName} {user?.lastName}
            </Typography>
            {user?.roles?.map((role) => (
              <Chip
                key={role}
                label={role}
                size="small"
                color={roleColor(role)}
                sx={{ height: 18, fontSize: '0.625rem', mt: 0.25 }}
              />
            ))}
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  )
}
