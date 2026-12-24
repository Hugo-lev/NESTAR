import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Follower, Followers, Following, Followings } from '../../libs/dto/follow/follow.js';
import { FollowInquiry } from '../../libs/dto/follow/follow.input.js';
import { Direction, Message } from '../../libs/enums/common.enum.js';
import { MemberStatus } from '../../libs/enums/member.enum.js';
import { T } from '../../libs/types/common.js';
import {
	lookupAuthMemberFollowed,
	lookupAuthMemberLiked,
	lookupFollowerData,
	lookupFollowingData,
} from '../../libs/config.js';
import { MemberService } from '../member/member.service.js';

@Injectable()
export class FollowService {
	// Follow model yozuvlarni saqlaydi; MemberService profil hisoblagichlarini yangilaydi.
	constructor(
		@InjectModel('Follow') private readonly followModel: Model<Follower | Following>,
		private readonly memberService: MemberService,
	) {}

	public async subscribe(followerId: ObjectId, followingId: ObjectId): Promise<Follower> {
		// O'z profiliga obuna bo'lish mantiqan mumkin emas.
		if (followerId.toString() === followingId.toString()) {
			throw new BadRequestException(Message.SELF_SUBSCRIPTION_DENIED);
		}

		// Faqat mavjud va faol profilga obuna bo'lishga ruxsat beriladi.
		const target = await this.memberService.getMember(null, followingId);
		if (target.memberStatus !== MemberStatus.ACTIVE) throw new BadRequestException(Message.NOT_ALLOWED_REQUEST);

		// Yangi follow hujjati keyinchalik follower/following ro'yxatida ishlatiladi.
		let result: Follower;
		try {
			result = await this.followModel.create({ followerId, followingId });
		} catch {
			throw new BadRequestException(Message.CREATE_FAILED);
		}

		// Obuna yozilgach, ikkala a'zoning tegishli statistik sonini bittaga oshiramiz.
		await this.memberService.memberStatsEditor({ _id: followerId, targetKey: 'memberFollowings', modifier: 1 });
		await this.memberService.memberStatsEditor({ _id: followingId, targetKey: 'memberFollowers', modifier: 1 });
		return result;
	}

	public async unsubscribe(followerId: ObjectId, followingId: ObjectId): Promise<Follower> {
		// Faqat shu juftlikka tegishli yozuvni o'chiradi; topilmasa bekor qilish xato qaytaradi.
		const result = await this.followModel.findOneAndDelete({ followerId, followingId }).exec();
		if (!result) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		// Obuna yozuvi o'chgach, obuna bergan va qabul qilgan a'zolarning sonini kamaytiramiz.
		await this.memberService.memberStatsEditor({ _id: followerId, targetKey: 'memberFollowings', modifier: -1 });
		await this.memberService.memberStatsEditor({ _id: followingId, targetKey: 'memberFollowers', modifier: -1 });
		return result;
	}

	public async getMemberFollowings(memberId: ObjectId, input: FollowInquiry): Promise<Followings> {
		const { page, limit, search } = input;
		if (!search?.followerId) throw new BadRequestException(Message.BAD_REQUEST);
		// Qaysi a'zoning following ro'yxati so'ralayotganini tekshirib, umumiy queryga uzatadi.
		return this.queryFollowings(memberId, { followerId: search.followerId }, page, limit);
	}

	public async getMemberFollowers(memberId: ObjectId, input: FollowInquiry): Promise<Followers> {
		const { page, limit, search } = input;
		if (!search?.followingId) throw new BadRequestException(Message.BAD_REQUEST);
		// Qaysi profilning followers ro'yxati olinayotganini tekshirib, umumiy queryga uzatadi.
		return this.queryFollowers(memberId, { followingId: search.followingId }, page, limit);
	}

	private async queryFollowings(memberId: ObjectId, match: T, page: number, limit: number): Promise<Followings> {
		// Mos yozuvlarni topib, yangilarini avval chiqaradi; facet ro'yxat va jami sonni birga hisoblaydi.
		const result = await this.followModel
			.aggregate([
				// followerId bo'yicha shu a'zoning obuna yozuvlarini tanlaydi.
				{ $match: match },
				// Eng so'nggi obunalarni avval ko'rsatadi.
				{ $sort: { createdAt: Direction.DESC } },
				// Natijalar ro'yxati va filtrga mos jami sonni parallel hisoblaydi.
				{
					$facet: {
						list: [
							// Sahifadan oldingi yozuvlarni o'tkazib yuborib, so'ralgan sonni oladi.
							{ $skip: (page - 1) * limit },
							{ $limit: limit },
							lookupAuthMemberLiked(memberId, '$followingId'),
							lookupAuthMemberFollowed({ followerId: memberId, followingId: '$followingId' }),
							// Har bir follow yozuviga kuzatilayotgan a'zoning profilini qo'shib beradi.
							lookupFollowingData,
							// Lookup massivini bitta profil obyektiga aylantiradi.
							{ $unwind: '$followingData' },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result[0];
	}

	private async queryFollowers(memberId: ObjectId, match: T, page: number, limit: number): Promise<Followers> {
		// Followers ro'yxati ham sahifalanadi va har bir yozuvga follower profili biriktiriladi.
		const result = await this.followModel
			.aggregate([
				// followingId bo'yicha profilga obuna bo'lganlarni tanlaydi.
				{ $match: match },
				// Yangi obunachilarni avval chiqaradi.
				{ $sort: { createdAt: Direction.DESC } },
				// Sahifalangan ro'yxat bilan jami sonni bitta queryda qaytaradi.
				{
					$facet: {
						list: [
							// Sahifadan oldingi yozuvlarni o'tkazib yuborib, so'ralgan sonni oladi.
							{ $skip: (page - 1) * limit },
							{ $limit: limit },
							lookupAuthMemberLiked(memberId, '$followerId'),
							lookupAuthMemberFollowed({ followerId: memberId, followingId: '$followerId' }),
							// Obuna bo'lgan a'zoni members kolleksiyasidan topadi.
							lookupFollowerData,
							// Lookup qaytargan massivdan profil obyektini ajratadi.
							{ $unwind: '$followerData' },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result[0];
	}
}
