import { Module } from '@nestjs/common';
import { MemberService } from './member.service.js';
import { MemberResolver } from './member.resolver.js';
import { MongooseModule } from '@nestjs/mongoose';
import MemberSchema from '../../schema/Member.model.js';

// Foydalanuvchilar (Member) bilan bog'liq funksiyalar moduli
@Module({
	imports: [MongooseModule.forFeature([{ name: 'Member', schema: MemberSchema }])],
	providers: [MemberResolver, MemberService],
})
export class MemberModule {}
