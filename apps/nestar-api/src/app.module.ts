import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver } from '@nestjs/apollo';
import { AppResolver } from './app.resolver';
import { ComponentsModule } from './components/components.module';
import { DatabaseModule } from './database/database.module';
// T - "istalgan kalitli obyekt" tipi (libs/types/common.ts)
import { T } from './libs/types/common';
import { SocketModule } from './socket/socket.module';

@Module({
	imports: [
		// .env faylini o'qiydi
		ConfigModule.forRoot(),
		GraphQLModule.forRoot({
			// GraphQL server sifatida Apollo
			driver: ApolloDriver,
			// brauzerda sinash oynasi
			playground: true,
			uploads: false,
			// schema kodimizdan avtomatik yasaladi
			autoSchemaFile: true,
			// BUGUN: global error handling
			formatError: (error: T) => {
				// katta xato obyektidan faqat keraklisini olamiz
				const graphQLFormattedError = {
					// ?. - qiymat yo'q bo'lsa, dastur qulamaydi, undefined qaytadi
					code: error?.extensions?.code,
					// || - birinchisi bo'sh bo'lsa, keyingisini oladi
					message:
						error?.extensions?.exception?.response?.message || error?.extensions?.response?.message || error?.message,
				};
				console.log('GRAPHQL GLOBAL ERR:', graphQLFormattedError);
				// client aynan shuni ko'radi
				return graphQLFormattedError;
			},
		}),
		ComponentsModule,
		DatabaseModule,
		SocketModule,
	],
	controllers: [AppController],
	providers: [AppService, AppResolver],
})
export class AppModule {}
