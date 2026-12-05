import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { createObserveModule } from '@nestjs/observe';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AppResolver } from './app.resolver.js';
import { ComponentsModule } from './components/components.module.js';
import { DatabaseModule } from './database/database.module.js';
import { MemberResolver } from './components/member/member.resolver.js';

// NestJS Observe (monitoring va loglar) modulini yaratish
export const { ObserveModule, ObserveInstrument } = createObserveModule();

// Ilovaning asosiy (ildiz) moduli
@Module({
	imports: [
		// .env faylidagi muhit o'zgaruvchilarini yuklash
		ConfigModule.forRoot(),

		// Monitoring va xatolar kuzatuvi sozlamasi
		ObserveModule.forRoot({
			appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
			appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
			serviceId: 'nestar',
		}),

		// Apollo GraphQL serverini code-first rejimida ulash
		GraphQLModule.forRoot<ApolloDriverConfig>({
			driver: ApolloDriver,
			graphiql: true, // Brauzerda GraphQL so'rovlarini sinash oynasi (/graphql)
			autoSchemaFile: true, // TypeScript dekoratorlaridan sxemani avtomatik yaratish
		}),

		// Biznes modullar (Member, Property va h.k.)
		ComponentsModule,

		// MongoDB ma'lumotlar bazasi ulanishi
		DatabaseModule,
	],
	controllers: [AppController],
	providers: [AppService, AppResolver, MemberResolver],
})
export class AppModule {}
