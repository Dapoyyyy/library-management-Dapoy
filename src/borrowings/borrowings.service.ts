
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Borrowing } from './entities/borrowing.entity';
import { Book } from '../books/entities/book.entity';
import { Member } from '../members/entities/member.entity';

import { CreateBorrowingDto } from './dto/create-borrowing.dto';
import { UpdateBorrowingDto } from './dto/update-borrowing.dto';

@Injectable()
export class BorrowingsService {
  constructor(
    @InjectRepository(Borrowing)
    private borrowingRepository: Repository<Borrowing>,

    private dataSource: DataSource,
  ) {}

  // CREATE
  async create(dto: CreateBorrowingDto) {
    if (new Date(dto.returnDate) < new Date(dto.borrowDate)) {
      throw new BadRequestException(
        'Return date cannot be before borrow date',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const book = await manager.findOne(Book, {
        where: { id: dto.bookId },
      });

      if (!book) {
        throw new NotFoundException('Book not found');
      }

      const member = await manager.findOne(Member, {
        where: { id: dto.memberId },
      });

      if (!member) {
        throw new NotFoundException('Member not found');
      }

      if (member.status !== 'ACTIVE') {
        throw new BadRequestException('Member is not active');
      }

      if (book.stock <= 0) {
        throw new BadRequestException('Book stock is empty');
      }

      book.stock -= 1;
      await manager.save(book);

      const borrowing = manager.create(Borrowing, {
        book,
        member,
        borrowerName: member.name,
        borrowDate: new Date(dto.borrowDate),
        returnDate: new Date(dto.returnDate),
        status: 'BORROWED',
      });

      return manager.save(borrowing);
    });
  }

  // READ ALL
  async findAll() {
    return this.borrowingRepository.find({
      relations: ['book', 'member'],
    });
  }

  // READ ONE
  async findOne(id: number) {
    const borrowing = await this.borrowingRepository.findOne({
      where: { id },
      relations: ['book', 'member'],
    });

    if (!borrowing) {
      throw new NotFoundException('Borrowing not found');
    }

    return borrowing;
  }

  // UPDATE
  async update(id: number, dto: UpdateBorrowingDto) {
    const borrowing = await this.findOne(id);

    if (borrowing.status === 'RETURNED') {
      throw new BadRequestException(
        'Returned borrowing cannot be updated',
      );
    }

    const borrowDate = dto.borrowDate
      ? new Date(dto.borrowDate)
      : new Date(borrowing.borrowDate);

    const returnDate = dto.returnDate
      ? new Date(dto.returnDate)
      : new Date(borrowing.returnDate);

    if (returnDate < borrowDate) {
      throw new BadRequestException(
        'Return date cannot be before borrow date',
      );
    }

    if (dto.memberId !== undefined) {
      const member = await this.dataSource
        .getRepository(Member)
        .findOne({ where: { id: dto.memberId } });

      if (!member) {
        throw new NotFoundException('Member not found');
      }

      if (member.status !== 'ACTIVE') {
        throw new BadRequestException('Member is not active');
      }

      borrowing.member = member;
      borrowing.borrowerName = member.name;
    }

    borrowing.borrowDate = borrowDate;
    borrowing.returnDate = returnDate;

    return this.borrowingRepository.save(borrowing);
  }

  // RETURN BOOK
  async returnBook(id: number) {
    return this.dataSource.transaction(async (manager) => {
      const borrowing = await manager.findOne(Borrowing, {
        where: { id },
        relations: ['book', 'member'],
      });

      if (!borrowing) {
        throw new NotFoundException('Borrowing not found');
      }

      if (borrowing.status === 'RETURNED') {
        throw new BadRequestException(
          'Book has already been returned',
        );
      }

      borrowing.status = 'RETURNED';
      borrowing.book.stock += 1;

      await manager.save(borrowing.book);

      return manager.save(borrowing);
    });
  }

  // DELETE
  async remove(id: number) {
    return this.dataSource.transaction(async (manager) => {
      const borrowing = await manager.findOne(Borrowing, {
        where: { id },
        relations: ['book', 'member'],
      });

      if (!borrowing) {
        throw new NotFoundException('Borrowing not found');
      }

      if (borrowing.status === 'BORROWED') {
        borrowing.book.stock += 1;
        await manager.save(borrowing.book);
      }

      await manager.remove(borrowing);

      return {
        message: 'Borrowing successfully deleted',
      };
    });
  }
}
