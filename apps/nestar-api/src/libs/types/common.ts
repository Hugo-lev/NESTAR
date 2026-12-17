import type { ObjectId } from 'mongoose';

export interface T {
	[key: string]: any;
}

// A'zo statistikasidagi bitta maydonni oshirish yoki kamaytirish uchun parametrlar.
export interface StatisticModifier {
	_id: ObjectId;
	targetKey: string;
	modifier: number;
}
