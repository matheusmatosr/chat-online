import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { ChatService } from './chat.service';
import { Injectable } from '@nestjs/common';
import { CustomSocket } from './types/types';

const DEFAULT_COLOR = '#7C5CFF';

@WebSocketGateway({ cors: { origin: 'http://localhost:3000' } })
@Injectable()
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server!: Server;

  constructor(private readonly chatService: ChatService) {}

  handleConnection(socket: CustomSocket) {
    console.log('Usuário conectado!', socket.id);
  }

  handleDisconnect(socket: CustomSocket) {
    console.log('Usuário desconectado!', socket.id);
    const user = this.chatService.removeUser(socket.id);
    if (user?.room) {
      this.emitSystem(user.room, `${user.username} saiu do chat`);
      this.emitTyping(socket, user.room, false);
    }
    this.broadcastUsers();
  }

  private broadcastUsers() {
    this.server.emit('users', this.chatService.getUsers());
  }

  private emitSystem(roomId: string, text: string) {
    this.server
      .to(roomId)
      .emit('system', this.chatService.createSystemMessage(roomId, text));
  }

  private emitTyping(socket: CustomSocket, roomId: string, isTyping: boolean) {
    socket.to(roomId).emit('typing', {
      roomId,
      userId: socket.id,
      username: socket.data.username,
      isTyping,
    });
  }

  @SubscribeMessage('set_username')
  handleSetUsername(
    @MessageBody() data: string | { username: string; color?: string },
    @ConnectedSocket() socket: CustomSocket,
  ) {
    const raw = typeof data === 'string' ? data : data?.username;
    const username = typeof raw === 'string' ? raw.trim().slice(0, 24) : '';
    if (!username) return;

    const color =
      typeof data === 'object' && /^#[0-9a-f]{6}$/i.test(data?.color ?? '')
        ? (data.color as string)
        : DEFAULT_COLOR;

    socket.data.username = username;
    socket.data.color = color;
    this.chatService.upsertUser({
      id: socket.id,
      username,
      color,
      room: socket.data.room ?? null,
    });

    socket.emit('init', { rooms: this.chatService.getRoomsWithMessages() });
    this.broadcastUsers();
  }

  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @MessageBody() roomId: string,
    @ConnectedSocket() socket: CustomSocket,
  ) {
    if (!socket.data.username || !this.chatService.isValidRoom(roomId)) return;
    const previous = socket.data.room;
    if (previous === roomId) return;

    if (previous) {
      this.emitTyping(socket, previous, false);
      await socket.leave(previous);
      this.emitSystem(previous, `${socket.data.username} saiu da sala`);
    }

    await socket.join(roomId);
    socket.data.room = roomId;
    this.chatService.setUserRoom(socket.id, roomId);
    this.emitSystem(roomId, `${socket.data.username} entrou na sala`);
    this.broadcastUsers();
  }

  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() isTyping: boolean,
    @ConnectedSocket() socket: CustomSocket,
  ) {
    if (socket.data.room) this.emitTyping(socket, socket.data.room, !!isTyping);
  }

  @SubscribeMessage('message')
  handleMessage(
    @MessageBody() text: string,
    @ConnectedSocket() socket: CustomSocket,
  ) {
    const message = this.chatService.createMessage(text, socket);
    if (message) this.server.emit('receive_message', message);
  }

  @SubscribeMessage('edit_message')
  handleEditMessage(
    @MessageBody() data: { id: string; text: string },
    @ConnectedSocket() socket: CustomSocket,
  ) {
    const updated = this.chatService.editMessage(
      data?.id,
      data?.text,
      socket.id,
    );
    if (updated) this.server.emit('update_message', updated);
  }

  @SubscribeMessage('delete_message')
  handleDeleteMessage(
    @MessageBody() id: string,
    @ConnectedSocket() socket: CustomSocket,
  ) {
    if (this.chatService.deleteMessage(id, socket.id)) {
      this.server.emit('delete_message', id);
    }
  }

  @SubscribeMessage('react_message')
  handleReactMessage(
    @MessageBody() data: { id: string; emoji: string },
    @ConnectedSocket() socket: CustomSocket,
  ) {
    const updated = this.chatService.toggleReaction(
      data?.id,
      data?.emoji,
      socket,
    );
    if (updated) this.server.emit('update_message', updated);
  }
}
