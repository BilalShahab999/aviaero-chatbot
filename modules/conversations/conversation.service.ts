import { Injectable } from '@nestjs/common';
import { DatabaseService } from 'database/database.service';
import { ConversationEntity } from 'database/entities/conversation.entity';

type MessageSender = 'user' | 'bot';

@Injectable()
export class ConversationService {
  constructor(private readonly db: DatabaseService) {}

  /** Get existing or create a new conversation */
  async getOrCreateConversation(
    userId: string,
    conversationId?: string,
  ): Promise<ConversationEntity> {
    let convo: ConversationEntity | null = null;

    if (conversationId) {
      convo = await this.db.conversationRepo.findOne({
        where: {
          id: conversationId,
          user: { id: userId }, // ✅ SECURITY FIX
        },
      });
    }

    if (!convo) {
      convo = this.db.conversationRepo.create({
        user: { id: userId } as any,
      });

      await this.db.conversationRepo.save(convo);
    }

    return convo;
  }

  /** Save a single message */
  async saveMessage(
    conversationId: string,
    sender: MessageSender,
    message: string,
    userId: string,
  ): Promise<void> {
    if (!message?.trim()) {
      throw new Error('Message cannot be empty');
    }

    if (!userId) {
      throw new Error('UserId required');
    }

    const conversation = await this.getOrCreateConversation(
      userId,
      conversationId,
    );

    const chat = this.db.chatRepo.create({
      message,
      sender,
      conversation: { id: conversation.id } as any,
      user: { id: userId } as any,
    });

    await this.db.chatRepo.save(chat);
  }

  /** Get last 10 messages for AI context */
  async getContext(conversationId: string) {
    if (!conversationId) return [];

    return this.db.chatRepo.find({
      where: { conversation: { id: conversationId } },
      order: { createdAt: 'ASC' },
      take: 10,
    });
  }

  /** ✅ NEW: Get all conversations with messages (for frontend) */
  async getUserConversations(userId: string) {
    return this.db.conversationRepo.find({
      where: {
        user: { id: userId },
      },
      relations: ['messages'], // ✅ load messages
      order: {
        createdAt: 'DESC',
        messages: {
          createdAt: 'ASC', // ✅ proper order
        },
      },
    });
  }

  /** ✅ OPTIONAL: Get single conversation */
  async getFullConversation(conversationId: string) {
    return this.db.conversationRepo.findOne({
      where: { id: conversationId },
      relations: ['messages'],
      order: {
        messages: {
          createdAt: 'ASC',
        },
      },
    });
  }
}