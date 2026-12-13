import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { View } from '../../libs/dto/view/view';
import { ViewInput } from '../../libs/dto/view/view.input';
import { T } from '../../libs/types/common';

@Injectable()
export class ViewService {
	// View kolleksiyasi bilan ishlaydigan model
	constructor(@InjectModel('View') private readonly viewModel: Model<View>) {}

	// Ko'rishni yozib qo'yadi
	public async recordView(input: ViewInput): Promise<View | null> {
		// Avval: bu odam buni oldin ko'rganmi?
		const viewExist = await this.checkViewExistence(input);
		// Ko'rmagan bo'lsa yangi yozuv yaratadi, ko'rgan bo'lsa null qaytaradi
		if (!viewExist) {
			console.log('- New View Insert -');
			return await this.viewModel.create(input);
		} else return null;
	}

	// `private` = faqat shu klass ichida ishlatiladi
	private async checkViewExistence(input: ViewInput): Promise<View | null> {
		const { memberId, viewRefId } = input;
		// Kim + nimani: shu juftlik bo'yicha qidiriladi
		const search: T = { memberId: memberId, viewRefId: viewRefId };
		return await this.viewModel.findOne(search).exec();
	}
}
