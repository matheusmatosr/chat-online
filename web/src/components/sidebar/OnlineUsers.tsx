import React from 'react'
import { Box, Typography, Avatar, Badge, ButtonBase, Tooltip } from '@mui/material'
import { OnlineUser, Room } from '../../types/types'
import { initial } from '../../utils/format.ts'

interface OnlineUsersProps {
    users: OnlineUser[]
    rooms: Room[]
    currentRoom: string
    myId?: string
    onJoinRoom: (roomId: string) => void
}

function UserRow({ user, isMe, room, onClick }: { user: OnlineUser; isMe: boolean; room?: Room; onClick?: () => void }) {
    const content = (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 1, borderRadius: 2.5, width: '100%' }}>
            <Badge
                overlap="circular"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                variant="dot"
                sx={{ '& .MuiBadge-badge': { bgcolor: 'success.main', boxShadow: '0 0 0 2px #12152A', width: 10, height: 10, borderRadius: '50%' } }}
            >
                <Avatar sx={{ width: 34, height: 34, fontSize: 14, fontWeight: 700, bgcolor: user.color, color: '#fff' }}>
                    {initial(user.username)}
                </Avatar>
            </Badge>
            <Box sx={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
                <Typography fontSize={14} fontWeight={600} noWrap>
                    {user.username}
                    {isMe && <Typography component="span" fontSize={12} color="text.secondary"> (você)</Typography>}
                </Typography>
                {room && (
                    <Typography variant="caption" color="text.secondary" noWrap component="div">
                        {room.emoji} em {room.name}
                    </Typography>
                )}
            </Box>
        </Box>
    )

    if (!onClick) return content
    return (
        <Tooltip title={`Ir para ${room?.name}`} placement="left">
            <ButtonBase onClick={onClick} sx={{ width: '100%', borderRadius: 2.5, '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' } }}>
                {content}
            </ButtonBase>
        </Tooltip>
    )
}

export default function OnlineUsers({ users, rooms, currentRoom, myId, onJoinRoom }: OnlineUsersProps) {
    const sortMeFirst = (a: OnlineUser, b: OnlineUser) => (a.id === myId ? -1 : b.id === myId ? 1 : a.username.localeCompare(b.username))
    const here = users.filter((u) => u.room === currentRoom).sort(sortMeFirst)
    const elsewhere = users.filter((u) => u.room && u.room !== currentRoom).sort(sortMeFirst)
    const roomById = (id: string | null) => rooms.find((r) => r.id === id)

    const sectionTitle = (label: string, count: number) => (
        <Typography
            variant="caption"
            sx={{ display: 'block', px: 1, pt: 2, pb: 0.5, color: 'text.secondary', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}
        >
            {label} — {count}
        </Typography>
    )

    return (
        <>
            <Box sx={{ px: 2.5, pt: 2.5, pb: 0.5 }}>
                <Typography fontWeight={800} fontSize={18}>Pessoas</Typography>
                <Typography variant="caption" color="text.secondary">
                    {users.length} {users.length === 1 ? 'pessoa conectada' : 'pessoas conectadas'}
                </Typography>
            </Box>
            <Box sx={{ flex: 1, overflowY: 'auto', px: 1.25, pb: 2 }}>
                {sectionTitle('Nesta sala', here.length)}
                {here.map((u) => (
                    <UserRow key={u.id} user={u} isMe={u.id === myId} />
                ))}

                {elsewhere.length > 0 && sectionTitle('Em outras salas', elsewhere.length)}
                {elsewhere.map((u) => (
                    <UserRow
                        key={u.id}
                        user={u}
                        isMe={u.id === myId}
                        room={roomById(u.room)}
                        onClick={() => u.room && onJoinRoom(u.room)}
                    />
                ))}

                {users.length <= 1 && (
                    <Box sx={{ mt: 3, mx: 1, p: 2, borderRadius: 3, border: '1px dashed rgba(255,255,255,0.12)', textAlign: 'center' }}>
                        <Typography fontSize={28}>👀</Typography>
                        <Typography variant="body2" color="text.secondary">
                            Só você por aqui. Abra outra aba ou chame um amigo para testar!
                        </Typography>
                    </Box>
                )}
            </Box>
        </>
    )
}
