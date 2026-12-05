import { Module } from '@nestjs/common';
import { MemberService } from './member.service.js';

// Foydalanuvchilar (Member) bilan bog'liq funksiyalar moduli
@Module({
  providers: [MemberService]
})
export class MemberModule {}
