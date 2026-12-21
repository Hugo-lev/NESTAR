import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Like, MeLiked } from '../../libs/dto/like/like.js';
import { LikeInput } from '../../libs/dto/like/like.input.js';
import { T } from '../../libs/types/common.js';
import { Message } from '../../libs/enums/common.enum.js';

@Injectable()
export class LikeService {
	constructor(@InjectModel('Like') private readonly likeModel: Model<Like>) {}

	/**
	 * LIKE TOGGLE
	 * Qaytaradi: +1 (like qo'shildi) yoki -1 (like olib tashlandi).
	 * Bu son keyin statistikani yangilash uchun ishlatiladi.
	 */
	public async toggleLike(input: LikeInput): Promise<number> {
		// Qidiruv sharti: shu member shu obyektni oldin like qilganmi?
		const search: T = { memberId: input.memberId, likeGroup: input.likeGroup, likeRefId: input.likeRefId },
			exist = await this.likeModel.findOne(search).exec();
		let modifier = 1; // odatiy holat: yangi like -> +1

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
	 * meLiked: "men bu obyektni like qilganmanmi?" degan savolga javob.
	 * Massiv qaytaradi: like bor bo'lsa 1 ta element, yo'q bo'lsa bo'sh massiv.
	 * Frontend `meLiked[0]?.myFavorite` orqali yurakchani to'ldiradi.
	 */
	public async checkLikeExistence(input: LikeInput): Promise<MeLiked[]> {
		const { memberId, likeGroup, likeRefId } = input;
		const result = await this.likeModel.findOne({ memberId, likeGroup, likeRefId }).exec();
		return result ? [{ memberId: memberId, likeRefId: likeRefId, myFavorite: true }] : [];
	}
}
