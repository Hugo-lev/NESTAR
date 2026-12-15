import { ObjectId } from 'bson';

export const availableAgentSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews', 'memberRank'];
export const availableMemberSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews'];

/** IMAGE CONFIGURATION **/
import { v4 as uuidv4 } from 'uuid'; // uuid paketidan v4 (tasodifiy) funksiyasini olamiz
import * as path from 'path'; // Node.js ning o'zida bor: fayl yo'llari bilan ishlash uchun

// Faqat shu formatdagi fayllarga ruxsat beramiz (png, jpg, jpeg).
// pdf, exe kabi narsalarni yuklashga yo'l qo'ymaymiz — bu xavfsizlik uchun.
export const validMimeTypes = ['image/png', 'image/jpg', 'image/jpeg'];

// Fayl nomini noyob qilib beradi.
// Misol: "mening rasmim.jpg"  ->  "3f2b8c1e-....-9a7d.jpg"
export const getSerialForImage = (filename: string) => {
	const ext = path.parse(filename).ext; // fayl kengaytmasi: ".jpg"
	return uuidv4() + ext; // tasodifiy nom + kengaytma
};

// String bo'lib kelgan id ni Mongo ObjectId ga aylantiradi
export const shapeIntoMongoObjectId = (target: any) => {
	return typeof target === 'string' ? new ObjectId(target) : target;
};
