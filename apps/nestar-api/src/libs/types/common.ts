import { ObjectId } from 'mongoose';

export interface T {
	[key: string]: any;
}

// Statistikani o'zgartirish uchun "shartnoma":
export interface StatisticModifier {
	_id: ObjectId; // qaysi hujjat (member) ning statistikasi
	targetKey: string; // qaysi maydon, masalan 'memberProperties'
	modifier: number; // qancha qo'shish (+1) yoki ayirish (-1)
}
