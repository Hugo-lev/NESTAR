// ============================================================
// components.module.ts — barcha "komponent" modullarini yig'uvchi modul
// ============================================================
// Loyiha kattalashgani sari har bir mavzu (member, property, board, ...)
// o'z papkasi va o'z moduliga ega bo'ladi. Ularni AppModule'ga birma-bir
// ulab o'tirmaslik uchun bitta "yig'uvchi" modul ishlatiladi: AppModule
// faqat ComponentsModule'ni ulaydi, qolganini shu modul boshqaradi.
import { Module } from '@nestjs/common';
import { MemberModule } from './member/member.module.js';
import { PropertyModule } from './property/property.module.js';

@Module({
	// Yangi komponent qo'shsangiz (masalan BoardModule), shu massivga yozasiz.
	imports: [MemberModule, PropertyModule],
})
export class ComponentsModule {}
