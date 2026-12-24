import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { ObjectId } from 'mongoose';
import { Like, MeLiked } from '../../libs/dto/like/like.js';
import { LikeInput } from '../../libs/dto/like/like.input.js';
import { T } from '../../libs/types/common.js';
import { Message } from '../../libs/enums/common.enum.js';
import { OrdinaryInquiry } from '../../libs/dto/property/property.input.js';
import { Properties } from '../../libs/dto/property/property.js';
import { LikeGroup } from '../../libs/enums/like.enum.js';
import { lookupFavorite } from '../../libs/config.js';

@Injectable()
export class LikeService {
	// Like modelini Mongoose orqali olish: barcha layk yozuvlari shu kolleksiyada saqlanadi.
	constructor(@InjectModel('Like') private readonly likeModel: Model<Like>) {}

	/**
	 * Layk holatini almashtiradi: mavjud laykni o'chiradi yoki yangisini yaratadi.
	 * Qaytgan +1/-1 qiymat maqsad obyektning layklar hisoblagichini yangilashga uzatiladi.
	 */
	public async toggleLike(input: LikeInput): Promise<number> {
		// A'zo, obyekt turi va obyekt ID birgalikda layk yozuvini yagona aniqlaydi.
		const search: T = { memberId: input.memberId, likeGroup: input.likeGroup, likeRefId: input.likeRefId },
			exist = await this.likeModel.findOne(search).exec();
		// Statistika hisoblagichiga qaytariladigan o'zgarish: yangi layk +1, bekor qilish -1.
		let modifier = 1;

		if (exist) {
			// Oldin like bosgan -> endi bekor qilamiz (unlike)
			await this.likeModel.findOneAndDelete(search).exec();
			modifier = -1;
		} else {
			// Like yo'q edi -> yangi hujjat yaratamiz
			try {
				await this.likeModel.create(input);
			} catch (err: any) {
				console.log('Error, Service.model:', err.message);
				throw new BadRequestException(Message.CREATE_FAILED);
			}
		}

		console.log(`- Like modifier ${modifier} -`);
		return modifier;
	}

	/**
	 * Uchala ID/tur qiymati bo'yicha a'zoning layk yozuvini tekshiradi.
	 * Topilsa `myFavorite: true` elementi, topilmasa bo'sh massiv qaytariladi.
	 */
	public async checkLikeExistence(input: LikeInput): Promise<MeLiked[]> {
		const { memberId, likeGroup, likeRefId } = input;
		const result = await this.likeModel.findOne({ memberId, likeGroup, likeRefId }).exec();
		// GraphQL maydoni massiv bo'lgani uchun bor holatda bitta belgi, yo'q holatda bo'sh massiv beriladi.
		return result ? [{ memberId: memberId, likeRefId: likeRefId, myFavorite: true }] : [];
	}

	public async getFavoriteProperties(memberId: ObjectId, input: OrdinaryInquiry): Promise<Properties> {
		const { page, limit } = input;
		const match: T = { likeGroup: LikeGroup.PROPERTY, memberId: memberId };

		const data: T = await this.likeModel
			.aggregate([
				{ $match: match },
				{ $sort: { updatedAt: -1 } },
				{
					$lookup: {
						from: 'properties',
						localField: 'likeRefId',
						foreignField: '_id',
						as: 'favoriteProperty',
					},
				},
				{ $unwind: '$favoriteProperty' },
				{
					$facet: {
						list: [
							{ $skip: (page - 1) * limit },
							{ $limit: limit },
							lookupFavorite,
							{ $unwind: '$favoriteProperty.memberData' },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();

		const result: Properties = { list: [], metaCounter: data[0].metaCounter };
		result.list = data[0].list.map((ele: T) => ele.favoriteProperty);

		return result;
	}
}
