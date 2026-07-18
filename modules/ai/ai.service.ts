import {
  Injectable,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { GeminiClient } from './geminiClient';

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);

  constructor(private readonly gemini: GeminiClient) {}

  async createEmbedding(text: string): Promise<number[]> {
    if (!text || text.trim().length === 0) return [];
    try {
      const result = await this.gemini.embed(text);
      if (!Array.isArray(result) || result.length === 0) {
        this.logger.warn(
          `createEmbedding: empty embedding for input length=${text.length}`,
        );
        return [];
      }
      this.logger.debug(
        `createEmbedding: embedding length=${result.length} for text length=${text.length}`,
      );
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Embedding failed: ${message}`);
      throw new InternalServerErrorException(
        `AI Embedding Error: ${message}. Check if embedding model is available.`,
      );
    }
  }

  async generateWithRAG(input: {
    question: string;
    documents: string[];
    history: any[];
    language?: 'en' | 'nl';
  }): Promise<string> {
    const { question, documents, history, language = 'en' } = input;

    if (!documents || documents.length === 0) {
      return `I do not have information on that topic in my knowledge base. Would you like me to search the web or provide suggestions?`;
    }

    const contextText = documents.slice(0, 3).join('\n---\n');
    const maxContextLength = 6000;
    const truncatedContext =
      contextText.length > maxContextLength
        ? contextText.substring(0, maxContextLength) + '...'
        : contextText;

    const prompt = `
Language: ${language === 'nl' ? 'Dutch' : 'English'}

Conversation history:
${history.map((h) => `${h.sender}: ${h.message}`).join('\n')}

Context for answering:
${truncatedContext}

Instructions:
1. Answer the question using ONLY the context provided above.
2. If the answer is not contained within the context, say you don't have the information and offer to search the web or ask for clarification.
3. Do not use outside knowledge.

Question: ${question}
`;

    this.logger.debug(`RAG prompt:\n${prompt.slice(0, 500)}...`); // log first 500 chars

    try {
      const response = await this.gemini.generateResponse(prompt);
      if (!response || response.trim().length === 0) {
        return 'I am sorry, I could not generate an answer right now. Please try again later.';
      }
      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`RAG Generation failed: ${message}`);
      return 'I am sorry, I could not generate an answer right now. Please try again later.';
    }
  }
}
