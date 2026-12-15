import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Member, Members } from '../../libs/dto/member/member';
import { MemberUpdate } from '../../libs/dto/member/member.update';
import { AgentsInquiry, LoginInput, MemberInput, MembersInquiry } from '../../libs/dto/member/member.input';
import { Direction, Message } from '../../libs/enums/common.enum';
import { MemberStatus, MemberType } from '../../libs/enums/member.enum';
import { AuthService } from '../auth/auth.service';
import { ViewService } from '../view/view.service';
import { ViewGroup } from '../../libs/enums/view.enum';
import { StatisticModifier, T } from '../../libs/types/common';

@Injectable()
export class MemberService {
	// Member modeli, AuthService va (9-dek) ViewService
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		private authService: AuthService,
		private viewService: ViewService,
	) {}

	// Parolni shifrlab, yangi a'zo yaratadi
	public async signup(input: MemberInput): Promise<Member> {
		input.memberPassword = await this.authService.hashPassword(input.memberPassword);
		try {
			// aggregate = ma'lumot bosqichma-bosqich o'tadigan quvur:
			// $match (filtrlash) -> $sort (saralash) -> $facet (ikki ishni bir vaqtda)
			const result = await this.memberModel.create(input);
			// TODO: Authentication via TOKEN
			result.accessToken = await this.authService.createToken(result);
			return result;
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(Message.USED_MEMBER_NICK_OR_PHONE);
		}
	}

	// Nik va parolni tekshirib, token beradi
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

		// TODO: Compare passwords
		if (!response.memberPassword) throw new InternalServerErrorException(Message.WRONG_PASSWORD);
		const isMatch = await this.authService.comparePasswords(memberPassword, response.memberPassword);
		if (!isMatch) throw new InternalServerErrorException(Message.WRONG_PASSWORD);

		response.accessToken = await this.authService.createToken(response);
		return response;
	}

	//  O'z profilini yangilash
	public async updateMember(memberId: ObjectId, input: MemberUpdate): Promise<Member> {
		const result: Member | null = await this.memberModel
			// 1-argument: kimni topish. 2-argument: nimani o'zgartirish.
			// { new: true } = yangilangan holatini qaytar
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

		// Ma'lumot o'zgargani uchun yangi token beriladi
		result.accessToken = await this.authService.createToken(result);
		return result;
	}

	// Bitta a'zoni olish va ko'rishlar sonini oshirish
	public async getMember(memberId: ObjectId, targetId: ObjectId): Promise<Member> {
		// DELETE qilinganlar chiqmaydi: faqat ACTIVE va BLOCK ($in = shulardan biri)
		const search: T = {
			_id: targetId,
			memberStatus: {
				$in: [MemberStatus.ACTIVE, MemberStatus.BLOCK],
			},
		};
		// .lean() = oddiy JS obyekt qaytaradi, shuning uchun uni o'zgartirish oson
		const targetMember = await this.memberModel.findOne(search).lean().exec();
		if (!targetMember) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		// Faqat tizimga kirgan odamning ko'rishi hisoblanadi
		if (memberId) {
			const viewInput = { memberId: memberId, viewRefId: targetId, viewGroup: ViewGroup.MEMBER };
			const newView = await this.viewService.recordView(viewInput);
			// Birinchi marta ko'rgan bo'lsa: $inc bazada sonni 1 ga oshiradi,
			// ++ esa javobdagi obyektni ham yangilaydi
			if (newView) {
				await this.memberModel.findOneAndUpdate(search, { $inc: { memberViews: 1 } }, { new: true }).exec();
				targetMember.memberViews++;
			}
			//meLiked
			//meFolllow
		}

		return targetMember;
	}

	// Agentlar ro'yxati: qidiruv, saralash, sahifalash
	public async getAgents(memberId: ObjectId, input: AgentsInquiry): Promise<Members> {
		const { text } = input.search;
		// Asosiy filtr: faqat faol agentlar
		const match: T = { memberType: MemberType.AGENT, memberStatus: MemberStatus.ACTIVE };
		// `??` = chap tomon bo'sh bo'lsa, o'ngdagi standart qiymat: eng yangilari birinchi.
		// [...] = kalit nomi o'zgaruvchidan olinadi
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		// Nik ichida qidirish. 'i' = katta-kichik harf farqsiz
		if (text) match.memberNick = { $regex: new RegExp(text, 'i') };
		console.log('match:', match);

		const result = await this.memberModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						// list: kerakli sahifa. Masalan page=2, limit=5 bo'lsa, 5 tasini o'tkazib, keyingi 5 tasini oladi
						list: [{ $skip: (input.page - 1) * input.limit }, { $limit: input.limit }],
						// metaCounter: filtrga mos umumiy son
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		console.log('result:', result);
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		return result[0];
	}

	// Admin: hamma a'zolar. Filtr bo'sh obyektdan boshlanadi
	public async getAllMembersByAdmin(input: MembersInquiry): Promise<Members> {
		const { memberStatus, memberType, text } = input.search;
		const match: T = {};
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		// Faqat yuborilgan filtrlar qo'shiladi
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

	//  Admin: status cheklovisiz istalgan a'zoni _id bo'yicha yangilaydi
	public async updateMemberByAdmin(input: MemberUpdate): Promise<Member> {
		const result: Member | null = await this.memberModel
			.findOneAndUpdate({ _id: input._id }, input, { new: true })
			.exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);
		return result;
	}
	// Member statistikasini o'zgartiruvchi universal metod.
	// Misol: agent e'lon yaratsa -> memberProperties +1, o'chirsa -> -1
	public async memberStatsEditor(input: StatisticModifier): Promise<Member> {
		const { _id, targetKey, modifier } = input;
		const member = await this.memberModel
			.findOneAndUpdate(
				{ _id: _id }, // qaysi member
				{
					// $inc — raqamni oshiradi/kamaytiradi. [targetKey] — maydon nomi dinamik.
					$inc: { [targetKey]: modifier },
				},
				{ new: true }, // yangilangan hujjatni qaytar
			)
			.exec();
		if (!member) throw new NotFoundException(Message.NO_DATA_FOUND);
		return member;
	}
}
