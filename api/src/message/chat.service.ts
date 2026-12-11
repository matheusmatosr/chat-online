import { Injectable } from '@nestjs/common';
import {
  CustomSocket,
  Message,
  OnlineUser,
  Room,
  SystemMessage,
} from './types/types';

const MAX_MESSAGES_PER_ROOM = 300;
const MAX_TEXT_LENGTH = 2000;
export const ALLOWED_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🔥'];

@Injectable()
export class ChatService {
  readonly rooms: Room[] = [
    {
      id: 'geral',
      name: 'Geral',
      emoji: '💬',
      description: 'Conversa livre para todo mundo',
    },
    {
      id: 'tecnologia',
      name: 'Tecnologia',
      emoji: '💻',
      description: 'Código, gadgets e novidades tech',
    },
    {
      id: 'games',
      name: 'Games',
      emoji: '🎮',
      description: 'Jogos, lançamentos e partidas',
    },
    {
      id: 'musica',
      name: 'Música',
      emoji: '🎧',
      description: 'Indicações, artistas e playlists',
    },
    {
      id: 'aleatorio',
      name: 'Aleatório',
      emoji: '🎲',
      description: 'Memes e assuntos aleatórios',
    },
  ];

  private messages: Message[] = [];
  private users = new Map<string, OnlineUser>();

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
  }

  isValidRoom(roomId: string): boolean {
    return this.rooms.some((room) => room.id === roomId);
  }

  getRoomsWithMessages() {
    return this.rooms.map((room) => ({
      ...room,
      messages: this.messages.filter((msg) => msg.roomId === room.id),
    }));
  }

  // ---------- Usuários online ----------

  upsertUser(user: OnlineUser) {
    this.users.set(user.id, user);
  }

  setUserRoom(id: string, room: string) {
    const user = this.users.get(id);
    if (user) user.room = room;
  }

  removeUser(id: string): OnlineUser | undefined {
    const user = this.users.get(id);
    this.users.delete(id);
    return user;
  }

  getUsers(): OnlineUser[] {
    return [...this.users.values()];
  }

  // ---------- Mensagens ----------

  createSystemMessage(roomId: string, text: string): SystemMessage {
    return {
      id: this.generateId(),
      type: 'system',
      roomId,
      text,
      timestamp: new Date().toISOString(),
    };
  }

  createMessage(text: string, socket: CustomSocket): Message | null {
    const clean =
      typeof text === 'string' ? text.trim().slice(0, MAX_TEXT_LENGTH) : '';
    const roomId = socket.data.room;
    if (!clean || !roomId || !socket.data.username) return null;

    const message: Message = {
      id: this.generateId(),
      roomId,
      text: clean,
      author: socket.data.username,
      authorId: socket.id,
      authorColor: socket.data.color,
      timestamp: new Date().toISOString(),
      reactions: {},
    };
    this.messages.push(message);

    const roomMessages = this.messages.filter((msg) => msg.roomId === roomId);
    if (roomMessages.length > MAX_MESSAGES_PER_ROOM) {
      const oldest = roomMessages[0];
      this.messages = this.messages.filter((msg) => msg !== oldest);
    }
    return message;
  }

  editMessage(id: string, text: string, authorId: string): Message | null {
    const clean =
      typeof text === 'string' ? text.trim().slice(0, MAX_TEXT_LENGTH) : '';
    if (!clean) return null;
    const message = this.messages.find(
      (msg) => msg.id === id && msg.authorId === authorId,
    );
    if (!message) return null;
    message.text = clean;
    message.edited = true;
    return message;
  }

  deleteMessage(id: string, authorId: string): boolean {
    const index = this.messages.findIndex(
      (msg) => msg.id === id && msg.authorId === authorId,
    );
    if (index !== -1) {
      this.messages.splice(index, 1);
      return true;
    }
    return false;
  }

  toggleReaction(
    id: string,
    emoji: string,
    socket: CustomSocket,
  ): Message | null {
    if (!ALLOWED_REACTIONS.includes(emoji) || !socket.data.username)
      return null;
    const message = this.messages.find((msg) => msg.id === id);
    if (!message) return null;

    const reactors = message.reactions[emoji] ?? [];
    const already = reactors.some((r) => r.id === socket.id);
    const next = already
      ? reactors.filter((r) => r.id !== socket.id)
      : [...reactors, { id: socket.id, username: socket.data.username }];

    if (next.length) message.reactions[emoji] = next;
    else delete message.reactions[emoji];
    return message;
  }
}
