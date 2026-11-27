
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BorrowingsController } from './borrowings.controller';
import { BorrowingsService } from './borrowings.service';

import { Borrowing } from './entities/borrowing.entity';
import { Book } from '../books/entities/book.entity';
import { Member } from '../members/entities/member.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Borrowing,
      Book,
      Member,
    ]),
  ],
  controllers: [BorrowingsController],
  providers: [BorrowingsService],
})
export class BorrowingsModule {}
