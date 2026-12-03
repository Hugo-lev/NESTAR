import { Schema } from 'mongoose';
import { BoardArticleCategory, BoardArticleStatus } from '../libs/enums/board-article.enum.js';

// Foydalanuvchilar yozadigan maqola/postlar uchun MongoDB sxemasi
const BoardArticleSchema = new Schema(
	{
		articleCategory: {
			type: String,
			enum: BoardArticleCategory,
			required: true,
		},

		articleStatus: {
			type: String,
			enum: BoardArticleStatus,
			default: BoardArticleStatus.ACTIVE,
		},

		articleTitle: {
			type: String,
			required: true,
		},

		articleContent: {
			type: String,
			required: true,
		},

		articleImage: {
			type: String,
		},

		// Faollik ko'rsatkichlari (layk, ko'rish, izohlar soni)
		articleLikes: {
			type: Number,
			default: 0,
		},

		articleViews: {
			type: Number,
			default: 0,
		},

		articleComments: {
			type: Number,
			default: 0,
		},

		// Maqola muallifi (Member kolleksiyasiga bog'lanadi)
		memberId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Member',
		},
	},
	// createdAt/updatedAt maydonlarini avtomatik qo'shadi va kolleksiya nomini belgilaydi
	{ timestamps: true, collection: 'boardArticles' },
);

export default BoardArticleSchema;
