import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ViewService } from './view.service';
import { ViewResolver } from './view.resolver';
import ViewSchema from '../../schema/View.model';

@Module({
	// 'View' modelini bazaga ulaydi
	imports: [MongooseModule.forFeature([{ name: 'View', schema: ViewSchema }])],
	// Shu modulning ishchi klasslari
	providers: [ViewService, ViewResolver],
	// Boshqa modullar (MemberModule) ViewService'ni ishlata olishi uchun
	exports: [ViewService],
})
export class ViewModule {}
