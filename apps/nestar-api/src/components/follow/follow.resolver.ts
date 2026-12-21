import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import type { ObjectId } from 'mongoose';
import { FollowService } from './follow.service.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { AuthMember } from '../auth/decorators/authMember.decorator.js';
import { Follower, Followers, Followings } from '../../libs/dto/follow/follow.js';
import { FollowInquiry } from '../../libs/dto/follow/follow.input.js';
import { WithoutGuard } from '../auth/guards/without.guard.js';
import { shapeIntoMongoObjectId } from '../../libs/config.js';

@Resolver()
export class FollowResolver {
	constructor(private readonly followService: FollowService) {}

	@UseGuards(AuthGuard)
	@Mutation(() => Follower)
	public async subscribe(
		@Args('followingId') input: string,
		@AuthMember('_id') followerId: ObjectId,
	): Promise<Follower> {
		return this.followService.subscribe(followerId, shapeIntoMongoObjectId(input));
	}

	@UseGuards(AuthGuard)
	@Mutation(() => Follower)
	public async unsubscribe(
		@Args('followingId') input: string,
		@AuthMember('_id') followerId: ObjectId,
	): Promise<Follower> {
		return this.followService.unsubscribe(followerId, shapeIntoMongoObjectId(input));
	}

	@UseGuards(WithoutGuard)
	@Query(() => Followings)
	public async getMemberFollowings(@Args('input') input: FollowInquiry): Promise<Followings> {
		if (input.search?.followerId) input.search.followerId = shapeIntoMongoObjectId(input.search.followerId);
		return this.followService.getMemberFollowings(input);
	}

	@UseGuards(WithoutGuard)
	@Query(() => Followers)
	public async getMemberFollowers(@Args('input') input: FollowInquiry): Promise<Followers> {
		if (input.search?.followingId) input.search.followingId = shapeIntoMongoObjectId(input.search.followingId);
		return this.followService.getMemberFollowers(input);
	}
}
