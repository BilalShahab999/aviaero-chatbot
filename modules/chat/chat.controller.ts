import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/send-message.dto';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('send')
  async sendMessage(@Body() dto: SendMessageDto) {
    console.log('DTO after transformation:', dto);

    const greetings = [
      'hi',
      'hello',
      'hey',
      'hii',
      'good morning',
      'good evening',
    ];
    const message = dto.message.toLowerCase().trim();

    if (greetings.includes(message)) {
      // Save greeting in conversation
      const convoId = await this.chatService.saveGreeting(
        dto.userId,
        dto.conversationId,
        message,
      );
      return {
        reply: 'Hello! How can I help you today?',
        conversationId: convoId,
      };
    }

    // Otherwise, call your AI service
    return this.chatService.handleMessage(dto);
  }

  /** New route: get all past messages for a user */
  @Get('history')
  async getHistory(@Query('userId') userId: string) {
    // Validate userId
    if (!userId) {
      return { error: 'userId is required' };
    }

    // Fetch all conversations with messages
    return this.chatService.getAllUserChats(userId);
  }
}
