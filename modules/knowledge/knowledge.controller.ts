import {
  Controller,
  Get,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { KnowledgeService } from './knowledge.service';
import type { Express } from 'express'; // Import Express types for Multer
import { diskStorage } from 'multer';
@Controller('knowledge')
export class KnowledgeController {
  private readonly logger = new Logger(KnowledgeController.name);

  constructor(private readonly knowledge: KnowledgeService) {}

  /* ---------------- INGEST LOCAL PDF ---------------- */
  @Get('ingest-local')
  async ingestLocalPdf() {
    try {
      const result = await this.knowledge.ingestLocalPdf();
      return result;
    } catch (err) {
      if (err instanceof Error) {
        this.logger.error('Failed to ingest local PDF', err.stack);
        throw new BadRequestException(err.message);
      } else {
        this.logger.error('Failed to ingest local PDF', err);
        throw new BadRequestException('Unknown error occurred');
      }
    }
  }

  /* ---------------- UPLOAD PDF ---------------- */
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadPdf(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    try {
      const result = await this.knowledge.ingestFile(file);
      return result;
    } catch (err) {
      if (err instanceof Error) {
        this.logger.error('Failed to ingest uploaded PDF', err.stack);
        throw new BadRequestException(err.message);
      } else {
        this.logger.error('Failed to ingest uploaded PDF', err);
        throw new BadRequestException('Unknown error occurred');
      }
    }
  }

  /* ---------------- GET ALL DOCUMENTS ---------------- */
  @Get('documents')
  async getAllDocuments() {
    try {
      return await this.knowledge.getAllDocuments();
    } catch (err) {
      if (err instanceof Error) {
        this.logger.error('Failed to fetch documents', err.stack);
      } else {
        this.logger.error('Failed to fetch documents', err);
      }
      throw new BadRequestException('Unable to fetch documents');
    }
  }

  /* ---------------- SEARCH DOCUMENTS ---------------- */
  @Get('search/:query')
  async searchDocuments(query: string) {
    if (!query || query.trim() === '') {
      throw new BadRequestException('Query is required');
    }

    try {
      return await this.knowledge.getRelevantDocuments(query);
    } catch (err) {
      if (err instanceof Error) {
        this.logger.error('Search failed', err.stack);
      } else {
        this.logger.error('Search failed', err);
      }
      throw new BadRequestException('Unable to search documents');
    }
  }
}
