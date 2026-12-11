export interface Profile {
    username: string
    color: string
}

export interface Room {
    id: string
    name: string
    emoji: string
    description: string
}

export interface Reactor {
    id: string
    username: string
}

export interface Message {
    id: string
    roomId: string
    author: string
    text: string
    authorId: string
    authorColor?: string
    edited?: boolean
    timestamp: string
    reactions?: Record<string, Reactor[]>
    type?: undefined
}

export interface SystemMessage {
    id: string
    type: 'system'
    roomId: string
    text: string
    timestamp: string
}

export type ChatItem = Message | SystemMessage

export interface OnlineUser {
    id: string
    username: string
    color: string
    room: string | null
}

export interface TypingUser {
    userId: string
    username: string
}
