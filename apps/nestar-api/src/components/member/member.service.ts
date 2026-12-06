import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member } from '../../libs/dto/member/member';
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input';
import { Message } from '../../libs/enums/common.enum';
import { MemberStatus } from '../../libs/enums/member.enum';

@Injectable()
export class MemberService {
	// Model<Member>: model endi aniq turga ega
	constructor(@InjectModel('Member') private readonly memberModel: Model<Member>) {}

	public async signup(input: MemberInput): Promise<Member> {
		// TODO = keyin qilinadigan ish
		// TODO: Hash password
		try {
			// create: MongoDB'ga yangi hujjat yozadi
			const result = await this.memberModel.create(input);
			// TODO: Authentication via TOKEN
			return result;
		} catch (err) {
			console.log('Error, Service.model:', err);
			// masalan, nick yoki telefon band bo'lsa (unique) shu yerga tushadi
			throw new BadRequestException(err);
		}
	}

	public async login(input: LoginInput): Promise<Member> {
		// destructuring: input ichidan ikki qiymatni ajratib olamiz
		const { memberNick, memberPassword } = input;
		const response: Member | null = await this.memberModel
			// nick bo'yicha bitta a'zoni qidiramiz
			.findOne({ memberNick: memberNick })
			// schema'da select: false, shuning uchun parolni ataylab so'raymiz
			.select('+memberPassword')
			// so'rovni bajaradi
			.exec();

		// topilmasa yoki o'chirilgan bo'lsa
		if (!response || response.memberStatus === MemberStatus.DELETE) {
			throw new InternalServerErrorException(Message.NO_MEMBER_NICK);
			// bloklangan bo'lsa
		} else if (response.memberStatus === MemberStatus.BLOCK) {
			throw new InternalServerErrorException(Message.BLOCKED_USER);
		}

		// TODO: Compare passwords
		// === ikki parolni to'g'ridan-to'g'ri solishtiradi (hozircha hash yo'q)
		const isMatch = memberPassword === response.memberPassword;
		if (!isMatch) throw new InternalServerErrorException(Message.WRONG_PASSWORD);

		// hammasi to'g'ri: a'zo ma'lumotini qaytaramiz
		return response;
	}

	public async updateMember(): Promise<string> {
		return 'updateMember executed!';
	}

	public async getMember(): Promise<string> {
		return 'getMember executed!';
	}
}
