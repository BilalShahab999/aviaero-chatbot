import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { ChatEntity } from './chat.entity';

@Entity('conversations')
export class ConversationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ nullable: true })
  title!: string;

  @ManyToOne(() => UserEntity, (user) => user.conversations, {
    onDelete: 'CASCADE',
  })
  user!: UserEntity;

  @OneToMany(() => ChatEntity, (chat) => chat.conversation)
  messages!: ChatEntity[];

  @CreateDateColumn()
  createdAt!: Date;
}
