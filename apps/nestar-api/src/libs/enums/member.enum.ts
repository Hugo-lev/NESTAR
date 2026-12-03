import { registerEnumType } from '@nestjs/graphql';

// Foydalanuvchi roli (oddiy mijoz, agent yoki admin)
export enum MemberType {
	USER = 'USER',
	AGENT = 'AGENT',
	ADMIN = 'ADMIN',
}
registerEnumType(MemberType, {
	name: 'MemberType',
});

// Foydalanuvchi akkaunt holati (faol, bloklangan yoki o'chirilgan)
export enum MemberStatus {
	ACTIVE = 'ACTIVE',
	BLOCK = 'BLOCK',
	DELETE = 'DELETE',
}
registerEnumType(MemberStatus, {
	name: 'MemberStatus',
});

// Ro'yxatdan o'tish va kirish usuli
export enum MemberAuthType {
	PHONE = 'PHONE',
	EMAIL = 'EMAIL',
	TELEGRAM = 'TELEGRAM',
}
registerEnumType(MemberAuthType, {
	name: 'MemberAuthType',
});
