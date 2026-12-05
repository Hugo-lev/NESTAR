import { Mutation, Query, Resolver } from '@nestjs/graphql';
import { MemberService } from './member.service.js';

@Resolver()
export class MemberResolver {
	constructor(private readonly memberServise: MemberService) {}

	@Mutation(() => String)
	public async signup(): Promise<string> {
		console.log('Mutation:signup');
		return this.memberServise.signup();
	}
	@Mutation(() => String)
	public async login(): Promise<string> {
		console.log('Mutation:login');
		return this.memberServise.login();
	}
	@Mutation(() => String)
	public async updateMember(): Promise<string> {
		console.log('Mutation:updateMember');
		return this.memberServise.updateMember();
	}
	@Query(() => String)
	public async getMember(): Promise<string> {
		console.log('Mutation:getMember');
		return this.memberServise.getMember();
	}
}
