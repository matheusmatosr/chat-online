import { Socket } from 'socket.io';

export interface CustomSocketData {
  username: string;
  color: string;
  room?: string;
}

export interface Room {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

export interface Reactor {
  id: string;
  username: string;
}

export interface Message {
  id: string;
  roomId: string;
  text: string;
  author: string;
  authorId: string;
  authorColor: string;
  edited?: boolean;
  timestamp: string;
  reactions: Record<string, Reactor[]>;
}

export interface OnlineUser {
  id: string;
  username: string;
  color: string;
  room: string | null;
}

export interface SystemMessage {
  id: string;
  type: 'system';
  roomId: string;
  text: string;
  timestamp: string;
}

export interface TypingPayload {
  roomId: string;
  userId: string;
  username: string;
  isTyping: boolean;
}

export interface ServerToClientEvents {
  init: (data: { rooms: (Room & { messages: Message[] })[] }) => void;
  users: (users: OnlineUser[]) => void;
  receive_message: (message: Message) => void;
  update_message: (message: Message) => void;
  delete_message: (id: string) => void;
  system: (message: SystemMessage) => void;
  typing: (data: TypingPayload) => void;
}

export interface ClientToServerEvents {
  set_username: (data: string | { username: string; color?: string }) => void;
  join_room: (roomId: string) => void;
  message: (text: string) => void;
  edit_message: (data: { id: string; text: string }) => void;
  delete_message: (id: string) => void;
  react_message: (data: { id: string; emoji: string }) => void;
  typing: (isTyping: boolean) => void;
}

export type CustomSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  any,
  CustomSocketData
>;
