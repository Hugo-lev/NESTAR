# NESTAR: Member Update noldan tushuntirish

> Loyiha: `Hugo-lev/NESTAR`, `develop` branch, commit `55273e9` ("feat: Member update is done")
> Mavzu: `updateMember` va `updateMemberByAdmin`

## Mundarija

1. Member update nima?
2. Kerakli tushunchalar
3. So'rovning yo'li
4. DTO: `MemberUpdate`
5. Guard: kimligini tekshirish
6. `@AuthMember` decorator
7. Resolver
8. Service
9. Admin uchun update
10. Sinab ko'rish
11. Koddagi xatolar va tuzatish
12. Xulosa

---

## 1. Member update nima?

**Member** bu saytimizdagi foydalanuvchi (USER, AGENT yoki ADMIN).
**Update** bu bazada bor ma'lumotni o'zgartirish: ism, telefon, manzil, rasm va hokazo.

Bizda ikki xil update bor:

| API | Kim ishlatadi | Kimni o'zgartiradi |
|---|---|---|
| `updateMember` | Kirgan har qanday foydalanuvchi | Faqat o'zini |
| `updateMemberByAdmin` | Faqat ADMIN | Istalgan a'zoni |

---

## 2. Kerakli tushunchalar

| So'z | Oddiy tilda |
|---|---|
| **GraphQL** | Client serverdan aynan kerakli maydonlarni so'raydigan API tili |
| **Mutation** | Ma'lumotni o'zgartiradigan so'rov (`Query` esa faqat o'qiydi) |
| **Resolver** | So'rovni birinchi qabul qiladigan klass ("qabulxona") |
| **Service** | Asosiy ishni bajaradigan klass ("ishchi") |
| **DTO** | Kiruvchi ma'lumot qanday shaklda bo'lishini yozib qo'ygan klass ("anketa") |
| **Guard** | So'rovni o'tkazish yoki to'xtatishni hal qiladigan "qorovul" |
| **Decorator** | `@` bilan boshlanadigan belgi, klass, metod yoki parametrga qo'shimcha vazifa beradi |
| **JWT token** | Login qilganda beriladigan imzolangan "guvohnoma" |

---

## 3. So'rovning yo'li

```
Client (updateMember + token)
   |
   v
AuthGuard          -> token to'g'rimi? Sen kimsan?
   |
   v
ValidationPipe     -> ma'lumot qoidaga mosmi? (nik 3-12 belgi va h.k.)
   |
   v
MemberResolver     -> _id ni tokendan oladi
   |
   v
MemberService      -> bazada yangilaydi, yangi token yasaydi
   |
   v
MongoDB
```

Tartib muhim: NestJS avval **Guard**'ni, keyin **Pipe** (validatsiya)ni, oxirida resolver'ni ishlatadi.

---

## 4. DTO: `MemberUpdate`

Fayl: `apps/nestar-api/src/libs/dto/member/member.update.ts`

```ts
// @InputType = bu GraphQL'ga KIRUVCHI ma'lumot turi
@InputType()
export class MemberUpdate {
	// Qaysi a'zo yangilanayotgani. Majburiy
	@IsNotEmpty()                 // bo'sh bo'lmasin
	@Field(() => String)          // GraphQL'da turi: String
	_id: ObjectId;

	@IsOptional()                 // yubormasa ham bo'ladi
	@Field(() => MemberType, { nullable: true })
	memberType?: MemberType;      // USER | AGENT | ADMIN

	@IsOptional()
	@Field(() => MemberStatus, { nullable: true })
	memberStatus?: MemberStatus;  // ACTIVE | BLOCK | DELETE

	@IsOptional()
	@Field(() => String, { nullable: true })
	memberPhone?: string;

	@IsOptional()
	@Length(3, 12)                // yuborilsa, 3 dan 12 belgigacha
	@Field(() => String, { nullable: true })
	memberNick?: string;

	@IsOptional()
	@Length(5, 12)
	@Field(() => String, { nullable: true })
	memberPassword?: string;

	@IsOptional()
	@Length(3, 100)
	@Field(() => String, { nullable: true })
	memberFullName?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	memberImage?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	memberAddress?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	memberDesc?: string;

	// @Field yo'q: client bu maydonni yubora olmaydi
	deletedAt?: Date;
}
```

**Nega deyarli hamma maydon ixtiyoriy?** Update'da odam faqat o'zgartirmoqchi bo'lgan narsasini yuboradi. Faqat manzilni o'zgartirsa, qolgani bazada o'zgarmay qoladi.

`?` belgisi TypeScript uchun "bo'lmasligi mumkin", `nullable: true` esa GraphQL uchun "bo'lmasligi mumkin" degani.

---

## 5. Guard: kimligini tekshirish

Fayl: `components/auth/guards/auth.guard.ts` (asosiy qismi)

```ts
const request = context.getArgByIndex(2).req;    // GraphQL context ichidagi HTTP so'rov

const bearerToken = request.headers.authorization; // "Bearer eyJhbGci..."
if (!bearerToken) throw new BadRequestException(Message.TOKEN_NOT_EXIST); // token yo'q

const token = bearerToken.split(' ')[1],           // "Bearer" so'zini tashlab, tokenni olamiz
	authMember = await this.authService.verifyToken(token); // imzoni tekshiramiz
if (!authMember) throw new UnauthorizedException(Message.NOT_AUTHENTICATED);

request.body ??= {};                  // body bo'lmasa, bo'sh obyekt yaratamiz
request.body.authMember = authMember; // "bu so'rovni kim yubordi" ni yozib qo'yamiz
return true;                          // o'tkazamiz
```

`verifyToken` token ichidagi `_id` ni (u matn bo'lib keladi) yana MongoDB `ObjectId` ga aylantirib beradi.

---

## 6. `@AuthMember` decorator

Guard yozib qo'ygan foydalanuvchini parametr sifatida olib beradi.

```ts
const member = request.body?.authMember;      // guard qo'ygan foydalanuvchi

// @AuthMember('_id') -> data = '_id' -> faqat ID qaytadi
// @AuthMember()      -> data yo'q    -> butun obyekt qaytadi
if (member) return data ? member?.[data] : member;
else return null;
```

---

## 7. Resolver

Fayl: `components/member/member.resolver.ts`

```ts
@UseGuards(AuthGuard)        // avval token tekshiriladi
@Mutation(() => Member)      // bu o'zgartiruvchi so'rov, javobi: Member
public async updateMember(
	@Args('input') input: MemberUpdate,      // client yuborgan ma'lumot
	@AuthMember('_id') memberId: ObjectId,   // tokendan olingan ID
): Promise<Member> {
	console.log('Mutation: updateMember');
	Reflect.deleteProperty(input, '_id');    // client yuborgan _id ni o'chiramiz
	return await this.memberService.updateMember(memberId, input);
}
```

### Eng muhim g'oya: nega `_id` tokendan olinadi?

Ali o'z so'rovida `_id` o'rniga Valining ID'sini yozib yuborishi mumkin. Agar server shunga ishonsa, Ali Valining profilini o'zgartirib qo'yadi.

Token esa server maxfiy kaliti bilan imzolangan, uni soxtalashtirib bo'lmaydi. Shuning uchun:

- **kimni** o'zgartirish → tokendan
- **nimani** o'zgartirish → `input` dan

`Reflect.deleteProperty(input, '_id')` bu `delete input._id` bilan bir xil ish qiladi.

> Eslatma: DTO'da `_id` majburiy bo'lgani uchun client uni baribir yuborishi kerak, garchi `updateMember` uni e'tiborsiz qoldirsa ham.

---

## 8. Service

Fayl: `components/member/member.service.ts`

```ts
public async updateMember(memberId: ObjectId, input: MemberUpdate): Promise<Member> {
	const result: Member | null = await this.memberModel
		.findOneAndUpdate(
			{
				_id: memberId,                      // 1) kimni topamiz
				memberStatus: MemberStatus.ACTIVE,  //    faqat faol a'zoni
			},
			input,          // 2) nimani o'zgartiramiz
			{ new: true },  // 3) YANGILANGAN holatini qaytar
		)
		.exec();            // so'rovni bajarish

	// Topilmadi (masalan, bloklangan) -> xato
	if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

	// Token ichida eski ma'lumot bor, shuning uchun yangisini beramiz
	result.accessToken = await this.authService.createToken(result);
	return result;
}
```

### `findOneAndUpdate` qanday ishlaydi?

Bitta amalda **topadi** va **o'zgartiradi**.

| `new` | Qaytadigan natija |
|---|---|
| yozilmasa | eski holat (o'zgarishdan oldingi) |
| `true` | yangi holat |

> Loyihada Mongoose 9 ishlatilgan. Unda `new: true` eskirgan hisoblanadi, yangi yozilishi: `{ returnDocument: 'after' }`.

### Nega yangi token?

Token ichida a'zoning ma'lumotlari (nik, tur va h.k.) saqlanadi. Nik o'zgarsa, eski tokenda eski nik qoladi. Client javobdagi `accessToken` ni saqlab olishi kerak.

---

## 9. Admin uchun update

```ts
// Resolver
@Roles(MemberType.ADMIN)     // metodga "faqat ADMIN" degan yorliq
@UseGuards(RolesGuard)       // qorovul yorliqni o'qib, tokendagi memberType'ni solishtiradi
@Mutation(() => Member)
public async updateMemberByAdmin(@Args('input') input: MemberUpdate): Promise<Member> {
	return await this.memberService.updateMemberByAdmin(input);
}

// Service
public async updateMemberByAdmin(input: MemberUpdate): Promise<Member> {
	const result: Member | null = await this.memberModel
		// bu yerda _id input'dan olinadi: admin kimni xohlasa, o'shani tanlaydi
		.findOneAndUpdate({ _id: input._id }, input, { new: true })
		.exec();
	if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);
	return result;
}
```

| Farq | `updateMember` | `updateMemberByAdmin` |
|---|---|---|
| Guard | `AuthGuard` | `RolesGuard` |
| `_id` qayerdan | tokendan | input'dan |
| Status sharti | faqat `ACTIVE` | yo'q |
| Yangi token | beriladi | berilmaydi (token boshqa odamniki bo'lardi) |

---

## 10. Sinab ko'rish

GraphQL Playground'da. Avval `login` qilib `accessToken` oling.

```graphql
mutation {
  updateMember(input: {
    _id: "BU_YERGA_OZ_ID_INGIZ"
    memberFullName: "Ali Valiyev"
    memberAddress: "Seoul"
  }) {
    _id
    memberNick
    memberFullName
    memberAddress
    accessToken
  }
}
```

Pastdagi **HTTP HEADERS** bo'limiga:

```json
{ "Authorization": "Bearer BU_YERGA_TOKEN" }
```

---

## 11. Koddagi xatolar va tuzatish

Kodni o'qib chiqib topilgan muammolar (serverda ishga tushirib sinalmagan):

### 11.1. Parol hash qilinmayapti (jiddiy)

`signup` parolni shifrlaydi, lekin update shifrlamaydi. Natijada parol bazaga **ochiq matn** bo'lib yoziladi va keyingi `login` "Wrong password" beradi, chunki `bcrypt.compare` hash kutadi.

### 11.2. Har kim o'zini ADMIN qila oladi (jiddiy)

`updateMember` input'ida `memberType: ADMIN` yuborilsa, u saqlanadi.

### Tuzatilgan `updateMember`

```ts
public async updateMember(memberId: ObjectId, input: MemberUpdate): Promise<Member> {
	// YANGI: o'zini ADMIN qilishga ruxsat yo'q
	if (input.memberType === MemberType.ADMIN) {
		throw new BadRequestException(Message.NOT_ALLOWED_REQUEST);
	}

	// YANGI: parol yuborilgan bo'lsa, avval hash qilamiz
	if (input.memberPassword) {
		input.memberPassword = await this.authService.hashPassword(input.memberPassword);
	}

	const result: Member | null = await this.memberModel
		.findOneAndUpdate({ _id: memberId, memberStatus: MemberStatus.ACTIVE }, input, {
			returnDocument: 'after',
		})
		.exec();
	if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

	result.accessToken = await this.authService.createToken(result);
	return result;
}
```

`updateMemberByAdmin` ichiga ham parolni hash qiladigan `if` ni qo'shing.

`signup` da ham `memberType: ADMIN` yuborish mumkin, u yerga ham xuddi shu tekshiruv kerak.

### 11.3. Kichikroq narsalar

- **Band nik yoki telefon:** bazadagi `unique` indeks xato beradi (`E11000 duplicate key`), client tushunarsiz matn oladi. `try/catch` bilan `Message.USED_MEMBER_NICK_OR_PHONE` qaytargan yaxshi.
- **`deletedAt`:** status `DELETE` qilinganda bu sana yozilmayapti.
- **Eski token:** rol token ichidan o'qiladi. Admin kimningdir turini o'zgartirsa, eski token muddati (30 kun) tugaguncha eski rol bilan ishlayveradi.

---

## 12. Xulosa

1. **DTO** qanday ma'lumot qabul qilinishini belgilaydi.
2. **Guard** so'rov yuborgan odamni aniqlaydi.
3. **Decorator** o'sha odamning `_id` sini resolver'ga beradi.
4. **Resolver** so'rovni qabul qilib service'ga uzatadi.
5. **Service** `findOneAndUpdate` bilan yangilaydi va yangi token beradi.
6. Asosiy xavfsizlik qoidasi: **client yuborgan narsaga ishonmang**.
