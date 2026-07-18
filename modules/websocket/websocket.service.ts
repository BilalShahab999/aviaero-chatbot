import { Injectable } from '@nestjs/common';

@Injectable()
export class WebsocketService {
  typing(userId: number) {
    return { userId, typing: true };
  }
}
