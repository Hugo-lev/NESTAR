import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FollowResolver } from './follow.resolver.js';
import { FollowService } from './follow.service.js';
import FollowSchema from '../../schema/Follow.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { MemberModule } from '../member/member.module.js';

@Module({
	// Follow kolleksiyasi modeli, autentifikatsiya guardlari va a'zo servisiga bog'laydi.
	imports: [MongooseModule.forFeature([{ name: 'Follow', schema: FollowSchema }]), AuthModule, MemberModule],
	// GraphQL resolver so'rovlarni qabul qiladi; service biznes qoidalarini bajaradi.
	providers: [FollowResolver, FollowService],
	// FollowService kerak bo'lgan boshqa modullarga eksport qilinadi.
	exports: [FollowService],
})
export class FollowModule {}
