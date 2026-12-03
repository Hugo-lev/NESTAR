import { Schema } from 'mongoose';
import { ViewGroup } from '../libs/enums/view.enum.js';

// Ko'rishlar (views) tarixini saqlash uchun MongoDB sxemasi
const ViewSchema = new Schema(
	{
		// Ko'rilgan obyekt turi (MEMBER, ARTICLE yoki PROPERTY)
		viewGroup: {
			type: String,
			enum: ViewGroup,
			required: true,
		},

		// Ko'rilgan obyekt ID si
		viewRefId: {
			type: Schema.Types.ObjectId,
			required: true,
		},

		// Ko'rgan foydalanuvchi (Member ga bog'lanadi)
		memberId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Member',
		},
	},
	{ timestamps: true, collection: 'views' },
);

// Bir foydalanuvchi bitta obyektni ko'rgani faqat 1 marta hisoblanishi uchun unikal indeks
ViewSchema.index({ memberId: 1, viewRefId: 1 }, { unique: true });

export default ViewSchema;
