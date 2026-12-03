import { Schema } from 'mongoose';
import { NotificationGroup, NotificationStatus, NotificationType } from '../libs/enums/notification.enum.js';

// Foydalanuvchilarga yuboriladigan bildirishnomalar uchun MongoDB sxemasi
const NotificationSchema = new Schema(
	{
		notificationType: {
			type: String,
			enum: NotificationType,
			required: true,
		},

		notificationStatus: {
			type: String,
			enum: NotificationStatus,
			default: NotificationStatus.WAIT,
		},

		notificationGroup: {
			type: String,
			enum: NotificationGroup,
			required: true,
		},

		notificationTitle: {
			type: String,
			required: true,
		},

		notificationDesc: {
			type: String,
		},

		// Bildirishnomaga sabab bo'lgan foydalanuvchi
		authorId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Member',
		},

		// Bildirishnomani qabul qiluvchi foydalanuvchi
		receiverId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Member',
		},

		// Tegishli mulk yoki maqola (ixtiyoriy)
		propertyId: {
			type: Schema.Types.ObjectId,
			ref: 'Property',
		},

		articleId: {
			type: Schema.Types.ObjectId,
			ref: 'BoardArticle',
		},
	},
	{ timestamps: true, collection: 'notifications' },
);

export default NotificationSchema;
