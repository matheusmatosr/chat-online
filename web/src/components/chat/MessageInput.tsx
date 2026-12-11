import React, { useEffect, useRef, useState } from 'react'
import { Box, IconButton, InputBase, Popover, Tooltip } from '@mui/material'
import SendIcon from '@mui/icons-material/SendRounded'
import EmojiIcon from '@mui/icons-material/EmojiEmotionsRounded'
import { gradient } from '../../theme'

const EMOJIS = [
    '😀', '😂', '🤣', '😊', '😍', '🥰', '😎', '🤔', '😅', '😭', '😡', '🥳',
    '👍', '👎', '👏', '🙌', '🙏', '💪', '👀', '🤝', '✌️', '🤙', '👋', '🫡',
    '❤️', '🔥', '✨', '🎉', '💯', '⭐', '🚀', '💡', '🎮', '🎧', '💻', '☕',
]

interface MessageInputProps {
    roomName: string
    onSend: (text: string) => void
    onTyping: (isTyping: boolean) => void
}

export default function MessageInput({ roomName, onSend, onTyping }: MessageInputProps) {
    const inputRef = useRef<HTMLTextAreaElement>(null)
    const [text, setText] = useState('')
    const [emojiAnchor, setEmojiAnchor] = useState<HTMLElement | null>(null)
    const typingRef = useRef(false)
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

    const stopTyping = () => {
        clearTimeout(timeoutRef.current)
        if (typingRef.current) {
            typingRef.current = false
            onTyping(false)
        }
    }

    // Ao sair da sala, avisa que parou de digitar
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => stopTyping, [])

    const handleChange = (value: string) => {
        setText(value)
        if (!value.trim()) return stopTyping()
        if (!typingRef.current) {
            typingRef.current = true
            onTyping(true)
        }
        clearTimeout(timeoutRef.current)
        timeoutRef.current = setTimeout(stopTyping, 2500)
    }

    const handleSend = () => {
        if (!text.trim()) return
        onSend(text)
        setText('')
        stopTyping()
        inputRef.current?.focus()
    }

    const insertEmoji = (emoji: string) => {
        const el = inputRef.current
        const start = el?.selectionStart ?? text.length
        const end = el?.selectionEnd ?? text.length
        handleChange(text.slice(0, start) + emoji + text.slice(end))
        requestAnimationFrame(() => {
            el?.focus()
            el?.setSelectionRange(start + emoji.length, start + emoji.length)
        })
    }

    const canSend = !!text.trim()

    return (
        <Box sx={{ p: { xs: 1.5, sm: 2 }, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: 0.5,
                    pl: 0.75,
                    pr: 0.75,
                    py: 0.75,
                    borderRadius: '26px',
                    bgcolor: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    transition: 'border-color .2s, box-shadow .2s',
                    '&:focus-within': { borderColor: 'primary.main', boxShadow: '0 0 0 4px rgba(124,92,255,.15)' },
                }}
            >
                <Tooltip title="Emojis">
                    <IconButton onClick={(e) => setEmojiAnchor(e.currentTarget)} sx={{ color: emojiAnchor ? 'secondary.main' : 'text.secondary' }}>
                        <EmojiIcon />
                    </IconButton>
                </Tooltip>

                <InputBase
                    inputRef={inputRef}
                    value={text}
                    onChange={(e) => handleChange(e.target.value)}
                    placeholder={`Mensagem em ${roomName}...`}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault()
                            handleSend()
                        }
                    }}
                    multiline
                    maxRows={5}
                    fullWidth
                    autoFocus
                    sx={{ py: 1, fontSize: 15 }}
                />

                <IconButton
                    onClick={handleSend}
                    disabled={!canSend}
                    aria-label="Enviar"
                    sx={{
                        background: canSend ? gradient : 'rgba(255,255,255,0.08)',
                        color: '#fff',
                        width: 42,
                        height: 42,
                        flexShrink: 0,
                        transition: 'transform .15s, filter .15s, background .2s',
                        '&:hover': { filter: 'brightness(1.15)', transform: 'scale(1.06)' },
                        '&.Mui-disabled': { color: 'rgba(255,255,255,0.35)' },
                    }}
                >
                    <SendIcon fontSize="small" />
                </IconButton>
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'block' }, mt: 0.75, ml: 2, fontSize: 11, color: 'text.secondary', opacity: 0.7 }}>
                <b>Enter</b> para enviar · <b>Shift + Enter</b> para nova linha
            </Box>

            <Popover
                open={!!emojiAnchor}
                anchorEl={emojiAnchor}
                onClose={() => setEmojiAnchor(null)}
                anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
                transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                slotProps={{ paper: { sx: { mb: 1, p: 1, bgcolor: '#161A33', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 3 } } }}
            >
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 0.25 }}>
                    {EMOJIS.map((emoji) => (
                        <IconButton
                            key={emoji}
                            onClick={() => insertEmoji(emoji)}
                            sx={{ fontSize: 22, width: 40, height: 40, transition: 'transform .1s', '&:hover': { transform: 'scale(1.25)' } }}
                        >
                            {emoji}
                        </IconButton>
                    ))}
                </Box>
            </Popover>
        </Box>
    )
}
