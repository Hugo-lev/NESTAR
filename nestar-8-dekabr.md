# NESTAR — 8-dekabr hisoboti

## Bugun nima qilindi?

> GitHubdagi `develop` branchingizda 8-dekabr commiti yo'q. Oxirgisi: `a5e4399`, 6-dekabr, _feat: signup and login_. Kompyuteringizda push qilinmagan ish bo'lsa, u bu hisobotga kirmagan.

## Sizda hali yo'q narsalar

| Ish                                | Hozirgi holat                             |
| ---------------------------------- | ----------------------------------------- |
| `USED_MEMBER_NICK_OR_PHONE` xabari | yo'q                                      |
| `LoggingInterceptor`               | yo'q                                      |
| Global `ValidationPipe`            | yo'q (`@UsePipes` bilan alohida yozilgan) |
| `formatError`                      | yo'q                                      |
| Resolverni soddalashtirish         | `try/catch` hali turibdi                  |

Hamma yo'llar `apps/nestar-api/src/` ichida.

---

## 1-qadam. `libs/enums/common.enum.ts`

`// Foydalanuvchi va autentifikatsiya xabarlari` qatori ostiga qo'shing:

```ts
	// nick yoki telefon band bo'lganda chiqadigan xabar
	USED_MEMBER_NICK_OR_PHONE = 'Already used member nick or phone!',
```

## 2-qadam. `libs/interceptor/Logging.interceptor.ts`

`libs` ichida `interceptor` papkasini va shu faylni yarating. Kodi `nestar-5-dekabr.md` ning 2-bandida, o'zgartirmasdan ko'chirasiz.

Vazifasi: har bir GraphQL so'rovini (`REQUEST`) va javobini, ketgan vaqti bilan (`RESPONSE`), terminalga yozadi.

## 3-qadam. `main.ts`

```ts
import { NestFactory } from '@nestjs/core';
// kelgan ma'lumotni DTO qoidalari bo'yicha tekshiradi
import { ValidationPipe } from '@nestjs/common';
import { AppModule, ObserveInstrument } from './app.module.js';
// 2-qadamda yaratgan interceptor
import { LoggingInterceptor } from './libs/interceptor/Logging.interceptor.js';

// Ilovani ishga tushiruvchi asosiy funksiya
async function bootstrap() {
	// Observe telemetriyasi bilan NestJS ilovasini yaratish
	const app = await NestFactory.create(AppModule, {
		instrument: ObserveInstrument,
	});

	// validation butun loyihada ishlaydi
	app.useGlobalPipes(new ValidationPipe());
	// logging har bir so'rovda ishlaydi
	app.useGlobalInterceptors(new LoggingInterceptor());

	// .env dagi PORT_API, bo'lmasa 3000
	await app.listen(process.env.PORT_API ?? 3000);
}

// void = "qaytgan Promise'ni kutmayman"
void bootstrap();
```

## 4-qadam. `app.module.ts`

Ikkita narsa qo'shiladi. Birinchisi, importlar qatoriga:

```ts
// T - istalgan kalitli obyekt tipi (sizda allaqachon bor)
import { T } from './libs/types/common.js';
```

Ikkinchisi, `GraphQLModule.forRoot` ni shunday qiling:

```ts
		GraphQLModule.forRoot<ApolloDriverConfig>({
			driver: ApolloDriver,
			graphiql: true,
			autoSchemaFile: true,
			// har bir GraphQL xatosi clientga ketishdan oldin shu yerdan o'tadi
			formatError: (error: T) => {
				const graphQLFormattedError = {
					// xato kodi, masalan BAD_REQUEST
					code: error?.extensions?.code,
					// avval batafsil xabarni qidiramiz, topilmasa umumiysini olamiz
					message: error?.extensions?.originalError?.message || error?.message,
				};
				console.log('GRAPHQL GLOBAL ERR:', graphQLFormattedError);
				return graphQLFormattedError;
			},
		}),
```

Ustozda `message` qatori boshqacha (`exception.response`, `response`). Sizda Apollo Server 5 turgani uchun `originalError` ishlatdim.

## 5-qadam. `components/member/member.service.ts`

`signup` ichidagi `catch` qismini almashtiring:

```ts
		} catch (err: any) {
			// asl sabab terminalda ko'rinadi
			console.log('Error, Service.model:', err.message);
			// clientga tushunarli xabar ketadi
			throw new BadRequestException(Message.USED_MEMBER_NICK_OR_PHONE);
		}
```

## 6-qadam. `components/member/member.resolver.ts`

Shu import qatorini o'chiring:

```ts
import { InternalServerErrorException, UsePipes, ValidationPipe } from '@nestjs/common';
```

`signup` va `login` ni almashtiring:

```ts
	// Yangi foydalanuvchini ro'yxatdan o'tkazish
	@Mutation(() => Member)
	public async signup(@Args('input') input: MemberInput): Promise<Member> {
		console.log('Mutation: signup');
		// validation va xatolar endi global, try/catch shart emas
		return this.memberService.signup(input);
	}

	// Foydalanuvchini tizimga kiritish
	@Mutation(() => Member)
	public async login(@Args('input') input: LoginInput): Promise<Member> {
		console.log('Mutation: login');
		return this.memberService.login(input);
	}
```

Ustozdagi `console.log('input:', input)` ni kodga qo'shmadim: u parolni terminalga chiqaradi.

---

## Tekshirish

1. `npm run start:dev` ishga tushiring.
2. `/graphql` da `signup` qiling: terminalda `REQUEST` va `RESPONSE` chiqishi kerak.
3. Xuddi shu `signup` ni qayta yuboring: `Already used member nick or phone!`.
4. `memberNick: "A"` yuboring: uzunlik haqida validation xatosi.

Hammasi ishlasa:

```bash
git add .
git commit -m "feat: global error handling, validation and logging"
git push origin develop
```
