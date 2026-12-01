// ============================================================
// libs/enums/common.enum.ts — xato/javob xabarlarining yagona ro'yxati
// ============================================================
// enum — nomlangan doimiy qiymatlar to'plami. Xabar matnini kod ichida
// har joyda qaytadan yozish o'rniga, bir marta shu yerda yozamiz:
//   throw new Error(Message.NO_DATA_FOUND);
// Foyda: matnni o'zgartirmoqchi bo'lsangiz, faqat shu faylni tahrirlaysiz;
// va imlo xatosi ehtimoli kamayadi (IDE o'zi taklif qiladi).
export enum Message {
	// --- Umumiy xatolar ---
	SOMETHING_WENT_WRONG = 'Something went wrong!',
	NO_DATA_FOUND = 'No data found!',
	CREATE_FAILED = 'Create failed!',
	UPDATE_FAILED = 'Update failed!',
	REMOVE_FAILED = 'Remove failed!',
	UPLOAD_FAILED = 'Upload failed!',
	BAD_REQUEST = 'Bad Request',

	// --- Foydalanuvchi (member) va xavfsizlik bilan bog'liq xabarlar ---
	NO_MEMBER_NICK = 'No member with that member nick!',
	BLOCKED_USER = 'You have been blocked!',
	WRONG_PASSWORD = 'Wrong password, try again!',
	NOT_AUTHENTICATED = 'You are not authenticated, please login first!',
	TOKEN_NOT_EXIST = 'Bearer Token is not provided!',
	ONLY_SPECIFIC_ROLES_ALLOWED = 'Allowed only for members with specific roles!',
	NOT_ALLOWED_REQUEST = 'Not Allowed Request!',
	PROVIDE_ALLOWED_FORMAT = 'Please provide jpg, jpeg or png images!',
	SELF_SUBSCRIPTION_DENIED = 'Self subscription is denied!',
}
