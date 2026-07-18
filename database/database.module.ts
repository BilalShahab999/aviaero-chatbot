import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseService } from './database.service';
import { UserEntity } from './entities/user.entity';
import { ChatEntity } from './entities/chat.entity';
import { ConversationEntity } from './entities/conversation.entity';
import { DocumentEntity } from './entities/document.entity';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      ChatEntity,
      ConversationEntity,
      DocumentEntity,
    ]),
  ],
  providers: [DatabaseService],
  exports: [DatabaseService, TypeOrmModule],
})
export class DatabaseModule {}
