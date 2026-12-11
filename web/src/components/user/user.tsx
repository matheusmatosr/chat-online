import React, { useState } from 'react'
import { Button, Box, Typography, Stack, TextField, InputAdornment, Avatar, ButtonBase } from '@mui/material'
import PersonIcon from '@mui/icons-material/PersonRounded'
import ForumIcon from '@mui/icons-material/ForumRounded'
import ArrowForwardIcon from '@mui/icons-material/ArrowForwardRounded'
import CheckIcon from '@mui/icons-material/CheckRounded'
import { glass, gradient } from '../../theme'
import { Profile } from '../../types/types'
import { AVATAR_COLORS, initial } from '../../utils/format.ts'

interface LoginProps {
  onLogin: (profile: Profile) => void
}

const FEATURES = [
  { emoji: '💬', title: 'Salas temáticas', text: 'Geral, Tecnologia, Games, Música e mais' },
  { emoji: '⚡', title: 'Tempo real', text: 'Veja quem está online e quem está digitando' },
  { emoji: '🔥', title: 'Reações', text: 'Reaja às mensagens com um clique' },
]

const PREVIEW = [
  { name: 'Ana', color: '#EC4899', text: 'Alguém viu o lançamento de ontem? 🚀', mine: false },
  { name: 'Leo', color: '#10B981', text: 'Vi sim, ficou incrível!', mine: false },
  { name: 'Você', color: '#7C5CFF', text: 'Bora conversar na sala de Tecnologia 💻', mine: true },
]

function readSavedProfile(): Profile | null {
  try {
    return JSON.parse(localStorage.getItem('profile') || 'null')
  } catch {
    return null
  }
}

export default function Login({ onLogin }: LoginProps) {
  const saved = readSavedProfile()
  const [username, setUsername] = useState(saved?.username ?? '')
  const [color, setColor] = useState(saved?.color ?? AVATAR_COLORS[0])

  const handleSubmit = () => {
    const name = username.trim()
    if (!name) return
    onLogin({ username: name.slice(0, 24), color })
  }

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1.1fr 1fr' },
        alignItems: 'center',
        gap: { xs: 4, md: 8 },
        maxWidth: 1180,
        mx: 'auto',
        px: { xs: 2, sm: 4 },
        py: { xs: 4, md: 6 },
      }}
    >
      {/* Apresentação */}
      <Box sx={{ display: { xs: 'none', md: 'block' }, animation: 'fadeUp .5s ease' }}>
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.5, mb: 3, borderRadius: 999, bgcolor: 'rgba(124,92,255,0.12)', border: '1px solid rgba(124,92,255,0.3)', fontSize: 13, fontWeight: 600 }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: 'success.main', animation: 'pulse 2s infinite' }} />
          Conversas acontecendo agora
        </Box>
        <Typography sx={{ fontSize: { md: 48, lg: 56 }, fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.03em', mb: 2 }}>
          Converse com todo mundo,{' '}
          <Box component="span" sx={{ background: gradient, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
            em tempo real.
          </Box>
        </Typography>
        <Typography color="text.secondary" fontSize={18} mb={4} maxWidth={480}>
          Entre em uma sala, encontre pessoas com os mesmos interesses e comece a conversar em segundos.
        </Typography>

        {/* Prévia animada */}
        <Box sx={{ ...glass, borderRadius: 4, p: 2.5, maxWidth: 460, boxShadow: '0 30px 80px rgba(0,0,0,.4)' }}>
          {PREVIEW.map((msg, i) => (
            <Box
              key={i}
              sx={{
                display: 'flex',
                flexDirection: msg.mine ? 'row-reverse' : 'row',
                alignItems: 'flex-end',
                gap: 1,
                mb: i < PREVIEW.length - 1 ? 1.5 : 0,
                opacity: 0,
                animation: `fadeUp .5s ease ${0.4 + i * 0.6}s forwards`,
              }}
            >
              {!msg.mine && (
                <Avatar sx={{ width: 30, height: 30, fontSize: 13, fontWeight: 700, bgcolor: msg.color, color: '#fff' }}>{msg.name[0]}</Avatar>
              )}
              <Box
                sx={{
                  px: 1.75, py: 1, borderRadius: '16px', fontSize: 14,
                  ...(msg.mine
                    ? { background: gradient, color: '#fff', borderBottomRightRadius: 6 }
                    : { bgcolor: 'rgba(255,255,255,0.07)', borderBottomLeftRadius: 6 }),
                }}
              >
                {!msg.mine && <Box sx={{ fontSize: 11, fontWeight: 700, color: msg.color, mb: 0.25 }}>{msg.name}</Box>}
                {msg.text}
              </Box>
            </Box>
          ))}
        </Box>

        <Stack direction="row" spacing={3} mt={4}>
          {FEATURES.map((f) => (
            <Box key={f.title} sx={{ flex: 1 }}>
              <Typography fontSize={22}>{f.emoji}</Typography>
              <Typography fontWeight={700} fontSize={14}>{f.title}</Typography>
              <Typography variant="body2" color="text.secondary" fontSize={13}>{f.text}</Typography>
            </Box>
          ))}
        </Stack>
      </Box>

      {/* Formulário */}
      <Box
        component="form"
        onSubmit={(e) => { e.preventDefault(); handleSubmit() }}
        sx={{
          ...glass,
          width: '100%',
          maxWidth: 440,
          mx: 'auto',
          borderRadius: 5,
          p: { xs: 3, sm: 5 },
          boxShadow: '0 30px 80px rgba(0,0,0,.45)',
          animation: 'fadeUp .4s ease',
        }}
      >
        <Stack spacing={3} alignItems="center" textAlign="center">
          <Box sx={{ position: 'relative' }}>
            <Avatar
              sx={{
                width: 84, height: 84, fontSize: 36, fontWeight: 800, bgcolor: color, color: '#fff',
                boxShadow: `0 12px 32px ${color}66`, transition: 'background-color .3s, box-shadow .3s',
              }}
            >
              {username.trim() ? initial(username) : <PersonIcon sx={{ fontSize: 40 }} />}
            </Avatar>
            <Box
              sx={{
                position: 'absolute', right: -6, bottom: -6, width: 34, height: 34, borderRadius: '10px',
                background: gradient, display: 'grid', placeItems: 'center', border: '3px solid #12152A',
              }}
            >
              <ForumIcon sx={{ fontSize: 16, color: '#fff' }} />
            </Box>
          </Box>

          <Box>
            <Typography variant="h4" gutterBottom>
              {saved ? 'Bem-vindo de volta!' : 'Crie seu perfil'}
            </Typography>
            <Typography color="text.secondary">Escolha um nome e uma cor para começar.</Typography>
          </Box>

          <TextField
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Seu nome"
            fullWidth
            autoFocus
            slotProps={{
              htmlInput: { maxLength: 24 },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                sx: { borderRadius: 3, bgcolor: 'rgba(255,255,255,0.04)' },
              },
            }}
          />

          <Box sx={{ width: '100%', textAlign: 'left' }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Cor do avatar
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
              {AVATAR_COLORS.map((c) => (
                <ButtonBase
                  key={c}
                  onClick={() => setColor(c)}
                  aria-label={`Cor ${c}`}
                  sx={{
                    width: 34, height: 34, borderRadius: '50%', bgcolor: c,
                    outline: color === c ? '2px solid #fff' : '2px solid transparent', outlineOffset: 2,
                    transition: 'transform .15s', '&:hover': { transform: 'scale(1.12)' },
                  }}
                >
                  {color === c && <CheckIcon sx={{ fontSize: 18, color: '#fff' }} />}
                </ButtonBase>
              ))}
            </Box>
          </Box>

          <Button type="submit" fullWidth size="large" variant="contained" endIcon={<ArrowForwardIcon />} disabled={!username.trim()}>
            Entrar no chat
          </Button>
        </Stack>
      </Box>
    </Box>
  )
}
