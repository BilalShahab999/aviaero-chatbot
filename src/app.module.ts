import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ConfigModule } from '../config/config.module';
import { ConfigService } from '../config/config.service';

import { ChatModule } from '../modules/chat/chat.module';
import { ConversationModule } from '../modules/conversations/conversation.module';
import { AIServiceModule } from '../modules/ai/ai.module';
import { KnowledgeModule } from '../modules/knowledge/knowledge.module';
import { WebsocketModule } from '../modules/websocket/websocket.module';
import { UsersModule } from '../modules/user/user.module';

import { UserEntity } from '../database/entities/user.entity';
import { ChatEntity } from '../database/entities/chat.entity';
import { ConversationEntity } from '../database/entities/conversation.entity';
import { DocumentEntity } from '../database/entities/document.entity';

@Module({
  imports: [
    ConfigModule,

    // ✅ THIS IS THE MISSING PIECE
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.databaseUrl,
        entities: [UserEntity, ChatEntity, ConversationEntity, DocumentEntity],
        synchronize: true,
        logging: true,
      }),
    }),

    UsersModule,
    ChatModule,
    ConversationModule,
    AIServiceModule,
    KnowledgeModule,
    WebsocketModule,
  ],
})
export class AppModule {}
