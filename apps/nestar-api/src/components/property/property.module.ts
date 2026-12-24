import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import PropertySchema from '../../schema/Property.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { MemberModule } from '../member/member.module.js';
import { ViewModule } from '../view/view.module.js';
import { PropertyResolver } from './property.resolver.js';
import { PropertyService } from './property.service.js';
import { LikeModule } from '../like/like.module.js';

@Module({
	imports: [
		// Uy modeli va resolver/service ishlatadigan auth, member, view hamda like modullari.
		MongooseModule.forFeature([{ name: 'Property', schema: PropertySchema }]),
		AuthModule,
		MemberModule,
		ViewModule,
		LikeModule,
	],
	// GraphQL endpointlari va uyga oid biznes qoidalari.
	providers: [PropertyResolver, PropertyService],
	exports: [PropertyService],
})
export class PropertyModule {}
