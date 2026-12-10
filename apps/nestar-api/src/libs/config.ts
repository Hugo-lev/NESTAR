// bson: MongoDB'ning ObjectId turi shu kutubxonada (mongoose bilan birga o'rnatiladi)
import { ObjectId } from 'bson';

// Token ichidan kelgan _id oddiy STRING bo'ladi (JWT faqat JSON saqlaydi).
// MongoDB so'rovlari uchun esa uni ObjectId'ga aylantirish kerak.
// Agar target string bo'lsa -> ObjectId'ga aylantiramiz, aks holda o'zini qaytaramiz
export const shapeIntoMongoObjectId = (target: any) => {
	return typeof target === 'string' ? new ObjectId(target) : target;
};
