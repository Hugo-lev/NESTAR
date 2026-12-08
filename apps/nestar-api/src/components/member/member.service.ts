// tayyor xato klasslari: BadRequest = 400, InternalServerError = 500
import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member } from '../../libs/dto/member/member';
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input';
import { Message } from '../../libs/enums/common.enum';
import { MemberStatus } from '../../libs/enums/member.enum';

@Injectable()
export class MemberService {
	// MongoDB dagi Member modelini ulab olamiz
	constructor(@InjectModel('Member') private readonly memberModel: Model<Member>) {}

	public async signup(input: MemberInput): Promise<Member> {
		// TODO: Hash password
		try {
			// databasega yangi a'zo yozamiz
			const result = await this.memberModel.create(input);
			// TODO: Authentication via TOKEN
			return result;
		} catch (err: any) {
			// asl sabab terminalda qoladi (dasturchi uchun)
			console.log('Error, Service.model:', err.message);
			// BUGUN: clientga tushunarli xabar
			throw new BadRequestException(Message.NO_MEMBER_NICK);
		}
	}

	public async login(input: LoginInput): Promise<Member> {
		// destructuring: obyektdan ikkita qiymatni ajratamiz
		const { memberNick, memberPassword } = input;
		const response: Member | null = await this.memberModel
			.findOne({ memberNick: memberNick })
			// parol odatda yashirin, + bilan ataylab so'raymiz
			.select('+memberPassword')
			.exec();

		// topilmadi yoki o'chirilgan
		if (!response || response.memberStatus === MemberStatus.DELETE) {
			throw new InternalServerErrorException(Message.NO_MEMBER_NICK);
		} else if (response.memberStatus === MemberStatus.BLOCK) {
			throw new InternalServerErrorException(Message.BLOCKED_USER);
		}

		// TODO: Compare passwords
		const isMatch = memberPassword === response.memberPassword;
		if (!isMatch) throw new InternalServerErrorException(Message.WRONG_PASSWORD);

		return response;
	}

	// hozircha vaqtinchalik javoblar
	public async updateMember(): Promise<string> {
		return 'updateMember executed!';
	}

	public async getMember(): Promise<string> {
		return 'getMember executed!';
	}
}
