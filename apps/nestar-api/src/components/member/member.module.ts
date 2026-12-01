// ============================================================
// member.module.ts — "Foydalanuvchi (member)" qismi uchun modul
// ============================================================
// Hozircha bo'sh qobiq: ro'yxatdan o'tish, login, profil kabi funksiyalar
// keyinchalik shu modulning ichiga qo'shiladi:
//   providers:   [MemberService, MemberResolver]
//   imports:     [MongooseModule.forFeature([...])]
import { Module } from '@nestjs/common';

@Module({})
export class MemberModule {}
