import { Schema } from 'mongoose';

// Foydalanuvchilarning bir-biriga obuna (follow) bo'lishi uchun MongoDB sxemasi
const FollowSchema = new Schema(
	{
		// Kuzatilayotgan foydalanuvchi ID si
		followingId: {
			type: Schema.Types.ObjectId,
			required: true,
		},

		// Obuna bo'lgan foydalanuvchi ID si
		followerId: {
			type: Schema.Types.ObjectId,
			required: true,
		},
	},
	{ timestamps: true },
);

// Bir foydalanuvchi bir kishiga faqat bir marta obuna bo'la olishi uchun unikal indeks
FollowSchema.index({ followingId: 1, followerId: 1 }, { unique: true });

export default FollowSchema;
