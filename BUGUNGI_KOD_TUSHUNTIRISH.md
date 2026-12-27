# Bugungi kodlar va qatorlar izohi

Bu hujjat bugungi diffda qo‘shilgan yoki o‘zgartirilgan ishlaydigan kodlarni ko‘rsatadi. Har bir kod parchasi ostida qatorlar tartib bilan tushuntirilgan. Faqat izoh sifatida qo‘shilgan kommentlar bajariladigan kodga ta’sir qilmaydi.

## 1. Layk va follow holatini topuvchi aggregationlar

Fayl: `apps/nestar-api/src/libs/config.ts`

```ts
export const lookupAuthMemberLiked = (memberId: T, targetRefId: string = '$_id') => {
	return {
		$lookup: {
			from: 'likes',
			let: {
				localLikeRefId: targetRefId,
				localMemberId: memberId,
				localMyFavorite: true,
			},
			pipeline: [
				{
					$match: {
						$expr: {
							$and: [{ $eq: ['$likeRefId', '$$localLikeRefId'] }, { $eq: ['$memberId', '$$localMemberId'] }],
						},
					},
				},
				{
					$project: { _id: 0, memberId: 1, likeRefId: 1, myFavorite: '$$localMyFavorite' },
				},
			],
			as: 'meLiked',
		},
	};
};
```

1. Funksiya joriy a’zo ID sini va tekshiriladigan target ID ifodasini oladi. Ikkinchi argument berilmasa, joriy aggregation hujjatidagi `_id` ishlatiladi.
2. `$lookup` boshqa `likes` kolleksiyasiga so‘rov yuboradi.
3. `let` ichidagi o‘zgaruvchilar target ID, so‘rov yuborgan a’zo va `true` holatini ichki pipeline’ga uzatadi.
4. `$match` layk yozuvidagi `likeRefId` hamda `memberId` tashqi hujjat va joriy a’zoga tengligini tekshiradi.
5. `$project` natijadan `_id`ni olib tashlab, kerakli ID larni va `myFavorite: true` qiymatini chiqaradi.
6. Natija tashqi hujjatning `meLiked` massiviga joylanadi.

```ts
export const lookupAuthMemberFollowed = (input: LookupAuthMemberFollowed) => {
	const { followerId, followingId } = input;
	return {
		$lookup: {
			from: 'follows',
			let: { localFollowerId: followerId, localFollowingId: followingId, localMyFavorite: true },
			pipeline: [
				{
					$match: {
						$expr: {
							$and: [{ $eq: ['$followerId', '$$localFollowerId'] }, { $eq: ['$followingId', '$$localFollowingId'] }],
						},
					},
				},
				{
					$project: { _id: 0, followerId: 1, followingId: 1, myFollowing: '$$localMyFavorite' },
				},
			],
			as: 'meFollowed',
		},
	};
};
```

1. `input` ichidan obuna bo‘lgan va kuzatilayotgan a’zo ID lari ajratiladi.
2. `$lookup` `follows` kolleksiyasini tekshiradi.
3. `$match` ikkala ID mos kelgan follow yozuvinigina topadi.
4. `$project` GraphQL uchun ID lar va `myFollowing: true` maydonini tayyorlaydi.
5. Natija `meFollowed` massivida qaytadi.

Shu fayldagi `lookupFollowingData` va `lookupFollowerData` profillarni `members` kolleksiyasidan topib, `followingData` yoki `followerData` maydonlariga qo‘shadi. `lookupFavorite` va `lookupVisit` sevimli yoki ko‘rilgan property egasini `memberData`ga qo‘shadi. `availableBoardArticleSorts` va `availableCommentSorts` maqola hamda komment so‘rovlarida ishlatilishi mumkin bo‘lgan saralash maydonlarini sanaydi.

## 2. Laykni yaratish, bekor qilish va tekshirish

Fayl: `apps/nestar-api/src/components/like/like.service.ts`

```ts
const search: T = { memberId: input.memberId, likeGroup: input.likeGroup, likeRefId: input.likeRefId },
	exist = await this.likeModel.findOne(search).exec();
let modifier = 1;

if (exist) {
	await this.likeModel.findOneAndDelete(search).exec();
	modifier = -1;
} else {
	await this.likeModel.create(input);
}
return modifier;
```

1. `search` bir a’zo, target turi va target ID bo‘yicha qidiruv shartini tuzadi.
2. `findOne` shu layk oldin yaratilganini tekshiradi.
3. `modifier` yangi layk uchun hisoblagichga qo‘shiladigan boshlang‘ich `+1` qiymatidir.
4. Yozuv topilsa `findOneAndDelete` uni o‘chiradi va hisoblagich o‘zgarishi `-1` bo‘ladi.
5. Yozuv topilmasa `create` yangi layk yozuvini saqlaydi.
6. Qaytgan sonni member, property yoki maqola service’i o‘z layk hisoblagichiga qo‘llaydi.

```ts
public async checkLikeExistence(input: LikeInput): Promise<MeLiked[]> {
	const { memberId, likeGroup, likeRefId } = input;
	const result = await this.likeModel.findOne({ memberId, likeGroup, likeRefId }).exec();
	return result ? [{ memberId: memberId, likeRefId: likeRefId, myFavorite: true }] : [];
}
```

1. Kiruvchi inputdan ID va target turini oladi.
2. Shu uch qiymat bo‘yicha layk borligini qidiradi.
3. Topilsa `myFavorite: true` elementi bor massiv, topilmasa bo‘sh massiv qaytaradi.

`getFavoriteProperties` avval faqat `LikeGroup.PROPERTY` va tizimga kirgan a’zoning layk yozuvlarini tanlaydi. `updatedAt` bo‘yicha oxirgi o‘zgarishni oldinga saralaydi. `$lookup` propertyni, `lookupFavorite` egasining profilini bog‘laydi. `$facet` ichidagi `list` qismi `page`, `limit` orqali sahifani ajratadi, `metaCounter` esa umumiy sonni hisoblaydi. Oxirida `favoriteProperty` obyektlarini `Properties.list` qilib qaytaradi.

## 3. Property va ko‘rilganlar ro‘yxati

Fayl: `apps/nestar-api/src/components/view/view.service.ts`

`getVisitedProperties(memberId, input)` quyidagi tartibda ishlaydi.

1. `page`, `limit` qiymatlarini inputdan oladi.
2. `$match` faqat shu a’zoning `ViewGroup.PROPERTY` yozuvlarini tanlaydi.
3. `$sort: { updatedAt: -1 }` oxirgi ko‘rilgan propertyni oldinga chiqaradi.
4. `$lookup` `viewRefId`ni property `_id` bilan solishtirib, propertyni `visitedProperty` maydoniga bog‘laydi.
5. `$unwind` lookup massivini bitta property obyektiga aylantiradi.
6. `$facet.list` sahifa offsetini `$skip`, sahifa hajmini `$limit` bilan belgilaydi.
7. `lookupVisit` property egasining profilini `visitedProperty.memberData`ga bog‘laydi.
8. `$facet.metaCounter` mos kelgan view yozuvlari umumiy sonini sanaydi.
9. Property obyektlari va hisoblagichni `Properties` shaklida qaytaradi.

Fayl: `apps/nestar-api/src/libs/dto/property/property.input.ts`

```ts
@InputType()
export class OrdinaryInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;
}
```

1. `@InputType()` klassni GraphQL input turi sifatida ro‘yxatdan o‘tkazadi.
2. `page` majburiy qiymat bo‘ladi.
3. `@Min(1)` sahifa raqami 1 dan kam bo‘lmasligini tekshiradi.
4. `@Field(() => Int)` GraphQL maydonini butun son deb belgilaydi.
5. `limit` ham majburiy va 1 dan kam bo‘lmagan butun son bo‘ladi.

Fayl: `apps/nestar-api/src/components/property/property.resolver.ts`

- `getFavorites` va `getVisited` ustidagi `@UseGuards(AuthGuard)` tizimga kirishni talab qiladi.
- `@Query(() => Properties)` GraphQL qaytaradigan turni e’lon qiladi.
- `@Args('input')` pagination inputini oladi.
- `@AuthMember('_id')` a’zo ID sini tokendan oladi.
- Resolver so‘rovni `PropertyService`ga uzatadi.

`property.service.ts` ichidagi `getFavorites`, `getVisited` metodlari o‘zi query bajarmaydi. Birinchisi `LikeService.getFavoriteProperties`, ikkinchisi `ViewService.getVisitedProperties`ni chaqiradi. Oddiy property ro‘yxatiga `lookupAuthMemberLiked(memberId)` qo‘shilib, har bir qatorda `meLiked` maydoni chiqadi. `likeTargetProperty` target e’lon faol ekanini tekshiradi, layk holatini almashtiradi va `propertyLikes` hisoblagichini modifier bilan yangilaydi.

## 4. Follow amallari

Fayllar: `apps/nestar-api/src/components/follow/follow.resolver.ts`, `follow.service.ts`

1. `subscribe` resolver tizimga kirgan a’zo ID si va kuzatiladigan profil ID sini oladi.
2. Service foydalanuvchining o‘zini follow qilishini taqiqlaydi.
3. `MemberService.getMember` orqali target profilni topib, ACTIVE holatda ekanini tekshiradi.
4. `followModel.create` follow yozuvini saqlaydi. Yaratishda xato bo‘lsa `CREATE_FAILED` qaytaradi.
5. Muvaffaqiyatli yaratilganda follower’ning `memberFollowings`, target’ning `memberFollowers` sonini bittaga oshiradi.
6. `unsubscribe` ikki ID bo‘yicha follow yozuvini o‘chiradi. Topilmasa `NO_DATA_FOUND` xatosini beradi.
7. O‘chirgandan keyin ikki tomondagi hisoblagichni bittaga kamaytiradi.
8. `getMemberFollowings` `followerId` talab qiladi va shu a’zo kuzatayotgan profillarni oladi.
9. `getMemberFollowers` `followingId` talab qiladi va shu profilni kuzatayotgan a’zolarni oladi.
10. Ikkala query ID ni `ObjectId`ga o‘girib, sahifalashni bajaradi.
11. `queryFollowings` va `queryFollowers` `$facet` orqali ro‘yxat hamda umumiy sonni alohida chiqaradi.
12. `lookupFollowingData`/`lookupFollowerData` profil ma’lumotini, `lookupAuthMemberFollowed` kirgan a’zoning follow holatini qo‘shadi.

`Follow.model.ts` ichida `followingId` kuzatilayotgan profilni, `followerId` kuzatayotgan a’zoni bildiradi. `timestamps: true` yaratilgan va yangilangan vaqtlarni saqlaydi. ID juftligidagi unique indeks takroriy follow yozuvini to‘sadi.

## 5. Member, comment, article o‘zgarishlari

- `member.service.ts` profil tafsilotiga `checkLikeExistence` orqali `meLiked`, `checkSubscription` orqali `meFollowed` qiymatini qo‘shadi. Member ro‘yxatida `lookupAuthMemberLiked` ishlatadi. Layk mutationi `memberLikes` hisoblagichini o‘zgartiradi.
- `member.resolver.ts` layk bosgan a’zo ID sini GraphQL argumentidan olmaydi, `@AuthMember('_id')` orqali tokendan oladi.
- `board-article.service.ts` maqola ro‘yxatining har qatoriga `meLiked` lookup qo‘shadi. Layk mutationi faqat ACTIVE maqolada ishlaydi va `articleLikes`ni yangilaydi.
- `board-article.resolver.ts` layk mutationini `AuthGuard` bilan himoyalaydi va kelgan string ID ni Mongo `ObjectId`ga o‘giradi.
- `comment.service.ts` kommentlar ro‘yxatiga layk lookup qo‘shadi.
- `comment.ts`, `board-article.ts`, `member.ts`, `property.ts` DTO klasslarida nullable GraphQL `meLiked` maydoni e’lon qilinadi.
- `like.module.ts`, `follow.module.ts`, `member.module.ts`, `property.module.ts`, `board-article.module.ts` provider va kerakli modullarni bog‘laydi. Ularga qo‘shilgan izoh qatorlari ishlash mantiqini o‘zgartirmaydi.

## 6. Schema va enum

- `LikeGroup` `MEMBER`, `PROPERTY`, `ARTICLE` qiymatlarini e’lon qilib, GraphQL enum sifatida ro‘yxatdan o‘tkazadi.
- `LikeSchema` `likeGroup`, `likeRefId`, `memberId` maydonlarini majburiy qiladi. Unique indeks bir a’zoning shu target turiga takroriy layk yozishiga yo‘l qo‘ymaydi.
- `FollowSchema` `followerId`, `followingId`ni saqlaydi va unique indeks bir xil juftlikni takrorlamaydi.
- `MeLiked`, `MeFollowed`, `Like`, `Follower`, `Following`, `Property`, `BoardArticle`, `Comment`, `Member` DTO maydonlari GraphQL javobida qanday qiymat chiqishini belgilaydi.

## Aniqlangan muhim jihatlar

- `lookupAuthMemberLiked` ichida `likeGroup` sharti yo‘q. Bir ID boshqa collection’da takrorlansa, boshqa turdagi layk noto‘g‘ri mos kelishi mumkin.
- `getFavoriteProperties` va `getVisitedProperties` faol bo‘lmagan propertylarni filtrlamaydi. Bunday e’lonlar ro‘yxatda chiqishi mumkin.
- Izoh hozirgi diffga asoslangan. Build va test bajarilmadi.
