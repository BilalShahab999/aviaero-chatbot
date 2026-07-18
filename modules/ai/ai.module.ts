import { Module } from '@nestjs/common';
import { AIService } from './ai.service';
import { GeminiClient } from './geminiClient';

@Module({
  providers: [AIService, GeminiClient],
  exports: [AIService, GeminiClient],
})
export class AIServiceModule {}
