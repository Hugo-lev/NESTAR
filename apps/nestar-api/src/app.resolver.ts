// ============================================================
// app.resolver.ts — GraphQL so'rovlarini qabul qiluvchi sinf
// ============================================================
// Controller = REST (GET/POST) uchun, Resolver = GraphQL uchun.
// GraphQL'da bitta manzil bor (/graphql), qaysi funksiya ishlashi esa
// so'rov ichidagi nomga qarab aniqlanadi.
import { Query, Resolver } from '@nestjs/graphql';

// @Resolver() — bu sinf GraphQL resolver ekanini bildiradi.
@Resolver()
export class AppResolver {
	// @Query(() => String) — "sayHello" nomli GraphQL so'rovi yaratadi,
	// u String (matn) qaytaradi. `() => String` — qaytish turi.
	//
	// GraphiQL oynasida shunday yozib sinab ko'rasiz:
	//   query { sayHello }
	// Javob:
	//   { "data": { "sayHello": "GraphQL API Server" } }
	@Query(() => String)
	public sayHello(): string {
		return 'GraphQL API Server';
	}
}
