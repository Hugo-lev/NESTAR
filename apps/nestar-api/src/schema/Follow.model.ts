import { Schema } from 'mongoose';

// Foydalanuvchilarning bir-biriga obuna (follow) bo'lishi uchun MongoDB sxemasi
const FollowSchema = new Schema(
	{
		// Kuzatilayotgan foydalanuvchi ID si
		followingId: {
			// Obuna qilingan a'zoning Member._id qiymati.
			type: Schema.Types.ObjectId,
			required: true,
		},

		// Obuna bo'lgan foydalanuvchi ID si
		followerId: {
			// Obuna bosgan a'zoning Member._id qiymati.
			type: Schema.Types.ObjectId,
			required: true,
		},
	},
	// Har bir yozuvga createdAt va updatedAt maydonlarini avtomatik qo'shadi.
	{ timestamps: true },
);

// Bir yo'nalishdagi a'zolar juftligiga takroriy follow yozuvi kiritilishini taqiqlaydi.
FollowSchema.index({ followingId: 1, followerId: 1 }, { unique: true });

export default FollowSchema;
