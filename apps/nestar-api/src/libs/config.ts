// MongoDB ID turi
import { ObjectId } from 'bson';

// Agentlarni faqat shu maydonlar bo'yicha saralash mumkin
export const availableAgentSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews', 'memberRank'];
// Admin uchun barcha a'zolarni saralash maydonlari
export const availableMemberSorts = ['createdAt', 'updatedAt', 'memberLikes', 'memberViews'];

// Matn (string) ko'rinishida kelgan ID'ni MongoDB ObjectId'ga aylantiradi.
// Agar u allaqachon ObjectId bo'lsa, o'zini qaytaradi
export const shapeIntoMongoObjectId = (target: any) => {
	return typeof target === 'string' ? new ObjectId(target) : target;
};
