import { Field, ObjectType } from '@nestjs/graphql';
import type { ObjectId } from 'mongoose';
import { Member, TotalCounter } from '../member/member.js';
import { MeLiked } from '../like/like.js';

@ObjectType()
export class MeFollowed {
	// Shu holatni tekshirishda obuna qilingan a'zoning ID si.
	@Field(() => String)
	followingId: ObjectId;

	// Obunani boshlagan a'zoning ID si.
	@Field(() => String)
	followerId: ObjectId;

	// followerId followingId ni kuzatayotgan bo'lsa true bo'ladi.
	@Field(() => Boolean)
	myFollowing: boolean;
}

@ObjectType()
export class Follower {
	// Obuna yozuvi: followerId obuna bo'lgan, followingId kuzatilayotgan a'zo.
	@Field(() => String)
	_id: ObjectId;

	@Field(() => String)
	followingId: ObjectId;

	@Field(() => String)
	followerId: ObjectId;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	// Ixtiyoriy holat maydonlari; follow ro'yxati querysi ularni hozircha hisoblamaydi.
	@Field(() => [MeLiked], { nullable: true })
	meLiked?: MeLiked[];

	@Field(() => [MeFollowed], { nullable: true })
	meFollowed?: MeFollowed[];

	// Ro'yxat javobida kuzatilayotgan profil ma'lumoti lookup orqali biriktiriladi.
	@Field(() => Member, { nullable: true })
	followerData?: Member;
}

@ObjectType()
export class Following {
	// Follower yozuvining followings ro'yxatida ishlatiladigan GraphQL ko'rinishi.
	@Field(() => String)
	_id: ObjectId;

	@Field(() => String)
	followingId: ObjectId;

	@Field(() => String)
	followerId: ObjectId;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	// Ixtiyoriy holat maydonlari; follow ro'yxati querysi ularni hozircha hisoblamaydi.
	@Field(() => [MeLiked], { nullable: true })
	meLiked?: MeLiked[];

	@Field(() => [MeFollowed], { nullable: true })
	meFollowed?: MeFollowed[];

	// Ro'yxat javobida obuna bo'lgan a'zoning profili lookup orqali biriktiriladi.
	@Field(() => Member, { nullable: true })
	followingData?: Member;
}

@ObjectType()
export class Followings {
	// A'zo kuzatayotgan profillar va filtrga mos jami yozuvlar soni.
	@Field(() => [Following])
	list: Following[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}

@ObjectType()
export class Followers {
	// A'zoni kuzatayotgan profillar va filtrga mos jami yozuvlar soni.
	@Field(() => [Follower])
	list: Follower[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
