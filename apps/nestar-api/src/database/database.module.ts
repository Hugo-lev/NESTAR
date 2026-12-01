// ============================================================
// database.module.ts — ma'lumotlar bazasi bilan ulanish moduli
// ============================================================
// Hozircha bo'sh qobiq. MongoDB'ni ulash vaqti kelganda (mongoose
// o'rnatilgach) shu moduldagi `@Module({})` ichiga ulanish yoziladi:
//   imports: [MongooseModule.forRoot(process.env.MONGO_URL)]
// Shunda baza ulanishi butun ilova uchun bitta joyda boshqariladi.
import { Module } from '@nestjs/common';

@Module({})
export class DatabaseModule {}
