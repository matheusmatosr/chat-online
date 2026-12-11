import React, { useState } from 'react'
import { Box, Typography, IconButton, InputBase, Avatar, Tooltip, ButtonBase } from '@mui/material'
import { Message } from '../../types/types'
import EditIcon from '@mui/icons-material/EditRounded'
import DeleteIcon from '@mui/icons-material/DeleteRounded'
import CheckIcon from '@mui/icons-material/CheckRounded'
import CloseIcon from '@mui/icons-material/CloseRounded'
import { gradient } from '../../theme'
import { REACTIONS, formatTime, initial } from '../../utils/format.ts'

interface MessageItemProps {
    message: Message
    isAuthor: boolean
    myId?: string
    showAuthor?: boolean
    onEdit: (id: string, text: string) => void
    onDelete: (id: string) => void
    onReact: (id: string, emoji: string) => void
}

const URL_REGEX = /(https?:\/\/[^\s]+)/g

/** Transforma URLs do texto em links clicáveis. */
function renderText(text: string, isAuthor: boolean) {
    return text.split(URL_REGEX).map((part, i) =>
        i % 2 === 1 ? (
            <Box
                key={i}
                component="a"
                href={part}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ color: isAuthor ? '#fff' : 'secondary.main', textDecoration: 'underline', wordBreak: 'break-all' }}
            >
                {part}
            </Box>
        ) : (
            part
        )
    )
}

export default function MessageItem({ message, isAuthor, myId, showAuthor = true, onEdit, onDelete, onReact }: MessageItemProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [editedText, setEditedText] = useState(message.text)
    const [touchActive, setTouchActive] = useState(false)

    const handleSave = () => {
        if (!editedText.trim()) return
        if (editedText !== message.text) onEdit(message.id, editedText)
        setIsEditing(false)
    }

    const handleCancel = () => {
        setEditedText(message.text)
        setIsEditing(false)
    }

    const color = message.authorColor ?? '#7C5CFF'
    const reactions = Object.entries(message.reactions ?? {})
    const onlyEmoji = /^\p{Extended_Pictographic}{1,3}$/u.test(message.text.replace(/\s|️/g, ''))

    const toolbar = !isEditing && (
        <Box
            className="msg-actions"
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.25,
                px: 0.5,
                py: 0.25,
                borderRadius: 999,
                bgcolor: '#1B1F3B',
                border: '1px solid rgba(255,255,255,0.08)',
                boxShadow: '0 8px 20px rgba(0,0,0,.35)',
                opacity: 0,
                pointerEvents: 'none',
                transform: 'translateY(4px)',
                transition: 'opacity .15s, transform .15s',
                flexShrink: 0,
                '@media (hover: none)': { display: 'none' },
            }}
        >
            {REACTIONS.map((emoji) => (
                <ButtonBase
                    key={emoji}
                    onClick={() => onReact(message.id, emoji)}
                    sx={{ fontSize: 17, width: 30, height: 30, borderRadius: '50%', transition: 'transform .12s', '&:hover': { transform: 'scale(1.3)' } }}
                >
                    {emoji}
                </ButtonBase>
            ))}
            {isAuthor && (
                <>
                    <Box sx={{ width: '1px', height: 18, bgcolor: 'rgba(255,255,255,0.1)', mx: 0.25 }} />
                    <Tooltip title="Editar">
                        <IconButton
                            size="small"
                            onClick={() => { setEditedText(message.text); setIsEditing(true) }}
                            sx={{ color: 'text.secondary', '&:hover': { color: 'secondary.main' } }}
                        >
                            <EditIcon sx={{ fontSize: 17 }} />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Excluir">
                        <IconButton size="small" onClick={() => onDelete(message.id)} sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}>
                            <DeleteIcon sx={{ fontSize: 17 }} />
                        </IconButton>
                    </Tooltip>
                </>
            )}
        </Box>
    )

    return (
        <Box
            className={touchActive ? 'touch-active' : undefined}
            onClick={() => window.matchMedia('(hover: none)').matches && !isEditing && setTouchActive((v) => !v)}
            sx={{
                display: 'flex',
                flexDirection: isAuthor ? 'row-reverse' : 'row',
                alignItems: 'flex-end',
                gap: 1,
                mt: showAuthor ? 2 : 0.5,
                animation: 'fadeUp .25s ease',
                '@media (hover: hover)': { '&:hover .msg-actions': { opacity: 1, pointerEvents: 'auto', transform: 'translateY(0)' } },
                '&.touch-active .msg-actions': { display: 'flex', opacity: 1, pointerEvents: 'auto', transform: 'translateY(0)' },
            }}
        >
            {!isAuthor && (
                <Box sx={{ width: 34, flexShrink: 0, alignSelf: reactions.length ? 'center' : 'flex-end' }}>
                    {showAuthor && (
                        <Avatar sx={{ width: 34, height: 34, fontSize: 14, fontWeight: 700, bgcolor: color, color: '#fff' }}>
                            {initial(message.author)}
                        </Avatar>
                    )}
                </Box>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: isAuthor ? 'flex-end' : 'flex-start', maxWidth: { xs: '85%', sm: '72%' }, minWidth: 0 }}>
                {showAuthor && !isAuthor && (
                    <Typography variant="caption" fontWeight={700} sx={{ color, mb: 0.5, ml: 1.5 }}>
                        {message.author}
                    </Typography>
                )}

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexDirection: isAuthor ? 'row-reverse' : 'row', flexWrap: { xs: 'wrap', sm: 'nowrap' }, maxWidth: '100%' }}>
                    <Box
                        sx={{
                            px: onlyEmoji && !isEditing ? 1 : 1.75,
                            py: 1,
                            borderRadius: '18px',
                            ...(onlyEmoji && !isEditing
                                ? { bgcolor: 'transparent' }
                                : isAuthor
                                    ? { background: gradient, color: '#fff', borderBottomRightRadius: showAuthor ? 6 : 18, boxShadow: '0 6px 18px rgba(124,92,255,.25)' }
                                    : { bgcolor: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.06)', borderBottomLeftRadius: showAuthor ? 6 : 18 }),
                            minWidth: isEditing ? { xs: 220, sm: 300 } : 0,
                            maxWidth: '100%',
                        }}
                    >
                        {isEditing ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <InputBase
                                    value={editedText}
                                    onChange={(e) => setEditedText(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleSave()
                                        if (e.key === 'Escape') handleCancel()
                                    }}
                                    autoFocus
                                    fullWidth
                                    sx={{ color: '#fff', bgcolor: 'rgba(0,0,0,0.25)', borderRadius: 2, px: 1.25, py: 0.25 }}
                                />
                                <Tooltip title="Salvar (Enter)">
                                    <IconButton onClick={handleSave} size="small" sx={{ color: '#fff' }}>
                                        <CheckIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Cancelar (Esc)">
                                    <IconButton onClick={handleCancel} size="small" sx={{ color: '#fff' }}>
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        ) : (
                            <Typography sx={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap', fontSize: onlyEmoji ? 40 : 15, lineHeight: onlyEmoji ? 1.15 : 1.45, textAlign: 'left' }}>
                                {renderText(message.text, isAuthor)}
                            </Typography>
                        )}

                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.75, mt: 0.25, opacity: 0.7 }}>
                            {!isEditing && message.edited && (
                                <Typography variant="caption" sx={{ fontStyle: 'italic', fontSize: 10.5 }}>editada</Typography>
                            )}
                            <Tooltip title={new Date(message.timestamp).toLocaleString('pt-BR')}>
                                <Typography variant="caption" sx={{ fontSize: 10.5 }}>{formatTime(message.timestamp)}</Typography>
                            </Tooltip>
                        </Box>
                    </Box>

                    {toolbar}
                </Box>

                {reactions.length > 0 && (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5, justifyContent: isAuthor ? 'flex-end' : 'flex-start' }}>
                        {reactions.map(([emoji, reactors]) => {
                            const mine = reactors.some((r) => r.id === myId)
                            return (
                                <Tooltip key={emoji} title={reactors.map((r) => r.username).join(', ')}>
                                    <ButtonBase
                                        onClick={() => onReact(message.id, emoji)}
                                        sx={{
                                            gap: 0.5,
                                            px: 1,
                                            py: 0.25,
                                            borderRadius: 999,
                                            fontSize: 13,
                                            fontWeight: 600,
                                            animation: 'pop .25s ease',
                                            bgcolor: mine ? 'rgba(124,92,255,0.22)' : 'rgba(255,255,255,0.06)',
                                            border: '1px solid',
                                            borderColor: mine ? 'rgba(124,92,255,0.6)' : 'rgba(255,255,255,0.08)',
                                            '&:hover': { borderColor: 'primary.main' },
                                        }}
                                    >
                                        <span>{emoji}</span>
                                        <span>{reactors.length}</span>
                                    </ButtonBase>
                                </Tooltip>
                            )
                        })}
                    </Box>
                )}
            </Box>
        </Box>
    )
}
