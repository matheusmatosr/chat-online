import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import io from 'socket.io-client'
import { ChatItem, Message, OnlineUser, Profile, Room, SystemMessage, TypingUser } from '../types/types'
import { playPing } from '../utils/format.ts'

const SERVER_URL = 'http://localhost:3001'

function readJSON<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(key)
        return raw ? JSON.parse(raw) : fallback
    } catch {
        return fallback
    }
}

export function useChat(profile: Profile | null) {
    const [socket, setSocket] = useState<any>(null)
    const [connected, setConnected] = useState(false)
    const [rooms, setRooms] = useState<Room[]>([])
    const [itemsByRoom, setItemsByRoom] = useState<Record<string, ChatItem[]>>({})
    const [users, setUsers] = useState<OnlineUser[]>([])
    const [typingByRoom, setTypingByRoom] = useState<Record<string, TypingUser[]>>({})
    const [unread, setUnread] = useState<Record<string, number>>({})
    const [currentRoom, setCurrentRoom] = useState<string>(() => localStorage.getItem('room') || 'geral')
    const [soundOn, setSoundOn] = useState(() => localStorage.getItem('sound') !== 'off')
    const [clearedAt, setClearedAt] = useState<Record<string, string>>(() => readJSON('clearedAt', {}))

    const currentRoomRef = useRef(currentRoom)
    const soundRef = useRef(soundOn)
    currentRoomRef.current = currentRoom
    soundRef.current = soundOn

    // ---------- Conexão e eventos do socket ----------
    useEffect(() => {
        if (!profile) return

        const s = io(SERVER_URL)
        setSocket(s)
        setUnread({})
        setTypingByRoom({})

        const append = (roomId: string, item: ChatItem) =>
            setItemsByRoom((prev) => ({ ...prev, [roomId]: [...(prev[roomId] ?? []), item] }))

        const removeTyping = (roomId: string, userId: string) =>
            setTypingByRoom((prev) => ({
                ...prev,
                [roomId]: (prev[roomId] ?? []).filter((t) => t.userId !== userId),
            }))

        s.on('connect', () => {
            setConnected(true)
            s.emit('set_username', profile)
            s.emit('join_room', currentRoomRef.current)
        })

        s.on('disconnect', () => setConnected(false))

        s.on('init', ({ rooms: incoming }: { rooms: (Room & { messages: Message[] })[] }) => {
            setRooms(incoming.map(({ messages, ...room }) => room))
            setItemsByRoom(Object.fromEntries(incoming.map((room) => [room.id, room.messages])))
            if (!incoming.some((room) => room.id === currentRoomRef.current) && incoming[0]) {
                setCurrentRoom(incoming[0].id)
                s.emit('join_room', incoming[0].id)
            }
        })

        s.on('users', (list: OnlineUser[]) => setUsers(list))

        s.on('receive_message', (msg: Message) => {
            append(msg.roomId, msg)
            removeTyping(msg.roomId, msg.authorId)

            if (msg.authorId === s.id) return
            const otherRoom = msg.roomId !== currentRoomRef.current
            if (otherRoom) setUnread((prev) => ({ ...prev, [msg.roomId]: (prev[msg.roomId] ?? 0) + 1 }))
            if (soundRef.current && (otherRoom || document.hidden)) playPing()
        })

        s.on('update_message', (msg: Message) =>
            setItemsByRoom((prev) => ({
                ...prev,
                [msg.roomId]: (prev[msg.roomId] ?? []).map((item) => (item.id === msg.id ? { ...item, ...msg } : item)),
            }))
        )

        s.on('delete_message', (id: string) =>
            setItemsByRoom((prev) =>
                Object.fromEntries(Object.entries(prev).map(([roomId, list]) => [roomId, list.filter((item) => item.id !== id)]))
            )
        )

        s.on('system', (msg: SystemMessage) => append(msg.roomId, msg))

        s.on('typing', ({ roomId, userId, username, isTyping }: TypingUser & { roomId: string; isTyping: boolean }) => {
            setTypingByRoom((prev) => {
                const list = (prev[roomId] ?? []).filter((t) => t.userId !== userId)
                return { ...prev, [roomId]: isTyping ? [...list, { userId, username }] : list }
            })
        })

        return () => {
            s.removeAllListeners()
            s.disconnect()
            setSocket(null)
            setConnected(false)
        }
    }, [profile])

    // Título da aba com o total de não lidas
    const totalUnread = useMemo(() => Object.values(unread).reduce((a, b) => a + b, 0), [unread])
    useEffect(() => {
        document.title = totalUnread ? `(${totalUnread}) Chat Online` : 'Chat Online'
    }, [totalUnread])

    // ---------- Ações ----------
    const joinRoom = useCallback(
        (roomId: string) => {
            setCurrentRoom(roomId)
            localStorage.setItem('room', roomId)
            setUnread((prev) => ({ ...prev, [roomId]: 0 }))
            socket?.emit('join_room', roomId)
        },
        [socket]
    )

    const sendMessage = useCallback((text: string) => socket?.emit('message', text), [socket])
    const editMessage = useCallback((id: string, text: string) => socket?.emit('edit_message', { id, text }), [socket])
    const deleteMessage = useCallback((id: string) => socket?.emit('delete_message', id), [socket])
    const reactMessage = useCallback((id: string, emoji: string) => socket?.emit('react_message', { id, emoji }), [socket])
    const setTyping = useCallback((isTyping: boolean) => socket?.emit('typing', isTyping), [socket])

    const toggleSound = useCallback(() => {
        setSoundOn((prev) => {
            localStorage.setItem('sound', prev ? 'off' : 'on')
            return !prev
        })
    }, [])

    /** Limpa a conversa apenas para este usuário (as mensagens continuam para os demais). */
    const clearRoom = useCallback((roomId: string) => {
        setClearedAt((prev) => {
            const next = { ...prev, [roomId]: new Date().toISOString() }
            localStorage.setItem('clearedAt', JSON.stringify(next))
            return next
        })
    }, [])

    const visibleItems = useCallback(
        (roomId: string) => {
            const cutoff = clearedAt[roomId]
            const list = itemsByRoom[roomId] ?? []
            return cutoff ? list.filter((item) => item.timestamp > cutoff) : list
        },
        [itemsByRoom, clearedAt]
    )

    return {
        myId: socket?.id as string | undefined,
        connected,
        rooms,
        users,
        unread,
        currentRoom,
        typingByRoom,
        soundOn,
        visibleItems,
        joinRoom,
        sendMessage,
        editMessage,
        deleteMessage,
        reactMessage,
        setTyping,
        toggleSound,
        clearRoom,
    }
}
