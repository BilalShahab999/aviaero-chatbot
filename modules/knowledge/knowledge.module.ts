import { Module } from '@nestjs/common';
import { KnowledgeService } from './knowledge.service';
import { KnowledgeController } from './knowledge.controller';
import { AIServiceModule } from 'modules/ai/ai.module';
import { DatabaseModule } from 'database/database.module';
import { AIService } from 'modules/ai/ai.service';
@Module({
  imports: [AIServiceModule, DatabaseModule],
  providers: [KnowledgeService, AIService],
  controllers: [KnowledgeController],
  exports: [KnowledgeService],
})
export class KnowledgeModule {}
