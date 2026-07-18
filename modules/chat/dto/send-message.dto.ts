import { Type } from 'class-transformer';
import { IsString, IsOptional, IsIn, isString } from 'class-validator';

export class SendMessageDto {
  @IsString()
  userId: string;

  @IsOptional()
  @IsString()
  conversationId: string;

  @IsString()
  message: string;

  @IsOptional()
  @IsString()
  @IsIn(['en', 'nl'])
  language?: 'en' | 'nl';
}
