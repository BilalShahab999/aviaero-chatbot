import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { ConversationEntity } from './conversation.entity';
import { UserEntity } from './user.entity';

@Entity('chats')
export class ChatEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('text')
  message!: string;

  @Column()
  sender!: 'user' | 'bot';

  @ManyToOne(() => ConversationEntity, (c) => c.messages, {
    onDelete: 'CASCADE',
  })
  conversation!: ConversationEntity;

  @ManyToOne(() => UserEntity, (user) => user.chats)
  user!: UserEntity;

  @CreateDateColumn()
  createdAt!: Date;
}
