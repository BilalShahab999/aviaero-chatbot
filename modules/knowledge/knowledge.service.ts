import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { DatabaseService } from 'database/database.service';
import { AIService } from 'modules/ai/ai.service';
import * as fs from 'fs';
import * as path from 'path';
import { PDFParse } from 'pdf-parse';

@Injectable()
export class KnowledgeService {
  private readonly logger = new Logger(KnowledgeService.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly aiService: AIService,
  ) {}

  private cleanText(text: string): string {
    return text.replace(/\f/g, ' ').replace(/\s+/g, ' ').trim();
  }

  private chunkText(text: string, chunkSize = 1500, overlap = 300): string[] {
    const chunks: string[] = [];
    let start = 0;
    while (start < text.length) {
      chunks.push(text.slice(start, start + chunkSize));
      start += chunkSize - overlap;
    }
    return chunks;
  }

  private async readPdfFromDisk(filename: string): Promise<string> {
    const pdfPath = path.join(process.cwd(), 'documents', filename);
    if (!fs.existsSync(pdfPath)) {
      throw new BadRequestException(`PDF not found: ${pdfPath}`);
    }
    const buffer = fs.readFileSync(pdfPath);
    let text = '';
    try {
      const parser = new PDFParse({ data: buffer });
      const data = await parser.getText();
      text = data?.text ?? '';
    } catch (pdfErr: unknown) {
      const message = pdfErr instanceof Error ? pdfErr.message : String(pdfErr);
      this.logger.warn(
        `PDF parsing failed, trying as text file: ${filename}`,
        message,
      );
      try {
        text = buffer.toString('utf-8');
      } catch (textErr: unknown) {
        const tMessage =
          textErr instanceof Error ? textErr.message : String(textErr);
        this.logger.error(`Failed to read file as text: ${filename}`, tMessage);
        throw new BadRequestException('Unable to read PDF or text file');
      }
    }
    if (!text || text.length === 0) {
      throw new BadRequestException('File contains no readable text');
    }
    return this.cleanText(text);
  }

  async ingestLocalPdf(filename = 'knowledge.pdf') {
    this.logger.log(`Processing local PDF: ${filename}`);
    const content = await this.readPdfFromDisk(filename);
    const chunks = this.chunkText(content);

    for (const chunk of chunks) {
      try {
        const embedding = await this.aiService.createEmbedding(chunk);
        if (!Array.isArray(embedding) || embedding.length === 0) continue;

        const doc = this.db.documentRepo.create({
          filename,
          mimetype: 'application/pdf',
          content: chunk,
          embedding: JSON.stringify(embedding),
        });

        await this.db.documentRepo.save(doc);
      } catch (err: unknown) {
        const eMsg = err instanceof Error ? err.message : String(err);
        this.logger.error('Failed to save chunk embedding', eMsg);
      }
    }

    return {
      message: 'Local PDF ingested successfully',
      chunks: chunks.length,
    };
  }

  async ingestFile(file: Express.Multer.File) {
    if (!file) throw new BadRequestException('File missing');
    if (
      file.mimetype !== 'application/pdf' &&
      !file.originalname.endsWith('.txt')
    ) {
      throw new BadRequestException('Only PDF and text files are supported');
    }

    let content = '';
    try {
      const parser = new PDFParse({ data: file.buffer });
      const data = await parser.getText();
      content = this.cleanText(data?.text ?? '');
    } catch (pdfErr: unknown) {
      const message = pdfErr instanceof Error ? pdfErr.message : String(pdfErr);
      this.logger.warn('PDF parsing failed, trying as text', message);
      try {
        content = this.cleanText(file.buffer.toString('utf-8'));
      } catch (textErr: unknown) {
        const tMessage =
          textErr instanceof Error ? textErr.message : String(textErr);
        this.logger.error('PDF and text parsing both failed', tMessage);
        throw new BadRequestException('Unable to read file as PDF or text');
      }
    }

    if (!content || content.length < 50) {
      throw new BadRequestException('PDF has no readable text');
    }

    const chunks = this.chunkText(content);

    for (const chunk of chunks) {
      try {
        const embedding = await this.aiService.createEmbedding(chunk);
        if (!embedding.length) continue;

        const doc = this.db.documentRepo.create({
          filename: file.originalname,
          mimetype: file.mimetype,
          content: chunk,
          embedding: JSON.stringify(embedding),
        });

        await this.db.documentRepo.save(doc);
      } catch (err: unknown) {
        const eMsg = err instanceof Error ? err.message : String(err);
        this.logger.error('Failed to save chunk embedding', eMsg);
      }
    }

    return { message: 'PDF ingested successfully', chunks: chunks.length };
  }

  // Updated getRelevantDocuments with normalization and fallback
  async getRelevantDocuments(query: string, minSimilarity = 0.05) {
    const queryEmbedding = await this.aiService.createEmbedding(query);
    console.log('Query embedding length:', queryEmbedding.length);
    if (!queryEmbedding.length) {
      this.logger.warn(
        'Query embedding returned empty; skipping document retrieval',
      );
      return [];
    }

    // Normalize query embedding
    const normQuery = this.normalize(queryEmbedding);

    // Fetch all embeddings in batches
    const batchSize = 500;
    const allDocs = await this.db.documentRepo.find();
    const results: { doc: any; score: number }[] = [];

    for (let i = 0; i < allDocs.length; i += batchSize) {
      const batch = allDocs.slice(i, i + batchSize);
      batch.forEach((doc) => {
        if (!doc.embedding) return;
        try {
          const emb: number[] = JSON.parse(doc.embedding);
          if (!emb.length) return;
          const normEmb = this.normalize(emb);
          const score = this.cosineSimilarity(normQuery, normEmb);
          if (score >= minSimilarity) results.push({ doc, score });
        } catch {
          // Skip invalid embeddings
        }
      });
    }

    results.sort((a, b) => b.score - a.score);

    if (!results.length) {
      this.logger.warn('No relevant documents found for query');
      return [
        { content: 'Sorry, I cannot find info on this. Please rephrase.' },
      ];
    }

    return results.slice(0, 3).map((x) => x.doc);
  }

  private normalize(vec: number[]): number[] {
    const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
    return vec.map((v) => v / (norm || 1));
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (!a.length || a.length !== b.length) return 0;

    let dot = 0,
      na = 0,
      nb = 0;

    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      na += a[i] ** 2;
      nb += b[i] ** 2;
    }

    return dot / (Math.sqrt(na) * Math.sqrt(nb));
  }

  async getAllDocuments() {
    return this.db.documentRepo.find({ order: { createdAt: 'DESC' } });
  }
}
