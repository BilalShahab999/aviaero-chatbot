import { Injectable } from '@nestjs/common';

@Injectable()
export class ConfigService {
  public readonly port: number;
  public readonly databaseUrl: string;
  public readonly geminiApiKey: string;
  public readonly geminiTextModel: string;
  public readonly geminiEmbedModel: string;
  public readonly appUrl: string;
  public readonly frontendUrl: string;
  public readonly defaultLanguage: string;

  constructor() {
    this.port = Number(process.env.PORT || 3001);

    const host = process.env.POSTGRES_HOST || 'localhost';
    const port = process.env.POSTGRES_PORT || '5432';
    const user = process.env.POSTGRES_USER || 'chatbot_user';
    const password = process.env.POSTGRES_PASSWORD || 'chatbot123';
    const dbName = process.env.POSTGRES_DB || 'chatbot_db';

    this.databaseUrl = `postgres://${user}:${password}@${host}:${port}/${dbName}`;

    this.geminiTextModel =
      process.env.GEMINI_TEXT_MODEL || 'models/gemini-1.5-flash';
    this.geminiEmbedModel =
      process.env.GEMINI_EMBED_MODEL || 'models/embedding-001';
    this.geminiApiKey = process.env.GEMINI_API_KEY || '';
    this.appUrl = process.env.APP_URL || `http://localhost:${this.port}`;
    this.frontendUrl = process.env.FRONTEND_URL || this.appUrl;
    this.defaultLanguage = process.env.DEFAULT_LANGUAGE || 'en';
  }
}
