import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ConfigService } from '../../config/config.service';

@Injectable()
export class GeminiClient {
  private readonly logger = new Logger(GeminiClient.name);
  private genAI: GoogleGenerativeAI;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.geminiApiKey;

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not set in environment variables');
    }

    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async generateResponse(prompt: string): Promise<string> {
    try {
      const model = this.genAI.getGenerativeModel({
        model: this.configService.geminiTextModel,
      });

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      });

      const response = result?.response;
      return response?.text?.() ?? '';
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Generation Error: ${message}`);
      throw new Error(`Gemini generation failed: ${message}`);
    }
  }

  async embed(text: string): Promise<number[]> {
    try {
      const model = this.genAI.getGenerativeModel({
        model: this.configService.geminiEmbedModel,
      });

      const result = await model.embedContent({
        content: { role: 'user', parts: [{ text }] },
      });

      const values = (result as any)?.embedding?.values;
      if (!Array.isArray(values) || values.length === 0) {
        this.logger.warn(
          `Embedding returned empty for input length=${text?.length ?? 0}`,
        );
        return [];
      }
      this.logger.debug(
        `Embedding length=${values.length} for input length=${text?.length ?? 0}`,
      );
      return values;
    } catch (error) {
      this.logger.error(`Embedding Error: ${error}`);
      // Return an empty embedding instead of throwing to allow ingestion to continue
      return [];
    }
  }
}
