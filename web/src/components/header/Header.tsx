import React, { useState } from 'react'
import {
  AppBar, Toolbar, IconButton, Badge, Box, Typography, Tooltip, Avatar, Menu, MenuItem, ListItemIcon, Divider, ButtonBase,
} from '@mui/material'
import ForumIcon from '@mui/icons-material/ForumRounded'
import MenuIcon from '@mui/icons-material/MenuRounded'
import PeopleIcon from '@mui/icons-material/PeopleAltRounded'
import VolumeUpIcon from '@mui/icons-material/VolumeUpRounded'
import VolumeOffIcon from '@mui/icons-material/VolumeOffRounded'
import LogoutIcon from '@mui/icons-material/LogoutRounded'
import ExpandMoreIcon from '@mui/icons-material/ExpandMoreRounded'
import { glass, gradient } from '../../theme'
import { Profile } from '../../types/types'
import { initial } from '../../utils/format.ts'

interface HeaderProps {
  profile: Profile
  connected: boolean
  soundOn: boolean
  onlineCount: number
  totalUnread: number
  showMenu: boolean
  onOpenRooms: () => void
  onToggleUsers: () => void
  onToggleSound: () => void
  onLogout: () => void
}

export const iconButtonSx = {
  border: '1px solid rgba(255,255,255,0.08)',
  bgcolor: 'rgba(255,255,255,0.04)',
  transition: 'all .2s',
  '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
}

export default function Header({
  profile, connected, soundOn, onlineCount, totalUnread, showMenu,
  onOpenRooms, onToggleUsers, onToggleSound, onLogout,
}: HeaderProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  return (
    <AppBar position="static" elevation={0} sx={{ ...glass, borderTop: 0, borderLeft: 0, borderRight: 0 }}>
      <Toolbar sx={{ gap: 1.25 }}>
        {showMenu && (
          <IconButton color="inherit" onClick={onOpenRooms} sx={iconButtonSx} aria-label="Salas">
            <Badge color="error" badgeContent={totalUnread} max={99}>
              <MenuIcon fontSize="small" />
            </Badge>
          </IconButton>
        )}

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexGrow: 1, minWidth: 0 }}>
          <Box
            sx={{
              width: 36, height: 36, borderRadius: '10px', background: gradient, flexShrink: 0,
              display: { xs: showMenu ? 'none' : 'grid', sm: 'grid' }, placeItems: 'center',
              boxShadow: '0 6px 18px rgba(124,92,255,.4)',
            }}
          >
            <ForumIcon sx={{ fontSize: 20, color: '#fff' }} />
          </Box>
          <Typography variant="h6" noWrap sx={{ fontSize: 18, letterSpacing: '-0.01em' }}>
            Chat Online
          </Typography>
          <Tooltip title={connected ? 'Conectado ao servidor' : 'Reconectando...'}>
            <Box
              sx={{
                display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.75, ml: 1, px: 1.25, py: 0.4,
                borderRadius: 999, fontSize: 12, fontWeight: 600,
                color: connected ? 'success.main' : 'warning.main',
                bgcolor: connected ? 'rgba(34,197,94,.1)' : 'rgba(245,158,11,.1)',
              }}
            >
              <Box
                sx={{
                  width: 7, height: 7, borderRadius: '50%', bgcolor: 'currentColor',
                  animation: connected ? 'pulse 2s infinite' : 'none',
                }}
              />
              {connected ? `${onlineCount} online` : 'Reconectando'}
            </Box>
          </Tooltip>
        </Box>

        <Tooltip title={soundOn ? 'Desativar som de notificação' : 'Ativar som de notificação'}>
          <IconButton color="inherit" onClick={onToggleSound} sx={iconButtonSx}>
            {soundOn ? <VolumeUpIcon fontSize="small" /> : <VolumeOffIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
        <Tooltip title="Pessoas online">
          <IconButton color="inherit" onClick={onToggleUsers} sx={iconButtonSx}>
            <PeopleIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <ButtonBase
          onClick={(e) => setAnchor(e.currentTarget)}
          sx={{ ...iconButtonSx, borderRadius: 999, pl: 0.5, pr: { xs: 0.5, sm: 1 }, py: 0.5, gap: 1 }}
        >
          <Avatar sx={{ width: 30, height: 30, fontSize: 14, fontWeight: 700, bgcolor: profile.color, color: '#fff' }}>
            {initial(profile.username)}
          </Avatar>
          <Typography variant="body2" fontWeight={600} sx={{ display: { xs: 'none', sm: 'block' }, maxWidth: 120 }} noWrap>
            {profile.username}
          </Typography>
          <ExpandMoreIcon fontSize="small" sx={{ display: { xs: 'none', sm: 'block' }, color: 'text.secondary' }} />
        </ButtonBase>

        <Menu
          anchorEl={anchor}
          open={!!anchor}
          onClose={() => setAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{ paper: { sx: { mt: 1, minWidth: 200, bgcolor: '#161A33', border: '1px solid rgba(255,255,255,0.08)' } } }}
        >
          <Box sx={{ px: 2, py: 1 }}>
            <Typography fontWeight={700}>{profile.username}</Typography>
            <Typography variant="caption" color={connected ? 'success.main' : 'warning.main'}>
              {connected ? '● Online' : '● Reconectando'}
            </Typography>
          </Box>
          <Divider />
          <MenuItem onClick={() => { setAnchor(null); onLogout() }} sx={{ color: 'error.main' }}>
            <ListItemIcon><LogoutIcon fontSize="small" sx={{ color: 'error.main' }} /></ListItemIcon>
            Sair
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  )
}
