# Bugungi kod o‘zgarishlari

Ushbu hujjat hozirgi Git diffida ko‘rinayotgan o‘zgarishlarni faylma-fayl tushuntiradi. Ko‘p qo‘shilgan qatorlar izoh bo‘lib, ular dastur xatti-harakatini o‘zgartirmaydi. Quyida ishlashga ta’sir qiladigan qatorlar va yangi maydonlar alohida ko‘rsatilgan.

## `apps/nestar-api/src/libs/config.ts`

- `availableBoardArticleSorts` va `availableCommentSorts` maqola hamda kommentlar uchun ruxsat etilgan saralash maydonlarini belgilaydi.
- `lookupFollowingData` `followingId` orqali `members` kolleksiyasidan kuzatilayotgan profilni topib, `followingData` maydoniga yozadi.
- `lookupFollowerData` `followerId` orqali obuna bo‘lgan profilni `followerData` maydoniga biriktiradi.
- `lookupAuthMemberLiked(memberId, targetRefId)` `likes` kolleksiyasidan joriy a’zo va target ID ga mos yozuvlarni izlaydi. Topilgan yozuv `meLiked` massiviga tushadi.
- `lookupAuthMemberFollowed(...)` joriy a’zo target profilni kuzatadimi, `follows` kolleksiyasidan tekshiradi va natijani `meFollowed`ga beradi.
- `lookupFavorite` sevimli e’lonning egasini `members` kolleksiyasidan olib `favoriteProperty.memberData`ga joylaydi.
- `lookupVisit` ko‘rilgan e’lon egasini `visitedProperty.memberData`ga joylaydi.
- Rasm nomi yaratish va string ID ni Mongo `ObjectId`ga o‘girish funksiyalari saqlanib qolgan.

## Like funksiyasi

### `apps/nestar-api/src/components/like/like.service.ts`

- `toggleLike` a’zo, target ID va `likeGroup` bo‘yicha laykni tekshiradi. Yozuv bo‘lsa o‘chirib `-1`, bo‘lmasa yaratib `+1` qaytaradi.
- `checkLikeExistence` shu uch qiymat bo‘yicha qidirib, mavjud laykni `myFavorite: true` ko‘rinishida qaytaradi.
- `getFavoriteProperties` joriy a’zoning property layklarini oladi, yangilangan vaqt bo‘yicha saralaydi, property va egasini lookup qiladi, so‘ng sahifalab ro‘yxat hamda jami sonni qaytaradi.

### `apps/nestar-api/src/schema/Like.model.ts` va `apps/nestar-api/src/libs/enums/like.enum.ts`

- `LikeGroup` layk target turini `MEMBER`, `PROPERTY` yoki `ARTICLE` sifatida belgilaydi.
- `LikeSchema` layk turi, target ID va a’zo ID sini saqlaydi.
- `{ memberId, likeGroup, likeRefId }` bo‘yicha unique indeks bir a’zoning bitta targetga takroriy layk yozuvini saqlashdan himoya qiladi.

### DTO fayllari

- `apps/nestar-api/src/libs/dto/like/like.input.ts` layk amali uchun a’zo ID, target ID va target turini qabul qiladi.
- `apps/nestar-api/src/libs/dto/like/like.ts` GraphQL javobida layk egasi, target va `myFavorite` holatini ifodalaydi.
- `apps/nestar-api/src/libs/dto/board-article/board-article.ts`, `apps/nestar-api/src/libs/dto/property/property.ts`, `apps/nestar-api/src/libs/dto/member/member.ts` va `apps/nestar-api/src/libs/dto/comment/comment.ts` javob obyektlariga ixtiyoriy `meLiked` maydonini qo‘shadi.

### Resolver va servislar

- `apps/nestar-api/src/components/board-article/board-article.resolver.ts` maqolaga layk qo‘yish GraphQL mutationini autentifikatsiya bilan himoyalaydi va ID ni `ObjectId`ga aylantiradi.
- `apps/nestar-api/src/components/board-article/board-article.service.ts` maqola faol ekanini tekshiradi, laykni almashtiradi va `articleLikes` hisoblagichini yangilaydi. Ro‘yxat querysi joriy a’zoning layk holatini ham qo‘shadi.
- `apps/nestar-api/src/components/member/member.resolver.ts` profil layk mutationida ID ni token orqali oladi.
- `apps/nestar-api/src/components/member/member.service.ts` profilni ko‘rishda `meLiked` va `meFollowed` holatlarini hisoblaydi. Member ro‘yxatida layk holatini qo‘shadi, layk mutationida `memberLikes` hisoblagichini yangilaydi.
- `apps/nestar-api/src/components/property/property.service.ts` faol e’longa layk qo‘yilishini tekshiradi, `propertyLikes`ni yangilaydi va ro‘yxatlarda layk holatini chiqaradi.
- `apps/nestar-api/src/components/comment/comment.service.ts` kommentlar ro‘yxatiga layk holati lookupini qo‘shadi.

## Follow funksiyasi

### `apps/nestar-api/src/schema/Follow.model.ts`

- `followingId` kuzatilayotgan a’zoni, `followerId` kuzatayotgan a’zoni bildiradi.
- `timestamps` yozuvga `createdAt` va `updatedAt` qo‘shadi.
- Ikki ID uchun unique indeks bir xil follow juftligini takror saqlashga yo‘l qo‘ymaydi.

### `apps/nestar-api/src/libs/dto/follow/follow.input.ts` va `follow.ts`

- `FollowSearch` ro‘yxatni `followingId` yoki `followerId` bo‘yicha tanlash imkonini beradi.
- `FollowInquiry` sahifa, limit va qidiruv shartini GraphQL input sifatida qabul qiladi.
- `MeFollowed` follow holatidagi `followerId`, `followingId`, `myFollowing` qiymatlarini belgilaydi.
- `Follower`, `Following`, `Followers`, `Followings` follow yozuvi, profil ma'lumoti va ro'yxat umumiy sonini GraphQL shaklida qaytaradi.

### `apps/nestar-api/src/components/follow/follow.resolver.ts` va `follow.service.ts`

- `subscribe` o‘z profiliga follow qilishni taqiqlab, target profil faol ekanini tekshiradi. Muvaffaqiyatli bo‘lsa follow yozuvi yaratib, ikki profil hisoblagichini oshiradi.
- `unsubscribe` ID juftligi bo‘yicha yozuvni o‘chirib, ikkala profil hisoblagichini kamaytiradi.
- `getMemberFollowings` va `getMemberFollowers` kiritilgan ID ni `ObjectId`ga o‘girib, mos ro‘yxat querysiga uzatadi.
- `queryFollowings` va `queryFollowers` eng yangi yozuvlarni oldin saralaydi, sahifalash va umumiy sonni `$facet` orqali qaytaradi.
- Har bir ro‘yxat qatoriga target profil, targetga qo‘yilgan layk va follow holati lookup orqali qo‘shiladi.
- `follow.module.ts` Mongoose model, auth va member modullarini bog‘lab, `FollowService`ni eksport qiladi.

## Property va ko‘rilganlar ro‘yxati

### `apps/nestar-api/src/libs/dto/property/property.input.ts`

- `OrdinaryInquiry` `page` va `limit`ni olib, ikkalasi ham 1 dan kam bo‘lmasligini tekshiradi.

### `apps/nestar-api/src/components/property/property.resolver.ts`

- `getFavorites` va `getVisited` querylari faqat tizimga kirgan a’zolarga ochiq.
- Har ikki query `OrdinaryInquiry` olib, shu a’zoning property ro‘yxatini service’dan oladi.
- `likeTargetProperty` foydalanuvchi ID sini token’dan olib, property ID sini Mongo ID ga o‘giradi.

### `apps/nestar-api/src/components/property/property.service.ts`

- Property tafsiloti va ro‘yxatlarida `meLiked` ma’lumoti ham chiqariladi.
- `getFavorites` like service’ga, `getVisited` view service’ga uzatiladi.
- Property layk mutationi faqat faol e’londa ishlaydi va layklar hisoblagichini yangilaydi.
- `property.module.ts` shu service’lar uchun kerakli auth, member, view va like modullarini bog‘laydi.

### `apps/nestar-api/src/components/like/like.service.ts` va `view.service.ts`

- `getFavoriteProperties` `LikeGroup.PROPERTY` yozuvlarini property bilan bog‘laydi.
- `getVisitedProperties` `ViewGroup.PROPERTY` yozuvlarini property bilan bog‘laydi.
- Ikkala aggregation ham egasining profilini qo‘shib, sahifa ro‘yxati va umumiy sonni qaytaradi.

## Module o‘zgarishlari

- `board-article.module.ts`, `follow.module.ts`, `like.module.ts`, `member.module.ts`, `property.module.ts` fayllariga tegishli model, provider, modul va export izohlari qo‘shilgan.
- Bu izohlar kodning ishlashiga ta’sir qilmaydi.

## E’tibor berish kerak

- `lookupAuthMemberLiked` lookup’i `likeGroup` shartini tekshirmaydi. Bir xil Mongo ID boshqa turdagi collection’da takrorlansa, `meLiked` noto‘g‘ri chiqishi mumkin.
- Sevimlilar va ko‘rilganlar aggregationlari property faol holatda ekanini tekshirmaydi. Faol bo‘lmagan e’lon ham ro‘yxatda ko‘rinishi mumkin.
- Ushbu izoh hozirgi working tree diff asosida yozildi. Build va test bajarilmadi.
