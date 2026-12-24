import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MemberResolver } from './member.resolver';
import { MemberService } from './member.service';
import MemberSchema from '../../schema/Member.model.js';
import { AuthModule } from '../auth/auth.module';
import { ViewModule } from '../view/view.module';
import { LikeModule } from '../like/like.module.js';
import FollowSchema from '../../schema/Follow.model.js';

@Module({
	// Profil modeli, follow holatini o'qish modeli va profil service'iga kerakli modullarni ulaydi.
	imports: [
		MongooseModule.forFeature([
			{ name: 'Member', schema: MemberSchema },
			{ name: 'Follow', schema: FollowSchema },
		]),
		AuthModule,
		ViewModule,
		LikeModule,
	],
	// Resolver GraphQL so'rovlarini, service esa profil qoidalari va statistikani bajaradi.
	providers: [MemberResolver, MemberService],
	exports: [MemberService],
})
export class MemberModule {}
