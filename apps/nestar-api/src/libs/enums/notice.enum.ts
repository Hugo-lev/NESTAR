import { registerEnumType } from '@nestjs/graphql';

// E'lon / ma'lumotnoma toifalari (FAQ, shartlar, murojaat)
export enum NoticeCategory {
	FAQ = 'FAQ',
	TERMS = 'TERMS',
	INQUIRY = 'INQUIRY',
}
registerEnumType(NoticeCategory, {
	name: 'NoticeCategory',
});

// E'lon holati (kutishda, faol yoki o'chirilgan)
export enum NoticeStatus {
	HOLD = 'HOLD',
	ACTIVE = 'ACTIVE',
	DELETE = 'DELETE',
}
registerEnumType(NoticeStatus, {
	name: 'NoticeStatus',
});
