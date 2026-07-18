import { Injectable, NotFoundException } from '@nestjs/common';
import { SendMessageDto } from './dto/send-message.dto';
import { ConversationService } from '../conversations/conversation.service';
import { KnowledgeService } from '../knowledge/knowledge.service';
import { AIService } from '../ai/ai.service';
import { UsersService } from '../user/user.service';

@Injectable()
export class ChatService {
  private readonly greetings = [
    'hi',
    'hello',
    'hey',
    'hii',
    'good morning',
    'good evening',
  ];

  constructor(
    private readonly conversations: ConversationService,
    private readonly ai: AIService,
    private readonly knowledge: KnowledgeService,
    private readonly usersService: UsersService,
  ) {}

  /** Handle normal messages */
  async handleMessage(dto: SendMessageDto) {
    const { userId, message, conversationId, language } = dto;

    // ✅ Validate user
    const userExists = await this.usersService.exists(userId);
    if (!userExists) {
      throw new NotFoundException('User not found');
    }

    // ✅ STEP 1: Ensure conversation exists FIRST
    const convo = await this.conversations.getOrCreateConversation(
      userId,
      conversationId,
    );

    // ✅ STEP 2: Get history (for AI)
    const history = await this.conversations.getContext(convo.id);

    // ✅ STEP 3: RAG
    const relevantDocs = await this.knowledge.getRelevantDocuments(message);
    const context = relevantDocs.map((doc) => doc.content);

    const reply = await this.ai.generateWithRAG({
      question: message,
      documents: context,
      history,
      language: language ?? 'en',
    });

    // ✅ STEP 4: Save BOTH messages
    await this.conversations.saveMessage(convo.id, 'user', message, userId);
    await this.conversations.saveMessage(convo.id, 'bot', reply, userId);

    return {
      reply,
      conversationId: convo.id,
    };
  }

  /** Save greeting messages */
  async saveGreeting(userId: string, conversationId: string, message: string) {
    const convo = await this.conversations.getOrCreateConversation(
      userId,
      conversationId,
    );

    await this.conversations.saveMessage(convo.id, 'user', message, userId);

    await this.conversations.saveMessage(
      convo.id,
      'bot',
      'Hello! How can I help you today?',
      userId,
    );

    return convo.id;
  }

  async getAllUserChats(userId: string) {
    // Fetch all conversations for the user, including messages
    const conversations = await this.conversations.getUserConversations(userId);

    return conversations.map((c) => ({
      conversationId: c.id,
      title: c.title,
      messages: c.messages.map((m) => ({
        id: m.id,
        message: m.message,
        sender: m.sender,
        createdAt: m.createdAt,
      })),
    }));
  }
}
