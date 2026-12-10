import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common'; // YANGI: metodga guard ulash uchun
import { MemberService } from './member.service';
import { AuthGuard } from '../auth/guards/auth.guard'; // YANGI
import { AuthMember } from '../auth/decorators/authMember.decorator'; // YANGI
import type { ObjectId } from 'mongoose'; // YANGI
import { Roles } from '../auth/decorators/roles.decorator'; // YANGI
import { RolesGuard } from '../auth/guards/roles.guard'; // YANGI
import { MemberType } from '../../libs/enums/member.enum'; // YANGI: USER | AGENT | ADMIN
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input';
import { Member } from '../../libs/dto/member/member';

@Resolver()
export class MemberResolver {
	constructor(private readonly memberService: MemberService) {}

	// ===== OCHIQ (token shart emas) =====
	@Mutation(() => Member)
	public async signup(@Args('input') input: MemberInput): Promise<Member> {
		console.log('Mutation: signup');
		console.log('input:', input);
		return this.memberService.signup(input);
	}

	@Mutation(() => Member)
	public async login(@Args('input') input: LoginInput): Promise<Member> {
		console.log('Mutation: login');
		return this.memberService.login(input);
	}

	// ===== FAQAT LOGIN QILGANLAR (AuthGuard) =====
	@UseGuards(AuthGuard) // token bo'lmasa bu metodga yetib kelmaydi
	@Mutation(() => String)
	// @AuthMember('_id'): token egasining faqat _id sini olib beradi
	public async updateMember(@AuthMember('_id') memberId: ObjectId): Promise<string> {
		console.log('Mutation: updateMember', memberId);
		return this.memberService.updateMember();
	}

	// Test uchun yozilgan query: token ishlayaptimi yoki yo'qmi, shuni tekshiradi
	@UseGuards(AuthGuard)
	@Query(() => String)
	public async checkAuth(@AuthMember('memberNick') memberNick: string): Promise<string> {
		console.log('Query: checkAuth');
		console.log('memberNick:', memberNick);
		return `Hi ${memberNick}`;
	}

	// ===== FAQAT USER yoki AGENT (RolesGuard) =====
	@Roles(MemberType.USER, MemberType.AGENT) // 1) qaysi rollarga ruxsat borligini belgilaymiz
	@UseGuards(RolesGuard) // 2) RolesGuard shu ro'yxatni tekshiradi
	@Query(() => String)
	public async checkAuthRoles(@AuthMember() authMember: Member): Promise<string> {
		console.log('Query: checkAuthRoles');
		return `Hi ${authMember.memberNick}, you are ${authMember.memberType} (memberId: ${authMember._id})`;
	}

	// Hozircha ochiq
	@Query(() => String)
	public async getMember(): Promise<string> {
		console.log('Query: getMember');
		return this.memberService.getMember();
	}

	/** ADMIN **/

	// ===== FAQAT ADMIN =====
	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => String)
	public async getAllMembersByAdmin(@AuthMember() authMember: Member): Promise<string> {
		console.log('authMember.memberType:', authMember.memberType);
		return this.memberService.getAllMembersByAdmin();
	}

	// Authorization: ADMIN
	// (guard hali qo'yilmagan, keyingi darslarda qo'shiladi)
	@Mutation(() => String)
	public async updateMemberByAdmin(): Promise<string> {
		console.log('Mutation: updateMemberByAdmin');
		return this.memberService.updateMemberByAdmin();
	}
}
