import { Query, Resolver } from '@nestjs/graphql';

// Asosiy GraphQL so'rovlarini boshqaruvchi resolver
@Resolver()
export class AppResolver {
	// GraphQL API ishlayotganini tekshiruvchi test query: { sayHello }
	@Query(() => String)
	public sayHello(): string {
		return 'GraphQL API Server';
	}
}
