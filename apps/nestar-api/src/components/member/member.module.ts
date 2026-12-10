import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MemberResolver } from './member.resolver';
import { MemberService } from './member.service';
import MemberSchema from '../../schema/Member.model';
import { AuthModule } from '../auth/auth.module'; // YANGI

@Module({
	imports: [
		MongooseModule.forFeature([{ name: 'Member', schema: MemberSchema }]),
		AuthModule, // YANGI: shu tufayli MemberService ichida AuthService'dan foydalana olamiz
		// (AuthModule AuthService'ni export qilgani uchun bu ishlaydi)
	],
	providers: [MemberResolver, MemberService],
})
export class MemberModule {}
