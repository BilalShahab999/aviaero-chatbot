import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { AIServiceModule } from '../ai/ai.module';
import { ConversationModule } from '../conversations/conversation.module';
import { UsersModule } from '../user/user.module';
import { ChatPageController } from './chat-page.controller';
// import { GeminiClient } from 'modules/ai/geminiClient';
// import { ConversationService } from 'modules/conversations/conversation.service';
// import { UsersService } from 'modules/user/user.service';
import { KnowledgeModule } from '../knowledge/knowledge.module';
@Module({
  imports: [AIServiceModule, ConversationModule, UsersModule, KnowledgeModule],
  controllers: [ChatController, ChatPageController],
  providers: [
    ChatService,
    // GeminiClient,
    // ConversationService,
    // UsersService,
    // KnowledgeService,
  ],
  exports: [ChatService],
})
export class ChatModule {}
