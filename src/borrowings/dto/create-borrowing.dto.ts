
import {
  IsInt,
  IsDateString,
  Min,
} from 'class-validator';

export class CreateBorrowingDto {
  @IsInt()
  @Min(1)
  bookId: number;

  @IsInt()
  @Min(1)
  memberId: number;

  @IsDateString()
  borrowDate: string;

  @IsDateString()
  returnDate: string;
}
