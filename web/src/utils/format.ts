export const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🔥']

export const AVATAR_COLORS = ['#7C5CFF', '#22D3EE', '#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#F97316', '#EF4444']

export function initial(name?: string) {
    return (name?.trim()?.[0] ?? '?').toUpperCase()
}

export function formatTime(timestamp?: string) {
    if (!timestamp) return ''
    return new Date(timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

export function formatDay(timestamp: string) {
    const date = new Date(timestamp)
    const today = new Date()
    const yesterday = new Date()
    yesterday.setDate(today.getDate() - 1)

    if (date.toDateString() === today.toDateString()) return 'Hoje'
    if (date.toDateString() === yesterday.toDateString()) return 'Ontem'
    return date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
}

export function formatRelative(timestamp?: string) {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const today = new Date()
    if (date.toDateString() === today.toDateString()) return formatTime(timestamp)
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

export function sameDay(a: string, b: string) {
    return new Date(a).toDateString() === new Date(b).toDateString()
}

let audioCtx: AudioContext | null = null

/** Toca um "ding" curto usando Web Audio (sem arquivos de som). */
export function playPing() {
    try {
        const Ctx = window.AudioContext || (window as any).webkitAudioContext
        if (!Ctx) return
        audioCtx = audioCtx ?? new Ctx()
        const ctx = audioCtx
        const now = ctx.currentTime
        ;[880, 1320].forEach((freq, i) => {
            const start = now + i * 0.09
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.type = 'sine'
            osc.frequency.value = freq
            gain.gain.setValueAtTime(0.0001, start)
            gain.gain.exponentialRampToValueAtTime(0.12, start + 0.01)
            gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.25)
            osc.connect(gain).connect(ctx.destination)
            osc.start(start)
            osc.stop(start + 0.3)
        })
    } catch {
        // navegador sem suporte a áudio: ignora
    }
}
