# NESTAR: 6 va 7-dekabr commitlari, noldan to'liq tushuntirish

> Manba: `github.com/ironrabb/NESTAR`, `develop` branch
>
> | Sana | Commit | Xabar | Mavzu |
> |---|---|---|---|
> | 2026-12-06 | `63236e2` | Authentication jarayonini develop qilamiz | Parol hash + JWT token |
> | 2026-12-07 | `a945b07` | Authentication & Authorization: Guard va Custom Decoratorlar | Guard'lar + decorator'lar |

---

## MUNDARIJA

1. [Nazariya: noldan boshlaymiz](#1-nazariya-noldan-boshlaymiz)
2. [Tayyorgarlik: paketlar, .env, yordamchi fayllar](#2-tayyorgarlik)
3. [6-dekabr commiti: Authentication](#3-6-dekabr-commiti-63236e2--authentication)
4. [7-dekabr commiti: Guard va Decorator'lar](#4-7-dekabr-commiti-a945b07--guard-va-decoratorlar)
5. [Butun jarayon: boshidan oxirigacha misol](#5-butun-jarayon-boshidan-oxirigacha-misol)
6. [O'z loyihangizga qo'shish: bosqichma-bosqich](#6-oz-loyihangizga-qoshish)
7. [Ko'p uchraydigan xatolar va yechimlari](#7-kop-uchraydigan-xatolar)
8. [Kodda e'tibor berish kerak bo'lgan joylar](#8-kodda-etibor-berish-kerak-bolgan-joylar)
9. [O'zingizni tekshiring: savollar](#9-ozingizni-tekshiring)

---

# 1. NAZARIYA: NOLDAN BOSHLAYMIZ

Kodga o'tishdan oldin 8 ta tushunchani bilib olish kerak. Ularsiz kod "sehr"dek ko'rinadi.

## 1.1 Authentication va Authorization: farqi nima?

Bitta binoga kirishni misol qilib olaylik:

| | Authentication (autentifikatsiya) | Authorization (avtorizatsiya) |
|---|---|---|
| Savol | **"Sen kimsan?"** | **"Senga bunga ruxsat bormi?"** |
| Binoda | Qorovul pasportingizni tekshiradi | Kartangiz 5-qavatni ochadimi yoki yo'qmi |
| Bizning kodda | Token to'g'rimi va kimga tegishli | Foydalanuvchi turi ADMIN, AGENT yoki USER |
| Xato kodi | **401** Unauthorized | **403** Forbidden |
| Qaysi commitda | 6-dekabr (asosi) + 7-dekabr (`AuthGuard`) | 7-dekabr (`RolesGuard`) |

## 1.2 Parolni hash qilish (bcrypt)

**Muammo:** agar parol bazada `"1234"` ko'rinishida ochiq saqlansa va baza o'g'irlansa, hamma parollar ochilib qoladi.

**Yechim: hash.** Hash bu **bir tomonlama** o'zgartirish:
```
"1234"  ──bcrypt.hash──►  "$2a$10$N9qo8uLOickgx2ZMRZoMye.IjZAgcfl7p92ldGxad68LJZdL17lhW"
"$2a$10$N9qo..."  ──► "1234"   ❌ ORTGA QAYTARIB BO'LMAYDI
```

**Salt nima?** Salt bu tasodifiy qo'shimcha qator. Salt bo'lmasa, ikki kishining paroli `"1234"` bo'lsa, ularning hash'lari ham bir xil chiqadi va xaker buni sezadi. Salt tufayli har gal hash boshqacha bo'ladi:
```
hash("1234" + salt_A) = "$2a$10$AAA..."
hash("1234" + salt_B) = "$2a$10$BBB..."   ← parol bir xil, hash har xil
```
Salt hash'ning ichiga yozib qo'yiladi (`$2a$10$` dan keyingi 22 ta belgi). Shuning uchun uni alohida saqlash shart emas.

**Login paytida qanday solishtiriladi?** Bazadagi hash'ni ochib bo'lmaydi. `bcrypt.compare("1234", hash)` hash ichidan salt'ni oladi, kiritilgan parolni o'sha salt bilan qaytadan hash qiladi va ikki natijani solishtiradi.

## 1.3 JWT (JSON Web Token) nima?

Login bo'lgandan keyin foydalanuvchi har bir so'rovda parolini qayta yubormasligi kerak. Buning o'rniga server unga **token** beradi. Token xuddi kinoteatr chiptasiga o'xshaydi: uni bir marta olasiz, keyin har safar ko'rsatasiz.

JWT nuqta bilan ajratilgan **3 qismdan** iborat:
```
eyJhbGciOiJIUzI1NiJ9 . eyJfaWQiOiI2NTc...LCJtZW1iZXJOaWNrIjoiYWxpIn0 . SflKxwRJSMeKKF2QT4fwpM
└──── HEADER ────┘   └────────────── PAYLOAD ──────────────┘   └──── SIGNATURE ────┘
```

| Qism | Ichida nima bor | Izoh |
|---|---|---|
| Header | `{"alg":"HS256","typ":"JWT"}` | qaysi algoritm bilan imzolangani |
| Payload | `{"_id":"657...","memberNick":"ali","memberType":"USER", "iat":..., "exp":...}` | foydalanuvchi ma'lumotlari. `iat` token yaratilgan vaqt, `exp` muddati tugaydigan vaqt |
| Signature | `HMAC(header + payload, SECRET_TOKEN)` | **imzo**: tokenni soxtalashtirib bo'lmasligining sababi shu |

⚠️ **Muhim:** payload **shifrlanmagan**, u faqat base64 formatida. Uni istalgan odam jwt.io saytida ochib o'qiy oladi. Shuning uchun token ichiga **parol hech qachon qo'yilmaydi** (kodda `delete payload.memberPassword` qatori shuning uchun bor).

**Unda nega xaker tokenni o'zgartira olmaydi?** Agar u payload'dagi `"USER"` ni `"ADMIN"` ga almashtirsa, imzo endi mos kelmay qoladi. To'g'ri imzo yaratish uchun esa `SECRET_TOKEN` kerak, u faqat serverda saqlanadi.

## 1.4 Bearer token: client tokenni qanday yuboradi?

Client tokenni HTTP **header**'ida yuboradi:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJfaWQi...
               └─┬──┘ └──────────┬──────────────────┘
              so'z       tokenning o'zi
```
"Bearer" so'zi "egasi" degan ma'noni beradi: "kimda shu token bo'lsa, o'sha kirsin". Shuning uchun serverda `bearerToken.split(' ')[1]` yozib, faqat tokenning o'zini ajratib olamiz.

## 1.5 NestJS: Module, Provider, Dependency Injection, exports

```
AppModule
 └── ComponentsModule
      ├── MemberModule  ──imports──►  AuthModule
      │     providers: MemberResolver, MemberService     providers: AuthService
      │                                                  exports:   AuthService  ◄── tashqariga ochiq
      └── AuthModule
```

- **Module** bu "quti". Unda bitta mavzuga tegishli hamma narsa turadi.
- **Provider** bu NestJS o'zi yaratib beradigan class. Odatda u `@Injectable()` bilan belgilangan service bo'ladi.
- **Dependency Injection (DI):** `constructor(private authService: AuthService)` deb yozsangiz, `new AuthService()` ni o'zingiz chaqirmaysiz, NestJS uni **o'zi yaratib, berib yuboradi**.
- **exports:** sukut bo'yicha provider faqat o'z moduli ichida ko'rinadi. `AuthModule` `AuthService` ni **export** qilgan va `MemberModule` `AuthModule` ni **import** qilgan. Faqat shu ikkala shart bajarilganda `MemberService` ichida `AuthService` dan foydalanish mumkin bo'ladi.

> Bittasi esdan chiqsa, xato chiqadi: `Nest can't resolve dependencies of the MemberService (MemberModel, ?)`.

## 1.6 Decorator nima?

Decorator bu `@` bilan boshlanadigan maxsus funksiya. U class, metod yoki parametrga "yorliq yopishtiradi" yoki uning xulqini o'zgartiradi.

| Turi | Misol | Vazifasi |
|---|---|---|
| Class decorator | `@Injectable()`, `@Module()`, `@Resolver()` | class'ni NestJS'ga tanitadi |
| Metod decorator | `@Mutation()`, `@UseGuards()`, `@Roles()` | metodga ma'lumot yoki xulq qo'shadi |
| Parametr decorator | `@Args('input')`, `@AuthMember('_id')` | parametrga qiymat **olib beradi** |

7-dekabr commitida **o'zimizning** decorator'larimiz yaratiladi: `@Roles()` (metod uchun) va `@AuthMember()` (parametr uchun).

## 1.7 Guard nima va qachon ishlaydi?

Guard bu **"qorovul"**: u resolver metodiga **kirishdan oldin** ishlaydi.

```
Client so'rovi
   │
   ▼
[ Middleware ] → [ GUARD ] → [ Interceptor ] → [ Pipe (validation) ] → [ RESOLVER METODI ] → javob
                    │
                    ├── true qaytarsa      → so'rov davom etadi
                    └── exception tashlasa → so'rov to'xtaydi, client xato oladi
```
Guard bo'lish uchun class `CanActivate` interfeysini amalga oshirishi va `canActivate()` metodiga ega bo'lishi kerak.

## 1.8 ExecutionContext va `getArgByIndex(2)`

`ExecutionContext` bu "hozirgi so'rov haqidagi hamma ma'lumot". NestJS REST, GraphQL, WebSocket va boshqa turdagi so'rovlar bilan ishlay oladi, shuning uchun:
- `context.contextType` so'rov turini aytadi: `'http'`, `'graphql'` va hokazo.
- GraphQL'da har bir resolver 4 ta argument oladi: `(root, args, context, info)`.
```
indeks:   0       1       2          3
        root    args   context     info
                         └── .req  ← Express request (headers, body ...)
```
Shuning uchun kodda `context.getArgByIndex(2).req` yozilgan: bu "GraphQL context'idagi Express request'ni ber" degani.

**`Reflector` va `SetMetadata`:**
- `SetMetadata('roles', ['ADMIN'])` metodga `roles = ['ADMIN']` yorlig'ini yopishtiradi.
- `reflector.get('roles', context.getHandler())` hozir chaqirilayotgan metoddagi o'sha yorliqni o'qiydi.

---

# 2. TAYYORGARLIK

## 2.1 Kerakli paketlar
```bash
npm i @nestjs/jwt @nestjs/axios axios bcryptjs
npm i -D @types/bcryptjs
```
| Paket | Vazifasi |
|---|---|
| `@nestjs/jwt` | `JwtModule`, `JwtService` (token yaratish va tekshirish) |
| `@nestjs/axios` | `HttpModule` (tashqi API'larga so'rov yuborish, hozircha faqat import qilingan) |
| `bcryptjs` | parolni hash qilish |
| `bson` | `ObjectId` (alohida o'rnatish shart emas, `mongoose` bilan birga keladi) |

## 2.2 `.env` fayli
```env
PORT_API=3007
MONGO_DEV=mongodb+srv://...
SECRET_TOKEN=juda_uzun_va_hech_kim_topa_olmaydigan_maxfiy_soz_123
```
`SECRET_TOKEN` bu token'larni imzolaydigan kalit. U bo'lmasa token yaratilmaydi va `secretOrPrivateKey must have a value` degan xato chiqadi.
> `.env` faylini GitHub'ga **yuklamang**. U `.gitignore` ichida bo'lishi kerak.

## 2.3 Commitlarda ishlatiladigan yordamchi fayllar (ular oldindan mavjud)

**`libs/types/common.ts`**
```ts
// T: "kalitlari string, qiymati har qanday bo'lgan object" degani.
// payload kabi ichi oldindan noma'lum objectlar uchun ishlatiladi
export interface T {
	[key: string]: any;
}
```

**`libs/enums/common.enum.ts`** (bizga kerakli qismi)
```ts
export enum Message {
	// ...
	USED_MEMBER_NICK_OR_PHONE = 'Already used member nick or phone!',
	NO_MEMBER_NICK = 'No member with that member nick!',
	BLOCKED_USER = 'You have been blocked!',
	WRONG_PASSWORD = 'Wrong password, try again!',
	NOT_AUTHENTICATED = 'You are not authenticated, please login first!', // AuthGuard
	TOKEN_NOT_EXIST = 'Bearer Token is not provided!',                   // header'da token yo'q
	ONLY_SPECIFIC_ROLES_ALLOWED = 'Allowed only for members with specific roles!', // RolesGuard
	// ...
}
```
Agar sizda oxirgi uchtasi (`NOT_AUTHENTICATED`, `TOKEN_NOT_EXIST`, `ONLY_SPECIFIC_ROLES_ALLOWED`) yo'q bo'lsa, ularni qo'shing.

**`libs/enums/member.enum.ts`** (rollar)
```ts
export enum MemberType {
	USER = 'USER',   // oddiy foydalanuvchi
	AGENT = 'AGENT', // uy-joy e'lon beruvchi agent
	ADMIN = 'ADMIN', // administrator
}
```

---

# 3. 6-DEKABR COMMITI (`63236e2`): AUTHENTICATION

### Bu commitda nima qilindi?
1. `AuthModule` ichida JWT sozlandi.
2. Yangi `AuthService` yaratildi. Unda 4 ta metod bor: `hashPassword`, `comparePasswords`, `createToken`, `verifyToken`.
3. `MemberModule` ga `AuthModule` ulandi.
4. `MemberService` da signup parolni hash qiladi, login esa bcrypt bilan solishtiradi. Ikkalasi ham token qaytaradi.
5. `Member` DTO'ga `accessToken` maydoni qo'shildi.

```
apps/nestar-api/src/
├── components/auth/auth.module.ts       ← O'ZGARDI
├── components/auth/auth.service.ts      ← YANGI
├── components/member/member.module.ts   ← O'ZGARDI
├── components/member/member.service.ts  ← O'ZGARDI
└── libs/dto/member/member.ts            ← O'ZGARDI
```

---

## 3.1 `components/auth/auth.module.ts`

**Oldin** (bo'sh modul edi):
```ts
import { Module } from '@nestjs/common';

@Module({})
export class AuthModule {}
```

**6-dekabrdan keyin, to'liq:**
```ts
import { Module } from '@nestjs/common';
// HttpModule: tashqi API'larga HTTP so'rov yuborish uchun (ichida axios ishlaydi).
// Hozircha ishlatilmaydi, keyinchalik kerak bo'ladi
import { HttpModule } from '@nestjs/axios';
// JwtModule: JWT token bilan ishlash uchun NestJS moduli. U ichida JwtService'ni beradi
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';

@Module({
	imports: [
		HttpModule,
		// JwtModule'ni sozlab import qilamiz
		JwtModule.register({
			// Imzo kaliti. Template string `${...}` undefined bo'lsa ham uni "undefined" degan matnga aylantiradi
			secret: `${process.env.SECRET_TOKEN}`,
			// Har bir yangi token 30 kun amal qiladi, keyin foydalanuvchi qaytadan login qilishi kerak
			signOptions: { expiresIn: '30d' },
		}),
	],
	// Bu modul ichida NestJS AuthService'ni yaratadi
	providers: [AuthService],
	// Boshqa modullar AuthModule'ni import qilsa, AuthService'dan foydalana oladi
	exports: [AuthService],
})
export class AuthModule {}
```

**Qatorma-qator:**
- `JwtModule.register({...})`: bu **statik** sozlash, ya'ni qiymatlar fayl yuklangan paytdayoq o'qiladi.
- `` `${process.env.SECRET_TOKEN}` ``: bu yerda bitta xavf bor. Agar `.env` hali yuklanmagan bo'lsa, secret `"undefined"` degan **matn** bo'lib qoladi, xato ham chiqmaydi. 7-dekabrda aynan shu muammo tuzatildi (4.1 bo'limga qarang).
- `exports: [AuthService]`: buni yozmasak, `MemberService` `AuthService` ni ishlata olmaydi.

---

## 3.2 `components/auth/auth.service.ts` (YANGI fayl)

```ts
// @Injectable(): bu class'ni NestJS o'zi yaratib, kerakli joyga "inject" qiladi (Dependency Injection)
import { Injectable } from '@nestjs/common';
// JwtService: JwtModule beradigan servis. Unda signAsync (yaratish) va verifyAsync (tekshirish) bor
import { JwtService } from '@nestjs/jwt';
// bcryptjs'dagi hamma funksiyalarni "bcrypt" nomi ostida olamiz
import * as bcrypt from 'bcryptjs';
// Member: GraphQL DTO turi (foydalanuvchi qanday ko'rinishda bo'lishi)
import { Member } from '../../libs/dto/member/member';
// T: { [key: string]: any } ko'rinishidagi erkin object turi
import { T } from '../../libs/types/common';

@Injectable()
export class AuthService {
	// NestJS JwtService'ni avtomatik beradi (AuthModule'da JwtModule import qilingani uchun)
	// "private" yozilgani uchun bu avtomatik ravishda this.jwtService bo'lib qoladi
	constructor(private jwtService: JwtService) {}

	/* ==========================================================
	 * 1) PAROLNI HASH QILISH, signup paytida chaqiriladi
	 * ========================================================== */
	public async hashPassword(memberPassword: string): Promise<string> {
		// genSalt(): tasodifiy salt yaratadi. Standart "cost" 10 ga teng,
		// ya'ni hash 2^10 = 1024 marta aylantiriladi (sekin, shuning uchun xakerga ham qiyin)
		const salt = await bcrypt.genSalt();
		// parol + salt'dan hash yasaymiz. Natija "$2a$10$..." bilan boshlanadigan 60 belgili qator bo'ladi
		return await bcrypt.hash(memberPassword, salt);
	}

	/* ==========================================================
	 * 2) PAROLNI SOLISHTIRISH, login paytida chaqiriladi
	 * ========================================================== */
	// password       -> foydalanuvchi hozir kiritgan ochiq parol ("1234")
	// hashedPassword -> bazadagi hash ("$2a$10$...")
	public async comparePasswords(password: string, hashedPassword: string): Promise<boolean> {
		// bcrypt hash ichidan salt'ni oladi, password'ni xuddi o'sha salt bilan hash qiladi va solishtiradi
		return await bcrypt.compare(password, hashedPassword); // mos kelsa true, aks holda false
	}

	/* ==========================================================
	 * 3) TOKEN YARATISH, signup va login'dan keyin chaqiriladi
	 * ========================================================== */
	public async createToken(member: Member): Promise<string> {
		const payload: T = {}; // token ichiga solinadigan bo'sh object

		// NIMA UCHUN `_doc`?
		// memberModel.create() yoki findOne() oddiy object emas, MONGOOSE HUJJATI qaytaradi.
		// Uning ichida $__, $isNew kabi ko'plab xizmat maydonlari bor,
		// haqiqiy ma'lumotlar esa `_doc` ichida saqlanadi.
		// Shuning uchun: `_doc` bo'lsa uning kalitlarini, bo'lmasa (oddiy object bo'lsa) member'ning o'zinikini olamiz
		Object.keys(member['_doc'] ? member['_doc'] : member).map((ele) => {
			// har bir kalit uchun (_id, memberNick, memberType ...) qiymatni payload'ga ko'chiramiz
			payload[`${ele}`] = member[`${ele}`];
		});

		// XAVFSIZLIK: login paytida .select('+memberPassword') bilan parol hash'i ham kelgan.
		// JWT payload'ni istalgan odam o'qiy oladi, shuning uchun parolni ALBATTA o'chiramiz
		delete payload.memberPassword;

		// payload'ni SECRET_TOKEN bilan imzolaymiz va "header.payload.signature" ko'rinishidagi token qaytaramiz.
		// expiresIn: '30d' modul sozlamasidan avtomatik qo'shiladi
		return await this.jwtService.signAsync(payload);
	}

	/* ==========================================================
	 * 4) TOKENNI TEKSHIRISH, guard'lar ichida chaqiriladi (7-dekabr)
	 * ========================================================== */
	public async verifyToken(token: string): Promise<Member> {
		// verifyAsync quyidagilarni tekshiradi:
		//   - imzo SECRET_TOKEN bilan mos keladimi (token soxta emasmi)
		//   - muddati (exp) o'tib ketmaganmi
		// Muammo bo'lsa EXCEPTION tashlaydi (JsonWebTokenError yoki TokenExpiredError).
		// Hammasi joyida bo'lsa, payload'ni (ya'ni member ma'lumotlarini) qaytaradi
		const member = await this.jwtService.verifyAsync(token);
		return member;
	}
}
```

**Nega hamma metod `async`?** `bcrypt.hash` va `bcrypt.compare` ataylab **sekin** ishlaydi (taxminan 100 ms). Agar ular sinxron bo'lsa, server shu vaqt ichida boshqa so'rovlarga javob bera olmay qoladi. `await` serverni bloklamaydi.

---

## 3.3 `components/member/member.module.ts`

```ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MemberResolver } from './member.resolver';
import { MemberService } from './member.service';
import MemberSchema from '../../schemas/member.model';
import { AuthModule } from '../auth/auth.module'; // ← YANGI

@Module({
	imports: [
		// "Member" nomli Mongoose modelini ro'yxatdan o'tkazamiz,
		// shunda service ichida @InjectModel('Member') ishlaydi
		MongooseModule.forFeature([{ name: 'Member', schema: MemberSchema }]),
		// ← YANGI: AuthModule'ni import qilamiz. U AuthService'ni export qilgani uchun
		// MemberService constructor'ida AuthService'ni so'rash mumkin bo'ladi
		AuthModule,
	],
	providers: [MemberResolver, MemberService],
})
export class MemberModule {}
```

---

## 3.4 `components/member/member.service.ts`

**Oldin vs keyin (faqat o'zgargan qatorlar):**
```diff
- constructor(@InjectModel('Member') private readonly memberModel: Model<Member>) {}
+ constructor(
+     @InjectModel('Member') private readonly memberModel: Model<Member>,
+     private authService: AuthService,
+ ) {}

- // TODO: Hash password
+ input.memberPassword = await this.authService.hashPassword(input.memberPassword);

+ result.accessToken = await this.authService.createToken(result);

- const isMatch = memberPassword === response.memberPassword;
+ const isMatch = await this.authService.comparePasswords(input.memberPassword, response.memberPassword);

+ response.accessToken = await this.authService.createToken(response);
```

**6-dekabrdan keyin, to'liq:**
```ts
import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member } from '../../libs/dto/member/member';
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input';
import { Message } from '../../libs/enums/common.enum';
import { MemberStatus } from '../../libs/enums/member.enum';
import { AuthService } from '../auth/auth.service'; // ← YANGI

@Injectable()
export class MemberService {
	constructor(
		// MongoDB'dagi members kolleksiyasi bilan ishlash uchun Mongoose modeli
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		// ← YANGI: hash va token uchun AuthService (NestJS DI orqali beradi)
		private authService: AuthService,
	) {}

	/* ===================== SIGNUP ===================== */
	public async signup(input: MemberInput): Promise<Member> {
		// ← YANGI: bazaga yozishdan OLDIN ochiq parolni hash bilan almashtiramiz.
		// input.memberPassword: "1234"  →  "$2a$10$Xk9..."
		input.memberPassword = await this.authService.hashPassword(input.memberPassword);
		try {
			// Yangi foydalanuvchini bazaga yozamiz (parol endi hash ko'rinishida)
			const result = await this.memberModel.create(input);
			// TODO: Authentication via TOKEN
			// ← YANGI: ro'yxatdan o'tgan foydalanuvchi qaytadan login qilib o'tirmasligi uchun
			// darhol token yaratib, javobga qo'shamiz
			result.accessToken = await this.authService.createToken(result);
			return result; // GraphQL Member turida qaytadi, accessToken ham shu ichida
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			// memberNick va memberPhone schema'da unique. Takrorlansa MongoDB "duplicate key" xatosini beradi
			throw new BadRequestException(Message.USED_MEMBER_NICK_OR_PHONE);
		}
	}

	/* ===================== LOGIN ===================== */
	public async login(input: LoginInput): Promise<Member> {
		const { memberNick, memberPassword } = input; // destructuring: input ichidan ikkala maydonni ajratib olamiz

		const response: Member = await this.memberModel
			.findOne({ memberNick: memberNick }) // nick bo'yicha qidiramiz
			.select('+memberPassword')           // schema'da memberPassword `select: false`,
			                                     // ya'ni sukut bo'yicha qaytmaydi. "+" bilan majburan so'raymiz
			.exec();

		// 1-tekshiruv: foydalanuvchi umuman yo'q yoki o'chirilgan
		if (!response || response.memberStatus === MemberStatus.DELETE) {
			throw new InternalServerErrorException(Message.NO_MEMBER_NICK);
		// 2-tekshiruv: bloklangan
		} else if (response.memberStatus === MemberStatus.BLOCK) {
			throw new InternalServerErrorException(Message.BLOCKED_USER);
		}

		// TODO: Compare passwords
		// ← O'ZGARDI: oldin `memberPassword === response.memberPassword` yozilgan edi.
		// Endi bazada hash saqlanadi va "1234" === "$2a$10$..." hech qachon true bo'lmaydi.
		// Shuning uchun bcrypt.compare orqali solishtiramiz
		const isMatch = await this.authService.comparePasswords(input.memberPassword, response.memberPassword);
		if (!isMatch) throw new InternalServerErrorException(Message.WRONG_PASSWORD);

		// ← YANGI: hamma tekshiruvdan o'tdi, endi token beramiz
		// (createToken ichida parol payload'dan o'chiriladi)
		response.accessToken = await this.authService.createToken(response);
		return response;
	}

	public async updateMember(): Promise<string> {
		return 'updateMember executed!';
	}

	public async getMember(): Promise<string> {
		return 'getMember executed!';
	}
}
```

> **Diqqat:** signup'da `hashPassword` **try'dan tashqarida** turibdi. Hash bosqichida xato bo'lsa (bu kamdan-kam uchraydi), u `USED_MEMBER_NICK_OR_PHONE` deb noto'g'ri nomlanmaydi, global error handler'ga o'zi boradi.

---

## 3.5 `libs/dto/member/member.ts`

Bu GraphQL'ning **javob turi** (`@ObjectType`). U client so'ray oladigan maydonlarni belgilaydi. Mongoose schema'dan farqli o'laroq, bu bazaga hech narsa yozmaydi.

```ts
import { Field, Int, ObjectType } from '@nestjs/graphql';
import { ObjectId } from 'mongoose';
import { MemberAuthType, MemberStatus, MemberType } from '../../enums/member.enum';

// @ObjectType(): GraphQL schema'da "type Member { ... }" bo'lib chiqadi
@ObjectType()
export class Member {
	@Field(() => String) // GraphQL'da ObjectId turi yo'q, shuning uchun String deb ko'rsatiladi
	_id: ObjectId;

	@Field(() => MemberType)
	memberType: MemberType; // USER | AGENT | ADMIN, rollar shu maydon orqali tekshiriladi

	@Field(() => MemberStatus)
	memberStatus: MemberStatus; // ACTIVE | BLOCK | DELETE

	@Field(() => MemberAuthType)
	memberAuthType: MemberAuthType;

	@Field(() => String)
	memberPhone: string;

	@Field(() => String)
	memberNick: string;

	// @Field YO'Q! TypeScript'da maydon bor (service ishlata oladi),
	// lekin GraphQL schema'da yo'q, shuning uchun client parolni HECH QACHON ko'ra olmaydi
	memberPassword?: string;

	@Field(() => String, { nullable: true }) // nullable: qiymati null bo'lishi mumkin
	memberFullName?: string;

	@Field(() => String)
	memberImage: string;

	@Field(() => String, { nullable: true })
	memberAddress?: string;

	@Field(() => String, { nullable: true })
	memberDesc?: string;

	@Field(() => Int) // Int: GraphQL'da butun son
	memberProperties: number;

	@Field(() => Int)
	memberArticles: number;

	@Field(() => Int)
	memberFollowers: number;

	@Field(() => Int)
	memberFollowings: number;

	@Field(() => Int)
	memberPoints: number;

	@Field(() => Int)
	memberLikes: number;

	@Field(() => Int)
	memberViews: number;

	@Field(() => Int)
	memberComments: number;

	@Field(() => Int)
	memberRank: number;

	@Field(() => Int)
	memberWarnings: number;

	@Field(() => Int)
	memberBlocks: number;

	@Field(() => Date, { nullable: true })
	deletedAt?: Date;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	// ← YANGI
	// Token bazada SAQLANMAYDI (Mongoose schema'da bu maydon yo'q).
	// U faqat signup va login javobiga "yopishtiriladi".
	// nullable: true, chunki boshqa so'rovlarda (masalan getMember) bu maydon bo'sh keladi
	@Field(() => String, { nullable: true })
	accessToken?: string;
}
```

### 6-dekabr xulosasi
```
SIGNUP:
 "1234" ─► hashPassword ─► "$2a$10$..." ─► MongoDB'ga yoziladi
                                            │
                                            ▼
                                       createToken ─► javobda { ..., accessToken: "eyJ..." }

LOGIN:
 nick bo'yicha findOne ─► status tekshiriladi ─► comparePasswords("1234", "$2a$10$...")
                                                     │ true
                                                     ▼
                                                createToken ─► javobda accessToken
```
Shu bosqichda token **yaratiladi**, lekin hali hech qayerda **tekshirilmaydi**. Tekshirish 7-dekabr commitida qo'shiladi.

---

# 4. 7-DEKABR COMMITI (`a945b07`): GUARD VA DECORATOR'LAR

### Bu commitda nima qilindi?
1. `AuthModule` da `register` o'rniga `registerAsync` ishlatildi (`.env` muammosi tuzatildi).
2. `libs/config.ts` fayli yaratildi va unga `shapeIntoMongoObjectId` funksiyasi yozildi.
3. `verifyToken` endi `_id` ni ObjectId'ga aylantiradi.
4. **3 ta guard** yozildi: `AuthGuard`, `RolesGuard` va `WithoutGuard`.
5. **2 ta decorator** yozildi: `@Roles()` va `@AuthMember()`.
6. Resolver'da guard'lar ishlatildi va test uchun `checkAuth` hamda `checkAuthRoles` query'lari qo'shildi.
7. Service'ga admin metodlari uchun qoliplar qo'shildi.

```
apps/nestar-api/src/
├── components/auth/
│   ├── auth.module.ts                     ← O'ZGARDI
│   ├── auth.service.ts                    ← O'ZGARDI
│   ├── decorators/
│   │   ├── authMember.decorator.ts        ← YANGI
│   │   └── roles.decorator.ts             ← YANGI
│   └── guards/
│       ├── auth.guard.ts                  ← YANGI
│       ├── roles.guard.ts                 ← YANGI
│       └── without.guard.ts               ← YANGI
├── components/member/member.resolver.ts   ← O'ZGARDI
├── components/member/member.service.ts    ← O'ZGARDI
└── libs/config.ts                         ← YANGI
```

### 3 ta guard'ni solishtirish

| Guard | Kim o'tadi? | Token yo'q bo'lsa | Token buzuq bo'lsa | Qayerda ishlatiladi |
|---|---|---|---|---|
| `AuthGuard` | login qilgan har kim | ❌ 400 TOKEN_NOT_EXIST | ❌ xato | profilni tahrirlash, like bosish |
| `RolesGuard` | faqat `@Roles(...)` dagi rollar | ❌ 400 | ❌ xato / 403 | admin panel, agent e'lon qo'shishi |
| `WithoutGuard` | **hamma** | ✅ o'tadi (`authMember = null`) | ✅ o'tadi (`null`) | ochiq sahifalar, login qilganni ham taniydi |

---

## 4.1 `components/auth/auth.module.ts` (o'zgardi)

```diff
- JwtModule.register({
-     secret: `${process.env.SECRET_TOKEN}`,
-     signOptions: { expiresIn: '30d' },
- }),
+ JwtModule.registerAsync({
+     useFactory: () => ({
+         secret: process.env.SECRET_TOKEN,
+         signOptions: { expiresIn: '30d' },
+     }),
+ }),
```

**To'liq:**
```ts
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';

@Module({
	imports: [
		HttpModule,
		// registerAsync + useFactory: sozlamalar OBJECT sifatida emas, FUNKSIYA sifatida beriladi
		JwtModule.registerAsync({
			// useFactory: NestJS bu funksiyani modulni yaratayotgan paytda chaqiradi
			useFactory: () => ({
				secret: process.env.SECRET_TOKEN, // endi template string yo'q, ya'ni "undefined" matni hosil bo'lmaydi
				signOptions: { expiresIn: '30d' },
			}),
		}),
	],
	providers: [AuthService],
	exports: [AuthService],
})
export class AuthModule {}
```

**Nima uchun o'zgartirildi? Vaqt tartibini ko'raylik:**
```
1. Node fayllarni import qiladi  → auth.module.ts o'qiladi
     register({...}) shu ZAHOTI process.env.SECRET_TOKEN ni o'qiydi  ← .env hali yuklanmagan bo'lishi mumkin! ❌
2. AppModule'da ConfigModule.forRoot() .env faylini yuklaydi
3. NestJS modullarni yaratadi
     useFactory() SHU YERDA chaqiriladi  ← .env allaqachon yuklangan ✅
```

---

## 4.2 `libs/config.ts` (YANGI)

```ts
// bson: MongoDB ma'lumot formati kutubxonasi. ObjectId class'i shu yerda joylashgan.
// mongoose uni o'zi bilan birga o'rnatadi, shuning uchun npm i qilish shart emas
import { ObjectId } from 'bson';

/**
 * Qiymatni MongoDB ObjectId'ga aylantiradi.
 *
 * MUAMMO: JWT ichida faqat JSON saqlanadi. ObjectId esa JSON'ga o'tganda oddiy STRINGga aylanadi:
 *   bazada:     ObjectId("657a1b2c3d4e5f6a7b8c9d0e")
 *   token'dan:  "657a1b2c3d4e5f6a7b8c9d0e"    ← oddiy string
 * Keyinchalik { memberId: "657a..." } bilan qidirsak yoki solishtirsak, ba'zi joylarda mos kelmay qoladi.
 *
 * YECHIM: string bo'lsa ObjectId'ga aylantiramiz, aks holda (allaqachon ObjectId bo'lsa) o'zini qaytaramiz
 */
export const shapeIntoMongoObjectId = (target: any) => {
	return typeof target === 'string' ? new ObjectId(target) : target;
};
```

---

## 4.3 `components/auth/auth.service.ts` (o'zgardi, to'liq)

```diff
+ import { shapeIntoMongoObjectId } from '../../libs/config';
  ...
  const member = await this.jwtService.verifyAsync(token);
+ member._id = shapeIntoMongoObjectId(member._id);
  return member;
```

```ts
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Member } from '../../libs/dto/member/member';
import { T } from '../../libs/types/common';
import { shapeIntoMongoObjectId } from '../../libs/config'; // ← YANGI

@Injectable()
export class AuthService {
	constructor(private jwtService: JwtService) {}

	// O'zgarmadi (3.2 bo'limga qarang)
	public async hashPassword(memberPassword: string): Promise<string> {
		const salt = await bcrypt.genSalt();
		return await bcrypt.hash(memberPassword, salt);
	}

	// O'zgarmadi
	public async comparePasswords(password: string, hashedPassword: string): Promise<boolean> {
		return await bcrypt.compare(password, hashedPassword);
	}

	// O'zgarmadi
	public async createToken(member: Member): Promise<string> {
		const payload: T = {};
		Object.keys(member['_doc'] ? member['_doc'] : member).map((ele) => {
			payload[`${ele}`] = member[`${ele}`];
		});
		delete payload.memberPassword;

		return await this.jwtService.signAsync(payload);
	}

	public async verifyToken(token: string): Promise<Member> {
		const member = await this.jwtService.verifyAsync(token);
		// ← YANGI: token'dan kelgan string _id'ni haqiqiy ObjectId'ga qaytaramiz.
		// Endi resolver'da @AuthMember('_id') to'g'ridan-to'g'ri ObjectId bo'lib keladi
		member._id = shapeIntoMongoObjectId(member._id);
		return member;
	}
}
```

---

## 4.4 `auth/guards/auth.guard.ts` (YANGI): "faqat login qilganlar"

```ts
// CanActivate     : guard interfeysi (canActivate metodi bo'lishi shart)
// ExecutionContext: joriy so'rov haqidagi ma'lumot
// BadRequestException (400), UnauthorizedException (401): xato turlari
import { BadRequestException, CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';
// Absolyut yo'l: tsconfig'da baseUrl "./" bo'lgani uchun "apps/..." deb yozish mumkin
import { Message } from 'apps/nestar-api/src/libs/enums/common.enum';

@Injectable() // guard ham provider, shuning uchun DI orqali AuthService'ni oladi
export class AuthGuard implements CanActivate {
	constructor(private authService: AuthService) {}

	// NestJS buni resolver metodidan OLDIN chaqiradi.
	// "ExecutionContext | any": TypeScript contextType === 'graphql' deb yozishga ruxsat berishi uchun
	async canActivate(context: ExecutionContext | any): Promise<boolean> {
		console.info('--- @guard() Authentication [AuthGuard] ---');

		// Faqat GraphQL so'rovlarini tekshiramiz
		if (context.contextType === 'graphql') {
			// GraphQL resolver argumentlari: [root, args, CONTEXT, info]
			// context.req: Express'ning request obyekti
			const request = context.getArgByIndex(2).req;

			// 1-QADAM: header'dan tokenni olamiz → "Bearer eyJhbGci..."
			const bearerToken = request.headers.authorization;
			// Token umuman yuborilmagan bo'lsa, 400 Bad Request
			if (!bearerToken) throw new BadRequestException(Message.TOKEN_NOT_EXIST);

			// 2-QADAM: "Bearer eyJ..." → split(' ') → ["Bearer", "eyJ..."] → [1] = faqat token
			const token = bearerToken.split(' ')[1],
				// 3-QADAM: tokenni tekshiramiz. Soxta yoki eskirgan bo'lsa, verifyToken o'zi exception tashlaydi
				authMember = await this.authService.verifyToken(token);
			// Qo'shimcha himoya: natija bo'sh bo'lsa, 401 Unauthorized
			if (!authMember) throw new UnauthorizedException(Message.NOT_AUTHENTICATED);

			console.log('memberNick[auth] =>', authMember.memberNick);

			// 4-QADAM: ENG MUHIM QATOR
			// Topilgan foydalanuvchini request.body ichiga "yopishtirib" qo'yamiz.
			// Bitta so'rov davomida request obyekti bitta bo'ladi, shuning uchun
			// keyinroq @AuthMember decorator aynan shu joydan o'qiy oladi
			request.body.authMember = authMember;

			return true; // ✅ o'tkazamiz, so'rov resolver metodiga boradi
		}

		// description => http, rpc, gprs and etc are ignored
		// REST, RPC kabi turlar hozircha qo'llab-quvvatlanmaydi.
		// (Bu yerda hech narsa qaytarilmaydi, ya'ni undefined. NestJS buni false deb qabul qiladi va so'rovni to'xtatadi)
	}
}
```

---

## 4.5 `auth/guards/roles.guard.ts` (YANGI): "faqat ma'lum rollar"

```ts
// ForbiddenException: 403, ya'ni "kim ekaningni bilaman, lekin senga ruxsat yo'q"
import { BadRequestException, CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
// Reflector: @Roles() orqali metodga yozilgan metadata'ni o'qiydigan NestJS vositasi
import { Reflector } from '@nestjs/core';
import { AuthService } from '../auth.service';
import { Message } from 'apps/nestar-api/src/libs/enums/common.enum';

@Injectable()
export class RolesGuard implements CanActivate {
	constructor(
		private reflector: Reflector,     // metadata o'qish uchun
		private authService: AuthService, // tokenni tekshirish uchun
	) {}

	async canActivate(context: ExecutionContext | any): Promise<boolean> {
		// 1-QADAM: hozir chaqirilayotgan metodda @Roles(...) bormi?
		// context.getHandler() resolver metodining o'zini qaytaradi (masalan getAllMembersByAdmin).
		// Natija: ['ADMIN'] yoki ['USER','AGENT'] yoki undefined
		const roles = this.reflector.get<string[]>('roles', context.getHandler());
		// @Roles qo'yilmagan bo'lsa, rol bo'yicha cheklov yo'q, o'tkazamiz
		if (!roles) return true;

		console.info(`--- @guard() Authentication [RolesGuard]: ${roles} ---`);

		if (context.contextType === 'graphql') {
			const request = context.getArgByIndex(2).req;
			const bearerToken = request.headers.authorization;
			if (!bearerToken) throw new BadRequestException(Message.TOKEN_NOT_EXIST);

			const token = bearerToken.split(' ')[1],
				authMember = await this.authService.verifyToken(token),
				// 2-QADAM: foydalanuvchining roli ruxsat berilganlar ro'yxatida bormi?
				// Misol: roles = ['USER','AGENT'], authMember.memberType = 'AGENT'
				//        indexOf('AGENT') = 1 → 1 > -1 → true ✅
				//        memberType = 'ADMIN' bo'lsa → indexOf = -1 → false ❌
				hasRole = () => roles.indexOf(authMember.memberType) > -1,
				hasPermission: boolean = hasRole();

			// 3-QADAM: foydalanuvchi yo'q YOKI ruxsati yo'q bo'lsa, 403 Forbidden
			if (!authMember || !hasPermission) throw new ForbiddenException(Message.ONLY_SPECIFIC_ROLES_ALLOWED);

			console.log('memberNick[roles] =>', authMember.memberNick);
			// 4-QADAM: AuthGuard'dagidek, foydalanuvchini request'ga qo'yamiz
			request.body.authMember = authMember;
			return true;
		}

		// description => http, rpc, gprs and etc are ignored
	}
}
```

> **Eslatma:** `RolesGuard` o'zi tokenni ham tekshiradi. Shuning uchun `@UseGuards(AuthGuard, RolesGuard)` deb ikkalasini birga yozish **shart emas**, `RolesGuard` ning o'zi yetarli.

---

## 4.6 `auth/guards/without.guard.ts` (YANGI): "hamma o'tadi, lekin taniladi"

```ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthService } from '../auth.service';

/**
 * Bu guard HECH KIMNI TO'XTATMAYDI, har doim true qaytaradi.
 * Unda nega kerak? Foydalanuvchini ANIQLASH uchun.
 *
 * Misol: uy e'lonini (property) hamma ko'ra oladi, mehmon ham.
 * Lekin login qilgan odamga qo'shimcha ma'lumot ko'rsatish kerak: "siz bu e'longa like bosgansiz ❤️".
 * Buning uchun kim kirganini bilish kerak, lekin mehmonni ham to'xtatmaslik kerak.
 */
@Injectable()
export class WithoutGuard implements CanActivate {
	constructor(private authService: AuthService) {}

	async canActivate(context: ExecutionContext | any): Promise<boolean> {
		console.info('--- @guard() Authentication [WithoutGuard] ---');

		if (context.contextType === 'graphql') {
			// Vergul bilan ikkita const bir qatorda e'lon qilingan
			const request = context.getArgByIndex(2).req,
				bearerToken = request.headers.authorization;

			if (bearerToken) {
				// Token yuborilgan, tekshirib ko'ramiz
				try {
					const token = bearerToken.split(' ')[1],
						authMember = await this.authService.verifyToken(token);
					request.body.authMember = authMember; // ✅ token to'g'ri, foydalanuvchi aniqlandi
				} catch (err) {
					// Token buzuq yoki muddati o'tgan. AuthGuard bu yerda xato tashlardi,
					// WithoutGuard esa xatoni "yutib yuboradi" va foydalanuvchini mehmon deb hisoblaydi
					request.body.authMember = null;
				}
			} else request.body.authMember = null; // token umuman yo'q, ya'ni mehmon

			// ?.  (optional chaining): authMember null bo'lsa, .memberNick ga murojaat qilganda xato bermaydi, undefined qaytaradi
			// ??  (nullish coalescing): chap tomon null yoki undefined bo'lsa, 'none' olinadi
			console.log('memberNick[without] =>', request.body.authMember?.memberNick ?? 'none');
			return true; // ✅ har doim o'tkazamiz
		}

		// description => http, rpc, gprs and etc are ignored
	}
}
```
> Bu commitda `WithoutGuard` hali hech qayerda ishlatilmagan. U keyingi darslarda kerak bo'ladi (masalan `getMember`, `getProperty` uchun).

---

## 4.7 `auth/decorators/roles.decorator.ts` (YANGI)

```ts
// SetMetadata(kalit, qiymat): metodga "yashirin yorliq" yopishtiradigan NestJS funksiyasi
import { SetMetadata } from '@nestjs/common';

// Roles: o'zimizning decorator'imiz.
// ...roles (rest parameter): nechta argument berilsa, hammasini bitta massivga yig'adi:
//   @Roles('ADMIN')          → roles = ['ADMIN']
//   @Roles('USER', 'AGENT')  → roles = ['USER', 'AGENT']
// Natijada metodga { 'roles': [...] } metadata'si yoziladi.
// RolesGuard ichida reflector.get('roles', ...) aynan shu kalit bo'yicha o'qiydi.
// ⚠️ Ikkala joyda kalit bir xil bo'lishi SHART: 'roles' === 'roles'
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
```

---

## 4.8 `auth/decorators/authMember.decorator.ts` (YANGI)

```ts
// createParamDecorator: o'zimizning PARAMETR decorator'imizni yaratish uchun NestJS funksiyasi
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * @AuthMember(): guard aniqlagan foydalanuvchini resolver parametriga olib beradi.
 *
 * Ishlatilishi:
 *   metod(@AuthMember() member: Member)             → butun foydalanuvchi obyekti
 *   metod(@AuthMember('_id') id: ObjectId)          → faqat _id
 *   metod(@AuthMember('memberNick') nick: string)   → faqat memberNick
 *
 * data    → qavs ichiga yozilgan qiymat: '_id', 'memberNick' yoki undefined
 * context → joriy so'rov
 */
export const AuthMember = createParamDecorator((data: string, context: ExecutionContext | any) => {
	let request: any;

	if (context.contextType === 'graphql') {
		// GraphQL'da request 2-indeksdagi context ichida turadi
		request = context.getArgByIndex(2).req;
		if (request.body.authMember) {
			// Foydalanuvchi obyektiga uning token header'ini ham qo'shib qo'yamiz.
			// Keyinchalik boshqa servisga shu token bilan so'rov yuborish kerak bo'lsa, foydali bo'ladi
			request.body.authMember.authorization = request.headers?.authorization;
		}
	} else request = context.switchToHttp().getRequest(); // oddiy REST (controller) so'rovi bo'lsa

	// Guard oldinroq `request.body.authMember = ...` qilib qo'ygan qiymatni olamiz
	const member = request.body.authMember;

	if (member) return data ? member?.[data] : member; // data berilgan bo'lsa member[data], aks holda butun member
	else return null; // guard qo'yilmagan yoki mehmon bo'lsa null
});
```

**Guard va decorator bir-biri bilan qanday bog'langan:**
```
    GUARD                               DECORATOR
request.body.authMember = {...}  ──►  const member = request.body.authMember
          (yozadi)                              (o'qiydi)
```
⚠️ Guard bo'lmasa, `@AuthMember()` doim `null` qaytaradi. Shuning uchun `@AuthMember` ishlatilgan har bir metodda `@UseGuards(...)` bo'lishi kerak.

---

## 4.9 `components/member/member.resolver.ts` (o'zgardi, to'liq)

```ts
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';                              // ← YANGI: metodga guard ulash
import { MemberService } from './member.service';
import { AuthGuard } from '../auth/guards/auth.guard';                   // ← YANGI
import { AuthMember } from '../auth/decorators/authMember.decorator';    // ← YANGI
import { ObjectId } from 'mongoose';                                     // ← YANGI: memberId turi uchun
import { Roles } from '../auth/decorators/roles.decorator';              // ← YANGI
import { RolesGuard } from '../auth/guards/roles.guard';                 // ← YANGI
import { MemberType } from '../../libs/enums/member.enum';               // ← YANGI: USER | AGENT | ADMIN
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input';
import { Member } from '../../libs/dto/member/member';

@Resolver() // GraphQL resolver: REST'dagi controller'ning GraphQL'dagi muqobili
export class MemberResolver {
	constructor(private readonly memberService: MemberService) {}

	/* =========== OCHIQ: token kerak emas =========== */

	@Mutation(() => Member) // Mutation: ma'lumotni o'zgartiradigan amal. Member turida javob qaytaradi
	public async signup(@Args('input') input: MemberInput): Promise<Member> {
		console.log('Mutation: signup');
		console.log('input:', input);
		return this.memberService.signup(input);
	}

	@Mutation(() => Member)
	public async login(@Args('input') input: LoginInput): Promise<Member> {
		console.log('Mutation: login');
		return this.memberService.login(input);
	}

	/* =========== FAQAT LOGIN QILGANLAR: AuthGuard =========== */

	@UseGuards(AuthGuard) // ← YANGI: token bo'lmasa, bu metodga yetib kelmaydi
	@Mutation(() => String)
	// ← O'ZGARDI: @AuthMember('_id') token egasining faqat _id'sini beradi.
	// Kelajakda: "foydalanuvchi FAQAT O'ZINING profilini tahrirlay oladi" degan qoida shu id orqali bajariladi
	public async updateMember(@AuthMember('_id') memberId: ObjectId): Promise<string> {
		console.log('Mutation: updateMember');
		return this.memberService.updateMember();
	}

	// ← YANGI: TEST query. Token ishlayaptimi, shuni tekshirish uchun yozilgan
	@UseGuards(AuthGuard)
	@Query(() => String) // Query: faqat o'qish uchun
	public async checkAuth(@AuthMember('memberNick') memberNick: string): Promise<string> {
		console.log('Query: checkAuth');
		console.log('memberNick:', memberNick);
		return `Hi ${memberNick}`; // → "Hi ali"
	}

	/* =========== FAQAT USER yoki AGENT: RolesGuard =========== */

	// ← YANGI: TEST query. Rol tekshiruvi ishlayaptimi, shuni ko'rish uchun
	@Roles(MemberType.USER, MemberType.AGENT) // 1) metadata: roles = ['USER', 'AGENT']
	@UseGuards(RolesGuard)                    // 2) RolesGuard shu metadata'ni o'qib, tekshiradi
	@Query(() => String)
	public async checkAuthRoles(@AuthMember() authMember: Member): Promise<string> {
		// @AuthMember() qavsi bo'sh, shuning uchun BUTUN foydalanuvchi obyekti keladi
		console.log('Query: checkAuthRoles');
		return `Hi ${authMember.memberNick}, you are ${authMember.memberType} (memberId: ${authMember._id})`;
	}

	/* =========== Hozircha ochiq =========== */
	@Query(() => String)
	public async getMember(): Promise<string> {
		console.log('Query: getMember');
		return this.memberService.getMember();
	}

	/** ADMIN **/

	/* =========== FAQAT ADMIN =========== */
	@Roles(MemberType.ADMIN) // ← YANGI
	@UseGuards(RolesGuard)   // ← YANGI
	@Mutation(() => String)
	public async getAllMembersByAdmin(@AuthMember() authMember: Member): Promise<string> {
		console.log('authMember.memberType:', authMember.memberType); // → ADMIN
		return this.memberService.getAllMembersByAdmin();
	}

	// Authorization: ADMIN
	// ← YANGI: hozircha QOLIP, guard keyingi darslarda qo'yiladi
	@Mutation(() => String)
	public async updateMemberByAdmin(): Promise<string> {
		console.log('Mutation: updateMemberByAdmin');
		return this.memberService.updateMemberByAdmin();
	}
}
```

**Decorator'lar qaysi tartibda ishlaydi?** Decorator'lar pastdan yuqoriga qarab qo'llanadi, lekin bu yerda tartib unchalik muhim emas: `@Roles` faqat metadata yozadi, `@UseGuards` esa so'rov kelganda ishlaydi va o'sha metadata'ni o'qiydi. Odatda `@Roles` → `@UseGuards` → `@Query/@Mutation` tartibida yoziladi, chunki shunday o'qish oson.

---

## 4.10 `components/member/member.service.ts` (o'zgardi, to'liq)

```ts
import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Member } from '../../libs/dto/member/member';
import { LoginInput, MemberInput } from '../../libs/dto/member/member.input';
import { Message } from '../../libs/enums/common.enum';
import { MemberStatus } from '../../libs/enums/member.enum';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class MemberService {
	constructor(
		@InjectModel('Member') private readonly memberModel: Model<Member>,
		private authService: AuthService,
	) {}

	// signup: 6-dekabrdagi bilan bir xil (izohlar 3.4 bo'limda)
	public async signup(input: MemberInput): Promise<Member> {
		input.memberPassword = await this.authService.hashPassword(input.memberPassword);
		try {
			const result = await this.memberModel.create(input);
			// TODO: Authentication via TOKEN
			result.accessToken = await this.authService.createToken(result);
			return result;
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(Message.USED_MEMBER_NICK_OR_PHONE);
		}
	}

	// login: 6-dekabrdagi bilan bir xil
	public async login(input: LoginInput): Promise<Member> {
		const { memberNick, memberPassword } = input;
		const response: Member = await this.memberModel
			.findOne({ memberNick: memberNick })
			.select('+memberPassword')
			.exec();

		if (!response || response.memberStatus === MemberStatus.DELETE) {
			throw new InternalServerErrorException(Message.NO_MEMBER_NICK);
		} else if (response.memberStatus === MemberStatus.BLOCK) {
			throw new InternalServerErrorException(Message.BLOCKED_USER);
		}

		// TODO: Compare passwords
		const isMatch = await this.authService.comparePasswords(input.memberPassword, response.memberPassword);
		if (!isMatch) throw new InternalServerErrorException(Message.WRONG_PASSWORD);

		response.accessToken = await this.authService.createToken(response);
		return response;
	}

	public async updateMember(): Promise<string> {
		return 'updateMember executed!';
	}

	public async getMember(): Promise<string> {
		return 'getMember executed!';
	}

	// ← YANGI: admin metodlari uchun QOLIPlar. Haqiqiy logika keyingi darslarda yoziladi
	public async getAllMembersByAdmin(): Promise<string> {
		return 'getAllMembersByAdmin executed!';
	}

	public async updateMemberByAdmin(): Promise<string> {
		return 'updateMemberByAdmin executed!';
	}
}
```

---

# 5. BUTUN JARAYON: BOSHIDAN OXIRIGACHA MISOL

Serverni ishga tushiring (`npm run start:dev`) va brauzerda `http://localhost:3007/graphql` ni oching (port `.env` dagi `PORT_API` ga qarab, u bo'lmasa 3000).

### 1-qadam: Signup
```graphql
mutation {
  signup(input: { memberNick: "ali", memberPhone: "01012345678", memberPassword: "1234" }) {
    _id
    memberNick
    memberType
    accessToken
  }
}
```
Javob:
```json
{
  "data": {
    "signup": {
      "_id": "657a1b2c3d4e5f6a7b8c9d0e",
      "memberNick": "ali",
      "memberType": "USER",
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOi..."
    }
  }
}
```
MongoDB Compass'da bazani ochib qarang: `memberPassword` maydonida `"$2a$10$..."` turgan bo'lishi kerak ✅

### 2-qadam: Login
```graphql
mutation {
  login(input: { memberNick: "ali", memberPassword: "1234" }) {
    memberNick
    accessToken
  }
}
```

### 3-qadam: Tokenni header'ga qo'yish
Playground'ning pastki qismidagi **HTTP HEADERS** bo'limiga yozing:
```json
{ "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOi..." }
```

### 4-qadam: `checkAuth` (AuthGuard testi)
```graphql
query { checkAuth }
```
| Holat | Natija |
|---|---|
| Token to'g'ri | `"Hi ali"` ✅ |
| Header'da token yo'q | `Bearer Token is not provided!` ❌ |
| Token buzilgan (bitta harf o'zgartirilgan) | `invalid signature` ❌ |

Terminalda quyidagilar chiqadi:
```
--- @guard() Authentication [AuthGuard] ---
memberNick[auth] => ali
Query: checkAuth
memberNick: ali
```

### 5-qadam: `checkAuthRoles` (RolesGuard testi)
```graphql
query { checkAuthRoles }
```
| Foydalanuvchi turi | Natija |
|---|---|
| USER | `"Hi ali, you are USER (memberId: 657a...)"` ✅ |
| AGENT | `"Hi ..., you are AGENT ..."` ✅ |
| ADMIN | `Allowed only for members with specific roles!` ❌ (403) |

### 6-qadam: `getAllMembersByAdmin` (faqat ADMIN)
```graphql
mutation { getAllMembersByAdmin }
```
USER bilan sinab ko'rsangiz ❌ 403 chiqadi. Sinash uchun MongoDB Compass'da o'zingizning `memberType` maydoningizni `"ADMIN"` ga o'zgartiring, **qaytadan login qiling** (eski token ichida hali "USER" yozilgan) va yangi token bilan yuboring. Shunda ✅ `"getAllMembersByAdmin executed!"` chiqadi.

> 💡 Muhim tushuncha: token ichidagi ma'lumot login paytidagi holatni aks ettiradi. Bazada rol o'zgarsa ham, eski token ichida eski rol qolaveradi.

---

# 6. O'Z LOYIHANGIZGA QO'SHISH

Quyidagi tartibda bajaring:

### 6-dekabr qismi
- [ ] 1. `npm i @nestjs/jwt @nestjs/axios axios bcryptjs` va `npm i -D @types/bcryptjs`
- [ ] 2. `.env` ga `SECRET_TOKEN=...` qo'shing
- [ ] 3. `auth/auth.module.ts` ni yangilang (darhol `registerAsync` versiyasini yozsangiz ham bo'ladi)
- [ ] 4. `auth/auth.service.ts` ni yarating
- [ ] 5. `member.module.ts` ning `imports` qismiga `AuthModule` ni qo'shing
- [ ] 6. `member.service.ts` ga hash, compare va token qatorlarini qo'shing
- [ ] 7. `dto/member/member.ts` ga `accessToken` maydonini qo'shing
- [ ] 8. ⚠️ **Eski foydalanuvchilarni o'chiring yoki qayta ro'yxatdan o'tkazing**: ularning paroli bazada ochiq holda turibdi, `bcrypt.compare` esa ular bilan ishlamaydi
- [ ] 9. Signup va login'ni test qiling, javobda `accessToken` chiqishi kerak
- [ ] 10. Commit: `git commit -m "feat: develop authentication (bcrypt + JWT)"`

### 7-dekabr qismi
- [ ] 11. `libs/config.ts` ni yarating
- [ ] 12. `auth.service.ts` dagi `verifyToken` ga `shapeIntoMongoObjectId` qatorini qo'shing
- [ ] 13. `common.enum.ts` da `NOT_AUTHENTICATED`, `TOKEN_NOT_EXIST` va `ONLY_SPECIFIC_ROLES_ALLOWED` bor-yo'qligini tekshiring
- [ ] 14. `auth/guards/` papkasini ochib, ichida 3 ta guard yarating
- [ ] 15. `auth/decorators/` papkasini ochib, ichida 2 ta decorator yarating
- [ ] 16. `member.resolver.ts` va `member.service.ts` ni yangilang
- [ ] 17. 5-bo'limdagi testlarni bittadan bajarib chiqing
- [ ] 18. Commit: `git commit -m "feat: develop guards and custom decorators"`

---

# 7. KO'P UCHRAYDIGAN XATOLAR

| Xato matni | Sababi | Yechimi |
|---|---|---|
| `Nest can't resolve dependencies of the MemberService (MemberModel, ?)` | `MemberModule` `AuthModule` ni import qilmagan yoki `AuthModule` `AuthService` ni export qilmagan | 1.5 bo'limga qarang. `imports: [..., AuthModule]` va `exports: [AuthService]` ni tekshiring |
| `Nest can't resolve dependencies of the AuthService (?)` | `AuthModule` da `JwtModule` import qilinmagan | `imports` ga `JwtModule.registerAsync(...)` ni qo'shing |
| `secretOrPrivateKey must have a value` | `.env` da `SECRET_TOKEN` yo'q yoki `.env` yuklanmagan | `.env` ni tekshiring. `AppModule` da `ConfigModule.forRoot()` bo'lishi kerak |
| `invalid signature` | token boshqa secret bilan yaratilgan (masalan secret'ni o'zgartirgansiz) | qaytadan login qilib, yangi token oling |
| `jwt expired` | token muddati (30 kun) tugagan | qaytadan login qiling |
| `jwt malformed` | header'ga `Bearer` so'zisiz faqat token yozilgan, yoki aksincha | `"Bearer <token>"` ko'rinishida, o'rtasida **bitta bo'sh joy** bilan yozing |
| `Wrong password` (parol to'g'ri bo'lsa ham) | foydalanuvchi hash'gacha bo'lgan davrda yaratilgan, paroli bazada ochiq turibdi | o'sha foydalanuvchini o'chirib, qayta signup qiling |
| `Cannot find module 'bcryptjs'` | paket o'rnatilmagan | `npm i bcryptjs` |
| `Cannot find module 'apps/nestar-api/src/...'` | tsconfig'da `baseUrl` sozlanmagan | relative yo'l ishlating: `'../../../libs/enums/common.enum'` |
| `@AuthMember()` `null` qaytaradi | metodda `@UseGuards(...)` yo'q | guard qo'shing |
| `Forbidden resource` (403, bizning xabarsiz) | guard `undefined` qaytardi, ya'ni `contextType` `'graphql'` emas | so'rovni REST orqali emas, GraphQL orqali yuboring |

---

# 8. KODDA E'TIBOR BERISH KERAK BO'LGAN JOYLAR

Bular xato emas, ustoz keyingi darslarda tuzatishi mumkin bo'lgan nozik joylar. Ularni tushunish foydali:

1. **`RolesGuard`da tekshiruv tartibi.** `hasRole()` funksiyasi `!authMember` tekshiruvidan **oldin** chaqiriladi. Amalda buning zarari yo'q, chunki token yaroqsiz bo'lsa, `verifyToken` undan ham oldinroq xato tashlaydi.
2. **`getAllMembersByAdmin` `@Mutation` sifatida yozilgan.** Ma'lumotni o'qiydigan amal odatda `@Query` bo'ladi. Keyingi darslarda o'zgarishi mumkin.
3. **`updateMemberByAdmin` da hali guard yo'q.** Izohda `// Authorization: ADMIN` deb yozilgan, ya'ni keyinroq `@Roles(MemberType.ADMIN)` va `@UseGuards(RolesGuard)` qo'shiladi.
4. **Login xatolari `InternalServerErrorException` (500) bilan qaytadi.** Mantiqan bu 400 yoki 401 bo'lishi kerak edi, lekin loyihada shunday standart tanlangan.
5. **`createToken` da `.map()` ishlatilgan**, holbuki natija massivi kerak emas. `.forEach()` mantiqan to'g'riroq bo'lardi, lekin ikkalasi bir xil ishlaydi.
6. **Token ichida foydalanuvchining hamma maydonlari bor** (`memberPoints`, `memberViews` va hokazo). Bazada ular o'zgarsa, token ichida eskisi qoladi. Shuning uchun guard'dan kelgan `authMember` dan faqat o'zgarmaydigan narsalarni (`_id`, `memberType`) ishonch bilan ishlatish mumkin.

---

# 9. O'ZINGIZNI TEKSHIRING

Javoblarni o'ylab ko'ring, keyin kodga qarab tekshiring:

1. Nega parolni ochiq holda emas, hash ko'rinishida saqlaymiz? Salt nima uchun kerak?
2. JWT payload'ini istalgan odam o'qiy oladi. Unda nega xaker `memberType` ni `ADMIN` ga o'zgartira olmaydi?
3. `createToken` ichida nega `delete payload.memberPassword` qilinadi?
4. Nega `member['_doc']` tekshiriladi?
5. `register` va `registerAsync` ning farqi nima? Nega o'zgartirildi?
6. `getArgByIndex(2)` dagi 2 nimani anglatadi?
7. Guard `request.body.authMember` ga yozadi, buni kim o'qiydi?
8. `AuthGuard` va `WithoutGuard` ning farqi nima? `WithoutGuard` qayerda kerak bo'ladi?
9. `@Roles('ADMIN')` yozilgan, lekin `@UseGuards(RolesGuard)` esdan chiqqan. Nima bo'ladi?
10. Bazada rolingizni ADMIN qildingiz, lekin `getAllMembersByAdmin` hali ham 403 qaytaryapti. Nega?

<details>
<summary>Javoblar</summary>

1. Baza o'g'irlansa ham parollar ochilmasligi uchun. Salt bir xil parollarning hash'larini har xil qiladi.
2. Imzo (signature) `SECRET_TOKEN` bilan yaratilgan. Payload o'zgarsa imzo mos kelmay qoladi, yangi imzo yasash uchun esa secret kerak.
3. Login paytida `.select('+memberPassword')` bilan parol hash'i ham olinadi, payload esa ochiq o'qiladi.
4. Mongoose hujjatida haqiqiy ma'lumotlar `_doc` ichida bo'ladi, tashqarida esa xizmat maydonlari turadi.
5. `register` qiymatlarni import paytida o'qiydi, u vaqtda `.env` hali yuklanmagan bo'lishi mumkin. `registerAsync` ning `useFactory` funksiyasi modul yaratilayotganda chaqiriladi.
6. GraphQL resolver argumentlari `[root, args, context, info]`. 2-indeksdagisi context, uning ichida `req` bor.
7. `@AuthMember()` decorator'i.
8. `AuthGuard` tokensiz so'rovni to'xtatadi, `WithoutGuard` esa hammani o'tkazadi va faqat foydalanuvchini aniqlaydi. U ochiq sahifalarda kerak bo'ladi (masalan, e'lonni ko'rish va "siz like bosgansiz" belgisini ko'rsatish).
9. Hech narsa tekshirilmaydi, ya'ni metod hamma uchun ochiq bo'lib qoladi. Bundan tashqari `@AuthMember()` `null` qaytaradi va `authMember.memberType` qatorida xato chiqadi.
10. Eski token ichida hali `"USER"` yozilgan. Qaytadan login qilib, yangi token olish kerak.
</details>
