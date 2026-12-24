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
	// GraphQL endpointlari follow amallarini FollowService'ga uzatadi.
	constructor(private readonly followService: FollowService) {}

	// Kirgan a'zo berilgan ID dagi faol a'zoga obuna bo'ladi.
	@UseGuards(AuthGuard)
	@Mutation(() => Follower)
	public async subscribe(
		@Args('followingId') input: string,
		@AuthMember('_id') followerId: ObjectId,
	): Promise<Follower> {
		return this.followService.subscribe(followerId, shapeIntoMongoObjectId(input));
	}

	// Kirgan a'zo berilgan a'zoga obunasini bekor qiladi.
	@UseGuards(AuthGuard)
	@Mutation(() => Follower)
	public async unsubscribe(
		@Args('followingId') input: string,
		@AuthMember('_id') followerId: ObjectId,
	): Promise<Follower> {
		return this.followService.unsubscribe(followerId, shapeIntoMongoObjectId(input));
	}

	// Berilgan followerId bo'yicha a'zo kuzatayotgan profillarni sahifalab qaytaradi.
	@UseGuards(WithoutGuard)
	@Query(() => Followings)
	public async getMemberFollowings(
		@Args('input') input: FollowInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Followings> {
		// GraphQL ID matn sifatida keladi; Mongoose qidiruvi uchun ObjectId ga aylantiriladi.
		if (input.search?.followerId) input.search.followerId = shapeIntoMongoObjectId(input.search.followerId);
		return this.followService.getMemberFollowings(memberId, input);
	}

	// Berilgan followingId bo'yicha shu profilga obuna bo'lgan a'zolarni qaytaradi.
	@UseGuards(WithoutGuard)
	@Query(() => Followers)
	public async getMemberFollowers(
		@Args('input') input: FollowInquiry,
		@AuthMember('_id') memberId: ObjectId,
	): Promise<Followers> {
		// Qidiruv shartidagi followingId ni MongoDB ID turiga o'tkazadi.
		if (input.search?.followingId) input.search.followingId = shapeIntoMongoObjectId(input.search.followingId);
		return this.followService.getMemberFollowers(memberId, input);
	}
}
