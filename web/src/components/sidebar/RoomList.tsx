import React from 'react'
import { Box, Typography, ButtonBase, Badge } from '@mui/material'
import { ChatItem, OnlineUser, Room } from '../../types/types'
import { formatRelative } from '../../utils/format.ts'

interface RoomListProps {
    rooms: Room[]
    currentRoom: string
    unread: Record<string, number>
    users: OnlineUser[]
    previews: Record<string, ChatItem | undefined>
    myId?: string
    onSelect: (roomId: string) => void
}

export default function RoomList({ rooms, currentRoom, unread, users, previews, myId, onSelect }: RoomListProps) {
    return (
        <>
            <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5 }}>
                <Typography fontWeight={800} fontSize={18}>Salas</Typography>
                <Typography variant="caption" color="text.secondary">
                    Escolha um assunto e entre na conversa
                </Typography>
            </Box>

            <Box sx={{ flex: 1, overflowY: 'auto', px: 1.25, pb: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                {rooms.map((room) => {
                    const active = room.id === currentRoom
                    const count = users.filter((u) => u.room === room.id).length
                    const last = previews[room.id]
                    const lastMsg = last && last.type !== 'system' ? last : undefined
                    const unreadCount = unread[room.id] ?? 0

                    let preview = room.description
                    if (lastMsg) preview = `${lastMsg.authorId === myId ? 'Você' : lastMsg.author}: ${lastMsg.text}`

                    return (
                        <ButtonBase
                            key={room.id}
                            onClick={() => onSelect(room.id)}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5,
                                p: 1.25,
                                borderRadius: 3,
                                textAlign: 'left',
                                justifyContent: 'flex-start',
                                position: 'relative',
                                transition: 'background-color .2s',
                                bgcolor: active ? 'rgba(124,92,255,0.16)' : 'transparent',
                                '&:hover': { bgcolor: active ? 'rgba(124,92,255,0.2)' : 'rgba(255,255,255,0.05)' },
                                '&::before': {
                                    content: '""',
                                    position: 'absolute',
                                    left: -10,
                                    top: '20%',
                                    bottom: '20%',
                                    width: 4,
                                    borderRadius: 4,
                                    background: 'linear-gradient(180deg, #7C5CFF, #22D3EE)',
                                    opacity: active ? 1 : 0,
                                    transition: 'opacity .2s',
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    width: 46,
                                    height: 46,
                                    flexShrink: 0,
                                    borderRadius: '14px',
                                    display: 'grid',
                                    placeItems: 'center',
                                    fontSize: 22,
                                    bgcolor: active ? 'rgba(124,92,255,0.25)' : 'rgba(255,255,255,0.06)',
                                    border: '1px solid rgba(255,255,255,0.06)',
                                }}
                            >
                                {room.emoji}
                            </Box>

                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography fontWeight={unreadCount ? 800 : 700} fontSize={14.5} noWrap sx={{ flex: 1 }}>
                                        {room.name}
                                    </Typography>
                                    {lastMsg && (
                                        <Typography variant="caption" color={unreadCount ? 'secondary.main' : 'text.secondary'} sx={{ fontSize: 11 }}>
                                            {formatRelative(lastMsg.timestamp)}
                                        </Typography>
                                    )}
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography
                                        variant="body2"
                                        noWrap
                                        sx={{ flex: 1, fontSize: 12.5, color: unreadCount ? 'text.primary' : 'text.secondary' }}
                                    >
                                        {preview}
                                    </Typography>
                                    {unreadCount > 0 ? (
                                        <Badge
                                            badgeContent={unreadCount}
                                            max={99}
                                            sx={{ mr: 1, '& .MuiBadge-badge': { background: 'linear-gradient(135deg,#7C5CFF,#22D3EE)', color: '#fff', fontWeight: 700 } }}
                                        />
                                    ) : (
                                        count > 0 && (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', fontSize: 11 }}>
                                                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'success.main' }} />
                                                {count}
                                            </Box>
                                        )
                                    )}
                                </Box>
                            </Box>
                        </ButtonBase>
                    )
                })}
            </Box>
        </>
    )
}
