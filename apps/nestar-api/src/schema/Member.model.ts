import { Schema } from 'mongoose';
import { MemberAuthType, MemberStatus, MemberType } from '../libs/enums/member.enum.js';

// Foydalanuvchilar (Member) uchun MongoDB sxemasi
const MemberSchema = new Schema(
	{
		MemberType: {
			type: String,
			enum: MemberType,
			default: MemberType.USER,
		},

		MemberStatus: {
			type: String,
			enum: MemberStatus,
			default: MemberStatus.ACTIVE,
		},

		MemberAuthType: {
			type: String,
			enum: MemberAuthType,
			default: MemberAuthType.PHONE,
		},

		// Unikal telefon raqami
		memberPhone: {
			type: String,
			index: { unique: true, sparse: true },
			required: true,
		},

		// Unikal foydalanuvchi nomi (nickname)
		memberNick: {
			type: String,
			index: { unique: true, sparse: true },
			required: true,
		},

		// Parol bazadan oddiy so'rovlarda qaytmasligi uchun select: false
		memberPassword: {
			type: String,
			select: false,
			required: true,
		},

		memberFullName: {
			type: String,
		},

		memberImage: {
			type: String,
			default: '',
		},

		memberAddress: {
			type: String,
		},

		memberDesc: {
			type: String,
		},

		// Foydalanuvchi statistikasi va reyting maydonlari
		memberProperties: {
			type: Number,
			default: 0,
		},

		memberPoints: {
			type: Number,
			default: 0,
		},

		memberComments: {
			type: Number,
			default: 0,
		},

		memberRank: {
			type: Number,
			default: 0,
		},

		memberWarnings: {
			type: Number,
			default: 0,
		},

		memberBlocks: {
			type: Number,
			default: 0,
		},

		// Akkaunt o'chirilgan vaqti (soft delete)
		deletedAt: {
			type: Date,
		},
	},
	{ timestamps: true, collection: 'members' },
);

export default MemberSchema;
