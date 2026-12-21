import { ObjectId } from 'bson';

export const availableAgentSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews', 'memberRank'];
export const availableMemberSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews'];
// Qidiruvda tanlash mumkin bo'lgan qo'shimcha shartlar: ayirboshlash va ijara
export const availableOptions = ['propertyBarter', 'propertyRent'];
// Uylarni qaysi maydon bo'yicha saralash mumkin. Ro'yxatda yo'q nom kelsa, rad etiladi
export const availablePropertySorts = [
	'createdAt',
	'updatedAt',
	'propertyLikes',
	'propertyViews',
	'propertyRank',
	'propertyPrice',
];

// $lookup = ikki collectionni birlashtirish (SQL dagi JOIN).
// Har bir uyning memberId si bo'yicha members dan egasini topib, memberData ga qo'yadi.
// from: qayerdan, localField: uydagi maydon, foreignField: memberdagi maydon, as: natija nomi.
// Diqqat: natija doim MASSIV bo'ladi, keyin $unwind bilan obyektga aylantiramiz.
export const lookupMember = {
	$lookup: {
		from: 'members',
		localField: 'memberId',
		foreignField: '_id',
		as: 'memberData',
	},
};

/** IMAGE CONFIGURATION **/
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';

export const validMimeTypes = ['image/png', 'image/jpg', 'image/jpeg'];
export const getSerialForImage = (filename: string) => {
	const ext = path.parse(filename).ext;
	return uuidv4() + ext;
};

export const shapeIntoMongoObjectId = (target: any) => {
	return typeof target === 'string' ? new ObjectId(target) : target;
};
// Maqolalarni qaysi maydon bo'yicha saralash mumkinligi.
// Foydalanuvchi faqat shu ro'yxatdagi nomni yubora oladi (xavfsizlik uchun).
export const availableBoardArticleSorts = ['createdAt', 'updatedAt', 'articleLikes', 'articleViews'];

export const availableCommentSorts = ['createdAt', 'updatedAt'];

export const lookupFollowingData = {
	$lookup: { from: 'members', localField: 'followingId', foreignField: '_id', as: 'followingData' },
};

export const lookupFollowerData = {
	$lookup: { from: 'members', localField: 'followerId', foreignField: '_id', as: 'followerData' },
};
