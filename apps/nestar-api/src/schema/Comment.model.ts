import { Schema } from 'mongoose';
import { CommentGroup, CommentStatus } from '../libs/enums/comment.enum.js';

// Izohlar (kommentariyalar) uchun MongoDB sxemasi
const CommentSchema = new Schema(
	{
		commentStatus: {
			type: String,
			enum: CommentStatus,
			default: CommentStatus.ACTIVE,
		},

		// Izoh qaysi bo'limga tegishliligi (MEMBER, ARTICLE yoki PROPERTY)
		commentGroup: {
			type: String,
			enum: CommentGroup,
			required: true,
		},

		commentContent: {
			type: String,
			required: true,
		},

		// Izoh yozilgan obyektning ID si
		commentRefId: {
			type: Schema.Types.ObjectId,
			required: true,
		},

		// Izoh qoldirgan foydalanuvchi ID si
		memberId: {
			type: Schema.Types.ObjectId,
			required: true,
		},
	},
	{ timestamps: true, collection: 'comments' },
);

export default CommentSchema;
