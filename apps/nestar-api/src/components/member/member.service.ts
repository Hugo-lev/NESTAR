import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member } from '../../libs/dto/member/member';
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input';
import { Message } from '../../libs/enums/common.enum';
import { MemberStatus } from '../../libs/enums/member.enum';
import { AuthService } from '../auth/auth.service'; // YANGI

@Injectable()
export class MemberService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>, // MongoDB'dagi members kolleksiyasi
		private authService: AuthService, // YANGI: hash va token uchun
	) {}

	// ===== SIGNUP =====
	public async signup(input: MemberInput): Promise<Member> {
		// YANGI: bazaga yozishdan OLDIN parolni hash qilamiz (oldin bu yerda "TODO: Hash password" turardi)
		input.memberPassword = await this.authService.hashPassword(input.memberPassword);
		try {
			const result = await this.memberModel.create(input); // bazaga yangi member yoziladi
			// TODO: Authentication via TOKEN
			// YANGI: ro'yxatdan o'tgan foydalanuvchiga darhol token beramiz
			result.accessToken = await this.authService.createToken(result);
			return result;
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			// memberNick yoki memberPhone unique bo'lgani uchun, takrorlansa xato beramiz
			throw new BadRequestException(Message.USED_MEMBER_NICK_OR_PHONE);
		}
	}

	// ===== LOGIN =====
	public async login(input: LoginInput): Promise<Member> {
		const { memberNick, memberPassword } = input;
		const response: Member | null = await this.memberModel
			.findOne({ memberNick: memberNick })
			.select('+memberPassword') // schema'da parol yashirin (select:false), shuning uchun alohida so'raymiz
			.exec();

		// Foydalanuvchi yo'q yoki o'chirilgan bo'lsa
		if (!response || response.memberStatus === MemberStatus.DELETE) {
			throw new InternalServerErrorException(Message.NO_MEMBER_NICK);
		} else if (response.memberStatus === MemberStatus.BLOCK) {
			// bloklangan bo'lsa
			throw new InternalServerErrorException(Message.BLOCKED_USER);
		}

		// TODO: Compare passwords
		// YANGI: oldin `memberPassword === response.memberPassword` edi (oddiy matnni solishtirish).
		// Endi bazadagi parol hash bo'lgani uchun bcrypt orqali solishtiramiz
		if (!response.memberPassword) throw new InternalServerErrorException(Message.WRONG_PASSWORD);
		const isMatch = await this.authService.comparePasswords(memberPassword, response.memberPassword);
		if (!isMatch) throw new InternalServerErrorException(Message.WRONG_PASSWORD);

		// YANGI: parol to'g'ri bo'lsa, token yaratib javobga qo'shamiz
		response.accessToken = await this.authService.createToken(response);
		return response;
	}

	public async updateMember(): Promise<string> {
		return 'updateMember executed!';
	}

	public async getMember(): Promise<string> {
		return 'getMember executed!';
	}
}
