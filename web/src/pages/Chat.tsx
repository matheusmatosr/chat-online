import React, { useRef, useEffect, useLayoutEffect, useState } from 'react'
import { Box, Typography, IconButton, Tooltip, AvatarGroup, Avatar, Menu, MenuItem, ListItemIcon, Fab, Zoom } from '@mui/material'
import MoreVertIcon from '@mui/icons-material/MoreVertRounded'
import DeleteSweepIcon from '@mui/icons-material/DeleteSweepRounded'
import PeopleIcon from '@mui/icons-material/PeopleAltRounded'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDownRounded'
import { ChatItem, Message, OnlineUser, Room, TypingUser } from '../types/types'
import MessageItem from '../components/chat/MessageItem.tsx'
import MessageInput from '../components/chat/MessageInput.tsx'
import TypingIndicator from '../components/chat/TypingIndicator.tsx'
import { formatDay, initial, sameDay } from '../utils/format.ts'
import { gradient } from '../theme'

interface ChatProps {
    room: Room
    items: ChatItem[]
    myId?: string
    members: OnlineUser[]
    typing: TypingUser[]
    onSend: (text: string) => void
    onEdit: (id: string, text: string) => void
    onDelete: (id: string) => void
    onReact: (id: string, emoji: string) => void
    onTyping: (isTyping: boolean) => void
    onClear: () => void
    onToggleUsers: () => void
}

const GROUP_WINDOW_MS = 5 * 60 * 1000

function DaySeparator({ timestamp }: { timestamp: string }) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, my: 3 }}>
            <Box sx={{ flex: 1, height: '1px', bgcolor: 'rgba(255,255,255,0.08)' }} />
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, textTransform: 'capitalize' }}>
                {formatDay(timestamp)}
            </Typography>
            <Box sx={{ flex: 1, height: '1px', bgcolor: 'rgba(255,255,255,0.08)' }} />
        </Box>
    )
}

export default function Chat({
    room, items, myId, members, typing, onSend, onEdit, onDelete, onReact, onTyping, onClear, onToggleUsers,
}: ChatProps) {
    const scrollRef = useRef<HTMLDivElement>(null)
    const nearBottomRef = useRef(true)
    const [showJump, setShowJump] = useState(false)
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)

    const scrollToBottom = (smooth = true) => {
        const el = scrollRef.current
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' })
        setShowJump(false)
    }

    // Ao abrir a sala, vai direto para o fim
    useLayoutEffect(() => scrollToBottom(false), [])

    // Nova mensagem: rola se o usuário já está no fim ou se foi ele quem enviou
    const last = items[items.length - 1]
    useEffect(() => {
        if (!last) return
        const mine = last.type !== 'system' && last.authorId === myId
        if (nearBottomRef.current || mine) scrollToBottom()
        else setShowJump(true)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [last?.id])

    useEffect(() => {
        if (nearBottomRef.current && typing.length) scrollToBottom()
    }, [typing.length])

    const handleScroll = () => {
        const el = scrollRef.current
        if (!el) return
        nearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120
        if (nearBottomRef.current) setShowJump(false)
    }

    return (
        <>
            {/* Cabeçalho da sala */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <Box sx={{ width: 44, height: 44, borderRadius: '14px', display: 'grid', placeItems: 'center', fontSize: 22, background: gradient, flexShrink: 0 }}>
                    {room.emoji}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography fontWeight={800} fontSize={16} lineHeight={1.25} noWrap>
                        {room.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap component="div">
                        {members.length} {members.length === 1 ? 'pessoa' : 'pessoas'} na sala · {room.description}
                    </Typography>
                </Box>

                <Tooltip title="Ver pessoas">
                    <AvatarGroup
                        max={4}
                        onClick={onToggleUsers}
                        sx={{
                            cursor: 'pointer',
                            display: { xs: 'none', sm: 'flex' },
                            '& .MuiAvatar-root': { width: 30, height: 30, fontSize: 13, fontWeight: 700, borderColor: '#12152A' },
                        }}
                    >
                        {members.map((m) => (
                            <Avatar key={m.id} sx={{ bgcolor: m.color, color: '#fff' }}>
                                {initial(m.username)}
                            </Avatar>
                        ))}
                    </AvatarGroup>
                </Tooltip>

                <IconButton onClick={(e) => setMenuAnchor(e.currentTarget)} size="small" aria-label="Opções da sala">
                    <MoreVertIcon />
                </IconButton>
                <Menu
                    anchorEl={menuAnchor}
                    open={!!menuAnchor}
                    onClose={() => setMenuAnchor(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    slotProps={{ paper: { sx: { bgcolor: '#161A33', border: '1px solid rgba(255,255,255,0.08)' } } }}
                >
                    <MenuItem onClick={() => { setMenuAnchor(null); onToggleUsers() }}>
                        <ListItemIcon><PeopleIcon fontSize="small" /></ListItemIcon>
                        Pessoas online
                    </MenuItem>
                    <MenuItem onClick={() => { setMenuAnchor(null); onClear() }} sx={{ color: 'error.main' }}>
                        <ListItemIcon><DeleteSweepIcon fontSize="small" sx={{ color: 'error.main' }} /></ListItemIcon>
                        Limpar conversa (só para mim)
                    </MenuItem>
                </Menu>
            </Box>

            {/* Mensagens */}
            <Box sx={{ position: 'relative', flex: 1, minHeight: 0 }}>
                <Box ref={scrollRef} onScroll={handleScroll} sx={{ height: '100%', overflowY: 'auto', px: { xs: 1.5, sm: 3 }, pb: 2 }}>
                    {/* Boas-vindas da sala */}
                    <Box sx={{ textAlign: 'center', pt: 5, pb: 2, animation: 'fadeUp .4s ease' }}>
                        <Box
                            sx={{
                                width: 76, height: 76, mx: 'auto', mb: 2, borderRadius: '24px', display: 'grid', placeItems: 'center',
                                fontSize: 38, bgcolor: 'rgba(124,92,255,0.15)', border: '1px solid rgba(124,92,255,0.3)',
                                animation: 'float 4s ease-in-out infinite',
                            }}
                        >
                            {room.emoji}
                        </Box>
                        <Typography variant="h6" fontWeight={800}>Bem-vindo(a) à sala {room.name}!</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {room.description}. {items.some((i) => i.type !== 'system') ? 'Role para ver a conversa.' : 'Seja o primeiro a mandar uma mensagem 👋'}
                        </Typography>
                    </Box>

                    {items.map((item, idx) => {
                        const prev = items[idx - 1]
                        const newDay = !prev || !sameDay(prev.timestamp, item.timestamp)

                        if (item.type === 'system') {
                            return (
                                <React.Fragment key={item.id}>
                                    {newDay && <DaySeparator timestamp={item.timestamp} />}
                                    <Box sx={{ display: 'flex', justifyContent: 'center', my: 1.25, animation: 'fadeUp .25s ease' }}>
                                        <Typography
                                            variant="caption"
                                            sx={{ px: 1.5, py: 0.5, borderRadius: 999, bgcolor: 'rgba(255,255,255,0.05)', color: 'text.secondary' }}
                                        >
                                            {item.text}
                                        </Typography>
                                    </Box>
                                </React.Fragment>
                            )
                        }

                        const msg = item as Message
                        const grouped =
                            !newDay &&
                            prev?.type !== 'system' &&
                            (prev as Message)?.authorId === msg.authorId &&
                            new Date(msg.timestamp).getTime() - new Date(prev.timestamp).getTime() < GROUP_WINDOW_MS

                        return (
                            <React.Fragment key={msg.id}>
                                {newDay && <DaySeparator timestamp={msg.timestamp} />}
                                <MessageItem
                                    message={msg}
                                    isAuthor={msg.authorId === myId}
                                    myId={myId}
                                    showAuthor={!grouped}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                    onReact={onReact}
                                />
                            </React.Fragment>
                        )
                    })}

                    <TypingIndicator typing={typing} />
                </Box>

                <Zoom in={showJump}>
                    <Fab
                        size="small"
                        onClick={() => scrollToBottom()}
                        sx={{ position: 'absolute', right: 20, bottom: 16, background: gradient, color: '#fff' }}
                        aria-label="Ir para o fim"
                    >
                        <KeyboardArrowDownIcon />
                    </Fab>
                </Zoom>
            </Box>

            <MessageInput roomName={room.name} onSend={onSend} onTyping={onTyping} />
        </>
    )
}
