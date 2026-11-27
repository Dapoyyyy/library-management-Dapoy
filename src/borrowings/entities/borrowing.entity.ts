
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Book } from '../../books/entities/book.entity';
import { Member } from '../../members/entities/member.entity';

@Entity('borrowings')
export class Borrowing {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Book, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'bookId' })
  book: Book;

  @ManyToOne(() => Member, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'memberId' })
  member: Member;

  @Column({ length: 100 })
  borrowerName: string;

  @Column({ type: 'date' })
  borrowDate: Date;

  @Column({ type: 'date' })
  returnDate: Date;

  @Column({ default: 'BORROWED' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
