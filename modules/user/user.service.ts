import { Injectable } from '@nestjs/common';
import { DatabaseService } from 'database/database.service';
import { UserEntity } from 'database/entities/user.entity';

@Injectable()
export class UsersService {
  constructor(private readonly db: DatabaseService) {}

  // Fetch first user for testing
  async getFirstUser(): Promise<UserEntity | null> {
    // Option 1: Using find()
    const users = await this.db.userRepo.find({
      order: { createdAt: 'ASC' },
      take: 1,
    });
    return users.length > 0 ? users[0] : null;

    // Option 2: Using QueryBuilder (alternative)
    // const user = await this.db.userRepo
    //   .createQueryBuilder('user')
    //   .orderBy('user.createdAt', 'ASC')
    //   .getOne();
    // return user;
  }

  async exists(userId: string): Promise<boolean> {
    const user = await this.db.userRepo.findOne({
      where: { id: userId },
    });
    return !!user;
  }
}
