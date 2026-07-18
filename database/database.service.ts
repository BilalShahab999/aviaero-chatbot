import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { ChatEntity } from './entities/chat.entity';
import { ConversationEntity } from './entities/conversation.entity';
import { DocumentEntity } from './entities/document.entity';

@Injectable()
export class DatabaseService {
  constructor(
    @InjectRepository(UserEntity)
    public readonly userRepo: Repository<UserEntity>,

    @InjectRepository(ChatEntity)
    public readonly chatRepo: Repository<ChatEntity>,

    @InjectRepository(ConversationEntity)
    public readonly conversationRepo: Repository<ConversationEntity>,

    @InjectRepository(DocumentEntity)
    public readonly documentRepo: Repository<DocumentEntity>,
  ) {}
}
