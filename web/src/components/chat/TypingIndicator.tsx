import React from 'react'
import { Box, Typography } from '@mui/material'
import { TypingUser } from '../../types/types'

function label(typing: TypingUser[]) {
    if (typing.length === 1) return `${typing[0].username} está digitando`
    if (typing.length === 2) return `${typing[0].username} e ${typing[1].username} estão digitando`
    return 'Várias pessoas estão digitando'
}

export default function TypingIndicator({ typing }: { typing: TypingUser[] }) {
    if (!typing.length) return null

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2, ml: 0.5, animation: 'fadeUp .2s ease' }}>
            <Box
                sx={{
                    display: 'flex', gap: 0.5, px: 1.5, py: 1.25, borderRadius: '18px', borderBottomLeftRadius: 6,
                    bgcolor: 'rgba(255,255,255,0.07)',
                }}
            >
                {[0, 1, 2].map((i) => (
                    <Box
                        key={i}
                        sx={{
                            width: 7, height: 7, borderRadius: '50%', bgcolor: 'text.secondary',
                            animation: 'typingDot 1.2s infinite ease-in-out', animationDelay: `${i * 0.15}s`,
                        }}
                    />
                ))}
            </Box>
            <Typography variant="caption" color="text.secondary" fontStyle="italic">
                {label(typing)}...
            </Typography>
        </Box>
    )
}
