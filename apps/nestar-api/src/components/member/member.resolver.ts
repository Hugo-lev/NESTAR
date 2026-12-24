import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { BadRequestException, UseGuards } from '@nestjs/common';
import { MemberService } from './member.service.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { AuthMember } from '../auth/decorators/authMember.decorator.js';
import type { ObjectId } from 'mongoose';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { WithoutGuard } from '../auth/guards/without.guard.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { AgentsInquiry, LoginInput, MemberInput, MembersInquiry } from '../../libs/dto/member/member.input.js';
import { Member, Members } from '../../libs/dto/member/member.js';
import { MemberUpdate } from '../../libs/dto/member/member.update.js';
import { getSerialForImage, shapeIntoMongoObjectId, validMimeTypes } from '../../libs/config.js';
import { Message } from '../../libs/enums/common.enum.js';
import { GraphQLUpload, type FileUpload } from 'graphql-upload';
import { createWriteStream, mkdirSync } from 'fs';
import { pipeline } from 'node:stream/promises';
import * as path from 'path';

const validUploadTargets = ['member', 'property'];

@Resolver()
export class MemberResolver {
	constructor(private readonly memberService: MemberService) {}

	@Mutation(() => Member)
	public async signup(@Args('input') input: MemberInput): Promise<Member> {
		console.log('Mutation: signup');
		console.log('input:', input);
		return await this.memberService.signup(input);
	}

	@Mutation(() => Member)
	public async login(@Args('input') input: LoginInput): Promise<Member> {
		console.log('Mutation: login');
		return await this.memberService.login(input);
	}

	@UseGuards(AuthGuard)
	@Query(() => String)
	public async checkAuth(@AuthMember('memberNick') memberNick: string): Promise<string> {
		console.log('Query: checkAuth');
		console.log('memberNick:', memberNick);
		return `Hi ${memberNick}`;
	}

	@Roles(MemberType.USER, MemberType.AGENT)
	@UseGuards(RolesGuard)
	@Query(() => String)
	public async checkAuthRoles(@AuthMember() authMember: Member): Promise<string> {
		console.log('Query: checkAuthRoles');
		return `Hi ${authMember.memberNick}, you are ${authMember.memberType} (memberId: ${authMember._id})`;
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Member)
	public async updateMember(
		@Args('input') input: MemberUpdate,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Member> {
		console.log('Mutation: updateMember');
		Reflect.deleteProperty(input, '_id');
		return await this.memberService.updateMember(memberId, input);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Member)
	public async getMember(@Args('memberId') input: string, @AuthMember('_id') memberId: ObjectId): Promise<Member> {
		console.log('Query: getMember');
		const targetId = shapeIntoMongoObjectId(input);
		return await this.memberService.getMember(memberId, targetId);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Members)
	public async getAgents(@Args('input') input: AgentsInquiry, @AuthMember('_id') memberId: ObjectId): Promise<Members> {
		console.log('Query: getAgents');
		return await this.memberService.getAgents(memberId, input);
	}

	/** ===== BITTA RASM YUKLASH ===== */
	@UseGuards(AuthGuard) // Faqat tokeni tekshirilgan foydalanuvchi rasm yuklay oladi.
	@Mutation(() => String) // Yuklangan faylning saqlash yo'lini qaytaradi.
	public async imageUploader(
		// GraphQL faylidan oqim, asl nom va MIME turini olamiz.
		@Args({ name: 'file', type: () => GraphQLUpload })
		{ createReadStream, filename, mimetype }: FileUpload,
		// Fayl saqlanadigan papka nomi, masalan: member yoki property.
		@Args('target') target: string,
	): Promise<string> {
		if (!validUploadTargets.includes(target)) throw new BadRequestException(Message.NOT_ALLOWED_REQUEST);
		// Fayl nomi bo'lmasa, yuklashni davom ettirmaymiz.
		if (!filename) throw new BadRequestException(Message.UPLOAD_FAILED);

		// Faqat ruxsat berilgan rasm formatlarini qabul qilamiz.
		const validMime = validMimeTypes.includes(mimetype);
		if (!validMime) throw new BadRequestException(Message.PROVIDE_ALLOWED_FORMAT);

		// Takrorlanmas fayl nomini yasab, target papkasidagi manzilni tuzamiz.
		const imageName = getSerialForImage(filename);
		const url = `uploads/${target}/${imageName}`;
		// Papka bo'lmasa, ichma-ich papkalari bilan yaratamiz.
		mkdirSync(path.dirname(url), { recursive: true });

		// Faylni xotiraga to'liq yuklamay, oqim orqali o'qiymiz.
		// Manba yoki disk oqimidagi xatolarni ushlab, yuklash tugashini kutamiz.
		try {
			await pipeline(createReadStream(), createWriteStream(url));
		} catch {
			throw new BadRequestException(Message.UPLOAD_FAILED);
		}

		// Frontend olgan yo'lni e'lon ma'lumotiga saqlashi mumkin.
		return url;
	}

	/** ===== BIR NECHTA RASM YUKLASH (PROPERTY UCHUN) ===== */
	@UseGuards(AuthGuard) // Har bir yuklashdan oldin foydalanuvchi tokenini tekshiramiz.
	@Mutation(() => [String]) // Yuklangan rasmlarning yo'llarini ro'yxat qilib qaytaradi.
	public async imagesUploader(
		// GraphQL har bir faylni alohida Promise sifatida uzatadi.
		@Args('files', { type: () => [GraphQLUpload] })
		files: Promise<FileUpload>[],
		// Barcha fayllar shu nomdagi papkaga saqlanadi.
		@Args('target') target: string,
	): Promise<string[]> {
		if (!validUploadTargets.includes(target)) throw new BadRequestException(Message.NOT_ALLOWED_REQUEST);
		return await Promise.all(
			files.map(async (img: Promise<FileUpload>): Promise<string> => {
				const { filename, mimetype, createReadStream } = await img;
				if (!validMimeTypes.includes(mimetype)) throw new BadRequestException(Message.PROVIDE_ALLOWED_FORMAT);

				const imageName = getSerialForImage(filename);
				const url = `uploads/${target}/${imageName}`;
				mkdirSync(path.dirname(url), { recursive: true });

				try {
					await pipeline(createReadStream(), createWriteStream(url));
				} catch {
					throw new BadRequestException(Message.UPLOAD_FAILED);
				}
				return url;
			}),
		);
	}
	// AuthGuard tokenni tekshiradi; a'zo ID si argumentdan emas, token dekoratoridan olinadi.
	@UseGuards(AuthGuard)
	@Mutation(() => Member)
	public async likeTargetMember(
		@Args('memberId') input: string,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Member> {
		console.log('Mutation: likeTargetMember');
		// GraphQL ID matnini MongoDB ishlatadigan ObjectId turiga o'tkazadi.
		const likeRefId = shapeIntoMongoObjectId(input);
		return await this.memberService.likeTargetMember(memberId, likeRefId);
	}
	/** Quyidagi so'rov va o'zgarishlar faqat administrator uchun ruxsat etilgan. */

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Query(() => Members)
	public async getAllMembersByAdmin(@Args('input') input: MembersInquiry): Promise<Members> {
		return await this.memberService.getAllMembersByAdmin(input);
	}

	@Roles(MemberType.ADMIN)
	@UseGuards(RolesGuard)
	@Mutation(() => Member)
	public async updateMemberByAdmin(@Args('input') input: MemberUpdate): Promise<Member> {
		console.log('Mutation: updateMemberByAdmin');
		return await this.memberService.updateMemberByAdmin(input);
	}
}
