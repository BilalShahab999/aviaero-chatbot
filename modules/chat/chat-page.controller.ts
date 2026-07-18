import { Controller, Get, Render } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { UsersService } from 'modules/user/user.service';
import { UserEntity } from 'database/entities/user.entity';

@Controller()
export class ChatPageController {
  constructor(private readonly usersService: UsersService) {}

  @Get('/')
  @Render('chat')
  async chatPage(): Promise<{ userId: string; conversationId: string }> {
    const user: UserEntity | null = await this.usersService.getFirstUser();

    // Use a fallback UUID if no users exist
    const userId = user?.id ?? 'b0a1c2d3-e4f5-6789-0123-456789abcdef';

    return {
      userId,
      conversationId: uuidv4(),
    };
  }
}
