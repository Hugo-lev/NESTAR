// ============================================================
// libs/types/common.ts — umumiy TypeScript turlari
// ============================================================
// `T` — "ixtiyoriy kalit-qiymat obyekt" turi. Kalitlari matn, qiymatlari
// har qanday tur bo'lishi mumkin. Aniq shakli oldindan noma'lum obyektlar
// (masalan, MongoDB filtri) uchun qulay:
//   const filter: T = { memberStatus: 'ACTIVE', price: { $gt: 100 } };
//
// Eslatma: `any` turi tekshiruvni o'chiradi, shuning uchun uni faqat shakli
// haqiqatan noma'lum joylarda ishlating.
export interface T {
	[key: string]: any;
}
