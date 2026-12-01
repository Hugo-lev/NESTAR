// ============================================================
// app.module.ts — ILDIZ MODUL (butun ilovaning "bosh xonasi")
// ============================================================
// NestJS'da modul = bir-biriga aloqador qismlarni (controller, service,
// resolver va boshqa modullarni) bir joyga yig'ib turuvchi "quti".
// AppModule — eng katta quti: boshqa hamma modullar shunga ulanadi.

import { Module } from '@nestjs/common';

// ConfigModule — .env faylidagi sozlamalarni o'qib beradi (PORT_API kabi).
import { ConfigModule } from '@nestjs/config';

// GraphQLModule — ilovaga GraphQL imkoniyatini qo'shadi.
import { GraphQLModule } from '@nestjs/graphql';

// ApolloDriver — GraphQL'ni "yurituvchi dvigatel" (Apollo Server).
// ApolloDriverConfig — shu dvigatel sozlamalarining TypeScript turi,
// u bizga to'g'ri sozlama nomlarini taklif qilib turadi.
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';

// Observe — loyihangizdagi kuzatuv (monitoring) paketi. Dastlabki shablondan.
import { createObserveModule } from '@nestjs/observe';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AppResolver } from './app.resolver.js';
import { ComponentsModule } from './components/components.module.js';
import { DatabaseModule } from './database/database.module.js';

// Observe modulini yaratamiz va ikkita qismini tashqariga chiqaramiz:
//   ObserveModule     — quyida `imports` ichiga qo'shiladi
//   ObserveInstrument — main.ts'da NestFactory.create()'ga beriladi
export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
	// imports — shu modul ishlatadigan boshqa modullar ro'yxati.
	imports: [
		// 1) .env faylini o'qiydi. Bir marta chaqirilsa, process.env to'ladi.
		ConfigModule.forRoot(),

		// 2) Kuzatuv: tracing, loglar, xatolar telemetriyasi.
		//    Ro'yxatdan o'tish: https://observe.nestjs.com, so'ng
		//    `npx @nestjs/observe link` buyrug'i kalitlarni .env'ga yozadi.
		ObserveModule.forRoot({
			appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
			appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
			serviceId: 'nestar',
		}),

		// 3) GraphQL sozlamasi.
		GraphQLModule.forRoot<ApolloDriverConfig>({
			// Qaysi dvigatel ishlaydi — Apollo.
			driver: ApolloDriver,

			// GraphiQL — brauzerda so'rovlarni qo'lda sinab ko'radigan oyna
			// (http://localhost:3000/graphql). Eski loyihada bu `playground: true`
			// edi; yangi @nestjs/graphql'da Playground olib tashlangan, o'rniga
			// GraphiQL keldi.
			graphiql: true,

			// autoSchemaFile: true — "code-first" usul. Siz sxemani (.graphql fayl)
			// qo'lda yozmaysiz: TypeScript kodingizdagi dekoratorlar (@Query,
			// @ObjectType ...) asosida sxema xotirada avtomatik quriladi.
			autoSchemaFile: true,
		}),

		// 4) Loyihaning biznes qismlari (member, property) — components papkasida.
		ComponentsModule,

		// 5) Ma'lumotlar bazasi moduli (keyinchalik MongoDB shu yerda ulanadi).
		DatabaseModule,
	],

	// controllers — HTTP so'rovlarni (GET /, POST /...) qabul qiluvchi sinflar.
	controllers: [AppController],

	// providers — boshqa sinflarga "inject" qilinadigan xizmatlar.
	// AppResolver — GraphQL so'rovlarini qabul qiladigan sinf
	// (controller'ning GraphQL'dagi ekvivalenti).
	providers: [AppService, AppResolver],
})
export class AppModule {}
