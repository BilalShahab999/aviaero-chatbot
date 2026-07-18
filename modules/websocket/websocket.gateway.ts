import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { ChatService } from '../chat/chat.service';
import { SendMessageDto } from '../chat/dto/send-message.dto';

@WebSocketGateway({ cors: true })
export class WebsocketGateway {
  @WebSocketServer()
  server!: Server;

  constructor(private readonly chat: ChatService) {}
  @SubscribeMessage('join')
  joinRoom(client: any, conversationId: string) {
    client.join(conversationId);
  }

  @SubscribeMessage('chat_message')
  async onMessage(client: any, dto: SendMessageDto) {
    const result = await this.chat.handleMessage(dto);

    if (dto.conversationId) {
      this.server.to(dto.conversationId).emit('chat_response', result);
    } else {
      client.emit('chat_response', result);
    }
  }
}
