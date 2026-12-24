import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Member, Members } from '../../libs/dto/member/member.js';
import { MemberUpdate } from '../../libs/dto/member/member.update.js';
import { AgentsInquiry, LoginInput, MemberInput, MembersInquiry } from '../../libs/dto/member/member.input.js';
import { Direction, Message } from '../../libs/enums/common.enum.js';
import { MemberStatus, MemberType } from '../../libs/enums/member.enum.js';
import { AuthService } from '../auth/auth.service.js';
import { ViewService } from '../view/view.service.js';
import { ViewGroup } from '../../libs/enums/view.enum.js';
import { StatisticModifier, T } from '../../libs/types/common.js';
import { LikeInput } from '../../libs/dto/like/like.input.js';
import { LikeGroup } from '../../libs/enums/like.enum.js';
import { LikeService } from '../like/like.service.js';
import { Follower, Following, MeFollowed } from '../../libs/dto/follow/follow.js';
import { lookupAuthMemberLiked } from '../../libs/config.js';

@Injectable()
export class MemberService {
	// A'zolar modeli, autentifikatsiya va ko'rishlar bilan ishlovchi servislar.
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		// Profilni so'rayotgan a'zo bilan target profil orasidagi obunani tekshiradi.
		@InjectModel('Follow') private readonly followModel: Model<Follower | Following>,
		private authService: AuthService,
		private viewService: ViewService,
		private likeService: LikeService,
	) {}

	// Parolni xeshlab, yangi a'zo yozuvini yaratadi.
	public async signup(input: MemberInput): Promise<Member> {
		input.memberPassword = await this.authService.hashPassword(input.memberPassword);
		try {
			const result = await this.memberModel.create(input);
			result.accessToken = await this.authService.createToken(result);
			return result;
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(Message.USED_MEMBER_NICK_OR_PHONE);
		}
	}

	// Login ma'lumotlarini tekshiradi va muvaffaqiyatli bo'lsa token qaytaradi.
	public async login(input: LoginInput): Promise<Member> {
		const { memberNick, memberPassword } = input;
		const response: Member | null = await this.memberModel
			.findOne({ memberNick: memberNick })
			.select('+memberPassword')
			.exec();

		if (!response || response.memberStatus === MemberStatus.DELETE) {
			throw new InternalServerErrorException(Message.NO_MEMBER_NICK);
		} else if (response.memberStatus === MemberStatus.BLOCK) {
			throw new InternalServerErrorException(Message.BLOCKED_USER);
		}

		if (!response.memberPassword) throw new InternalServerErrorException(Message.WRONG_PASSWORD);
		const isMatch = await this.authService.comparePasswords(memberPassword, response.memberPassword);
		if (!isMatch) throw new InternalServerErrorException(Message.WRONG_PASSWORD);

		response.accessToken = await this.authService.createToken(response);
		return response;
	}

	// Faqat tizimga kirgan a'zoning o'z profilini yangilaydi.
	public async updateMember(memberId: ObjectId, input: MemberUpdate): Promise<Member> {
		const result: Member | null = await this.memberModel
			.findOneAndUpdate(
				{
					_id: memberId,
					memberStatus: MemberStatus.ACTIVE,
				},
				input,
				{ new: true },
			)
			.exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

		// Yangilangan profil ma'lumotlarini token ichida ham aks ettiramiz.
		result.accessToken = await this.authService.createToken(result);
		return result;
	}

	// A'zo profilini qaytaradi va yangi ko'rishni hisoblaydi.
	public async getMember(memberId: ObjectId | null, targetId: ObjectId): Promise<Member> {
		// O'chirilgan a'zolar ko'rsatilmaydi; faol va bloklangan profillar ko'rinishi mumkin.
		const search: T = {
			_id: targetId,
			memberStatus: {
				$in: [MemberStatus.ACTIVE, MemberStatus.BLOCK],
			},
		};
		const targetMember = await this.memberModel.findOne(search).lean().exec();
		if (!targetMember) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		// Profilni ko'rayotgan loginli a'zo uchun layk va follow holatini javobga qo'shamiz.
		// Mehmon uchun bu maydonlar bo'sh massiv bo'ladi.
		targetMember.meLiked = memberId
			? await this.likeService.checkLikeExistence({ memberId, likeRefId: targetId, likeGroup: LikeGroup.MEMBER })
			: [];
		targetMember.meFollowed = memberId ? await this.checkSubscription(memberId, targetId) : [];

		// Mehmonning ko'rishi emas, faqat tizimga kirgan a'zoning ko'rishi hisoblanadi.
		if (memberId) {
			const viewInput = { memberId: memberId, viewRefId: targetId, viewGroup: ViewGroup.MEMBER };
			const newView = await this.viewService.recordView(viewInput);
			if (newView) {
				await this.memberModel.findOneAndUpdate(search, { $inc: { memberViews: 1 } }, { new: true }).exec();
				targetMember.memberViews++;
			}
		}

		return targetMember;
	}

	// Faol agentlarni qidiruv, saralash va sahifalash bilan qaytaradi.
	public async getAgents(memberId: ObjectId, input: AgentsInquiry): Promise<Members> {
		const { text } = input.search;
		// Ro'yxatga faqat faol agentlar kiradi.
		const match: T = { memberType: MemberType.AGENT, memberStatus: MemberStatus.ACTIVE };
		// Saralash mezoni berilmasa, eng yangi agentlar avval chiqadi.
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		// Nik bo'yicha qidiruvda katta-kichik harf farqi hisobga olinmaydi.
		if (text) match.memberNick = { $regex: new RegExp(text, 'i') };
		console.log('match:', match);

		const result = await this.memberModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						// list so'ralgan sahifadagi agentlarni qaytaradi.
						list: [{ $skip: (input.page - 1) * input.limit }, { $limit: input.limit }, lookupAuthMemberLiked(memberId)],
						// metaCounter sahifalash uchun mos kelgan jami sonni hisoblaydi.
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		console.log('result:', result);
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		return result[0];
	}
	public async likeTargetMember(memberId: ObjectId, likeRefId: ObjectId): Promise<Member> {
		// Layk maqsadi mavjud va faol a'zo ekanini tekshiramiz.
		const target = await this.memberModel.findOne({ _id: likeRefId, memberStatus: MemberStatus.ACTIVE }).exec();
		if (!target) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		const input: LikeInput = {
			memberId: memberId,
			likeRefId: likeRefId,
			likeGroup: LikeGroup.MEMBER,
		};

		// Shu a'zoga avvalgi laykni qo'shadi yoki bekor qilib, hisoblagich o'zgarishini qaytaradi.
		const modifier: number = await this.likeService.toggleLike(input);

		// Qaytgan +1/-1 bilan maqsad a'zoning layklar sonini yangilaymiz.
		const result = await this.memberStatsEditor({ _id: likeRefId, targetKey: 'memberLikes', modifier: modifier });

		if (!result) throw new InternalServerErrorException(Message.SOMETHING_WENT_WRONG);
		return result;
	}

	// Administrator uchun a'zolarni berilgan filtrlar bilan qidiradi.
	public async getAllMembersByAdmin(input: MembersInquiry): Promise<Members> {
		const { memberStatus, memberType, text } = input.search;
		const match: T = {};
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		// So'rovda berilgan filtrlarni qidiruv shartiga qo'shamiz.
		if (memberStatus) match.memberStatus = memberStatus;
		if (memberType) match.memberType = memberType;
		if (text) match.memberNick = { $regex: new RegExp(text, 'i') };
		console.log('match:', match);

		const result = await this.memberModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						list: [{ $skip: (input.page - 1) * input.limit }, { $limit: input.limit }],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		return result[0];
	}

	// Administrator a'zoni holatidan qat'i nazar identifikatori orqali yangilaydi.
	public async updateMemberByAdmin(input: MemberUpdate): Promise<Member> {
		const result: Member | null = await this.memberModel
			.findOneAndUpdate({ _id: input._id }, input, { new: true })
			.exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);
		return result;
	}
	// Ko'rsatilgan statistik maydonni berilgan miqdorga oshiradi yoki kamaytiradi.
	public async memberStatsEditor(input: StatisticModifier): Promise<Member> {
		const { _id, targetKey, modifier } = input;
		const member = await this.memberModel
			.findOneAndUpdate(
				{ _id },
				{
					$inc: { [targetKey]: modifier },
				},
				{ new: true },
			)
			.exec();
		if (!member) throw new NotFoundException(Message.NO_DATA_FOUND);
		return member;
	}

	public async checkSubscription(followerId: ObjectId, followingId: ObjectId): Promise<MeFollowed[]> {
		// A'zolar orasida follow hujjati bo'lsa, GraphQL uchun myFollowing=true yozuvini qaytaramiz.
		// exists() mos hujjat bor-yo'qligini tekshiradi va to'liq hujjatni yuklamaydi.
		const exists = await this.followModel.exists({ followerId, followingId }).exec();
		return exists ? [{ followerId, followingId, myFollowing: true }] : [];
	}
}
