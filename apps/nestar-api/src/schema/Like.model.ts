import { Schema } from 'mongoose';
import { LikeGroup } from '../libs/enums/like.enum.js';

// Layklar (yoqtirishlar) uchun MongoDB sxemasi
const LikeSchema = new Schema(
	{
		// Layk bosilgan obyekt turi: MEMBER, PROPERTY yoki ARTICLE.
		likeGroup: {
			type: String,
			enum: LikeGroup,
			required: true,
		},

		// Tegishli turdagi kolleksiyadagi obyekt identifikatori.
		likeRefId: {
			type: Schema.Types.ObjectId,
			required: true,
		},

		// Laykni bosgan a'zoning ID si; Member kolleksiyasiga reference.
		memberId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Member',
		},
	},
	{ timestamps: true, collection: 'likes' },
);

// Bir a'zo ayni turdagi obyektga faqat bitta layk yozuvi yarata oladi.
LikeSchema.index({ memberId: 1, likeGroup: 1, likeRefId: 1 }, { unique: true });

export default LikeSchema;
