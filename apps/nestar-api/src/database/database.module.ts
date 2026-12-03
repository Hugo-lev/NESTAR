import { Module } from '@nestjs/common';
import { InjectConnection, MongooseModule } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';

// MongoDB ulanishini boshqaruvchi modul
@Module({
	imports: [
		// Muhitga (production/development) qarab MongoDB URI ni ulash
		MongooseModule.forRootAsync({
			useFactory: () => ({
				uri: process.env.NODE_ENV === 'production' ? process.env.MONGO_PROD : process.env.MONGO_DEV,
			}),
		}),
	],
	exports: [MongooseModule],
})
export class DatabaseModule {
	// Ilova ishga tushganda baza ulanish holatini konsolga chiqarish
	constructor(@InjectConnection() private readonly connection: Connection) {
		if (connection.readyState === 1) {
			console.log(`MongoDB is connected into ${process.env.NODE_ENV === 'production' ? 'production' : 'development'} db`);
		} else {
			console.log('DB is not connected!');
		}
	}
}
