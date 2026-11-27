
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Book } from './entities/book.entity';
import { Category } from '../categories/entities/category.entity';

import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private bookRepository: Repository<Book>,

    private dataSource: DataSource,
  ) {}

  // CREATE
  async create(dto: CreateBookDto) {
    const existingBook = await this.bookRepository.findOne({
      where: { isbn: dto.isbn },
    });

    if (existingBook) {
      throw new ConflictException('ISBN already exists');
    }

    const category = await this.dataSource
      .getRepository(Category)
      .findOne({
        where: { id: dto.categoryId },
      });

    if (!category) {
      throw new BadRequestException('Category not found');
    }

    const book = this.bookRepository.create({
      title: dto.title,
      author: dto.author,
      isbn: dto.isbn,
      publishedYear: dto.publishedYear,
      stock: dto.stock ?? 0,
      category,
    });

    return this.bookRepository.save(book);
  }

  // READ ALL
  async findAll() {
    return this.bookRepository.find({
      relations: ['category'],
    });
  }

  // READ ONE
  async findOne(id: number) {
    const book = await this.bookRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return book;
  }

  // UPDATE
  async update(id: number, dto: UpdateBookDto) {
    const book = await this.findOne(id);

    if (dto.isbn && dto.isbn !== book.isbn) {
      const existingBook = await this.bookRepository.findOne({
        where: { isbn: dto.isbn },
      });

      if (existingBook) {
        throw new ConflictException('ISBN already exists');
      }
    }

    if (dto.categoryId !== undefined) {
      const category = await this.dataSource
        .getRepository(Category)
        .findOne({
          where: { id: dto.categoryId },
        });

      if (!category) {
        throw new BadRequestException('Category not found');
      }

      book.category = category;
    }

    Object.assign(book, {
      title: dto.title ?? book.title,
      author: dto.author ?? book.author,
      isbn: dto.isbn ?? book.isbn,
      publishedYear: dto.publishedYear ?? book.publishedYear,
      stock: dto.stock ?? book.stock,
    });

    return this.bookRepository.save(book);
  }

  // DELETE
  async remove(id: number) {
    const book = await this.findOne(id);

    await this.bookRepository.remove(book);

    return {
      message: 'Book successfully deleted',
    };
  }
}
