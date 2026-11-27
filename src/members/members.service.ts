
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Member } from './entities/member.entity';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';

@Injectable()
export class MembersService {
  constructor(
    @InjectRepository(Member)
    private memberRepository: Repository<Member>,
  ) {}

  // CREATE
  async create(dto: CreateMemberDto) {
    const existingEmail = await this.memberRepository.findOne({
      where: { email: dto.email },
    });

    if (existingEmail) {
      throw new ConflictException('Email already exists');
    }

    const existingPhone = await this.memberRepository.findOne({
      where: { phone: dto.phone },
    });

    if (existingPhone) {
      throw new ConflictException('Phone number already exists');
    }

    const member = this.memberRepository.create(dto);
    return this.memberRepository.save(member);
  }

  // READ ALL
  async findAll() {
    return this.memberRepository.find();
  }

  // READ ONE
  async findOne(id: number) {
    const member = await this.memberRepository.findOne({
      where: { id },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    return member;
  }

  // UPDATE
  async update(id: number, dto: UpdateMemberDto) {
    const member = await this.findOne(id);

    if (dto.email && dto.email !== member.email) {
      const existingEmail = await this.memberRepository.findOne({
        where: { email: dto.email },
      });

      if (existingEmail) {
        throw new ConflictException('Email already exists');
      }
    }

    if (dto.phone && dto.phone !== member.phone) {
      const existingPhone = await this.memberRepository.findOne({
        where: { phone: dto.phone },
      });

      if (existingPhone) {
        throw new ConflictException('Phone number already exists');
      }
    }

    Object.assign(member, dto);
    return this.memberRepository.save(member);
  }

  // DELETE
  async remove(id: number) {
    const member = await this.findOne(id);

    await this.memberRepository.remove(member);

    return {
      message: 'Member successfully deleted',
    };
  }
}
