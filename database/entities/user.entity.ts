import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ConversationEntity } from './conversation.entity';
import { ChatEntity } from './chat.entity';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', nullable: true })
  name: string | undefined;

  @Column({ nullable: true, unique: true })
  email!: string;

  // User comes from main project auth (optional)
  @Column({ default: 'user' })
  role!: string;

  @OneToMany(() => ConversationEntity, (c) => c.user)
  conversations!: ConversationEntity[];

  @OneToMany(() => ChatEntity, (c) => c.user)
  chats!: ChatEntity[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
