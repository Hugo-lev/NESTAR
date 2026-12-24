import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { BoardArticle, BoardArticles } from '../../libs/dto/board-article/board-article';
import {
	AllBoardArticlesInquiry,
	BoardArticleInput,
	BoardArticlesInquiry,
} from '../../libs/dto/board-article/board-article.input';
import { BoardArticleUpdate } from '../../libs/dto/board-article/board-article.update';
import { Direction, Message } from '../../libs/enums/common.enum';
import { lookupAuthMemberLiked, lookupMember, shapeIntoMongoObjectId } from '../../libs/config';
import { BoardArticleStatus } from '../../libs/enums/board-article.enum';
import { ViewGroup } from '../../libs/enums/view.enum';
import { StatisticModifier, T } from '../../libs/types/common';
import { MemberService } from '../member/member.service';
import { ViewService } from '../view/view.service';
import { LikeService } from '../like/like.service.js';
import { LikeInput } from '../../libs/dto/like/like.input.js';
import { LikeGroup } from '../../libs/enums/like.enum.js';

@Injectable()
export class BoardArticleService {
	constructor(
		// MongoDB dagi "BoardArticle" kolleksiyasi bilan ishlash uchun model
		@InjectModel('BoardArticle') private readonly boardArticleModel: Model<BoardArticle>,
		private readonly memberService: MemberService, // a'zo statistikasini yangilash uchun
		private readonly viewService: ViewService, // ko'rishlarni yozib borish uchun
		private readonly likeService: LikeService,
	) {}

	// ---------- MAQOLA YARATISH ----------
	public async createBoardArticle(memberId: ObjectId, input: BoardArticleInput): Promise<BoardArticle> {
		input.memberId = memberId; // egasini tokendan olingan id bilan belgilaymiz
		try {
			const result = await this.boardArticleModel.create(input);

			// a'zoning "memberArticles" hisoblagichini +1 qilamiz
			await this.memberService.memberStatsEditor({
				_id: memberId,
				targetKey: 'memberArticles',
				modifier: 1,
			});

			return result;
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			throw new BadRequestException(Message.CREATE_FAILED);
		}
	}

	// ---------- BITTA MAQOLANI OLISH ----------
	public async getBoardArticle(memberId: ObjectId, articleId: ObjectId): Promise<BoardArticle> {
		// faqat ACTIVE (o'chirilmagan) maqolani qidiramiz
		const search: T = {
			_id: articleId,
			articleStatus: BoardArticleStatus.ACTIVE,
		};

		const foundBoardArticle = await this.boardArticleModel.findOne(search).lean().exec();
		if (!foundBoardArticle) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		const targetBoardArticle: BoardArticle = foundBoardArticle;
		// Login bo'lmagan so'rovchida meLiked bo'sh; loginli bo'lsa maqola layki tekshiriladi.
		targetBoardArticle.meLiked = memberId
			? await this.likeService.checkLikeExistence({ memberId, likeRefId: articleId, likeGroup: LikeGroup.ARTICLE })
			: [];

		// Agar foydalanuvchi tizimga kirgan bo'lsa — ko'rishni hisoblaymiz
		if (memberId) {
			const viewInput = { memberId: memberId, viewRefId: articleId, viewGroup: ViewGroup.ARTICLE };
			const newView = await this.viewService.recordView(viewInput);
			// recordView faqat BIRINCHI marta ko'rganda "yangi" qaytaradi,
			// shuning uchun bir odam bir maqolani qayta-qayta ko'rsa ham +1 bo'lmaydi
			if (newView) {
				await this.boardArticleStatsEditor({ _id: articleId, targetKey: 'articleViews', modifier: 1 });
				targetBoardArticle.articleViews++; // javobda ham yangilangan son ko'rinsin
			}

		}

		// maqola egasining ma'lumotini qo'shib beramiz
		targetBoardArticle.memberData = await this.memberService.getMember(null, targetBoardArticle.memberId);
		return targetBoardArticle;
	}

	// ---------- MAQOLANI YANGILASH (egasi) ----------
	public async updateBoardArticle(memberId: ObjectId, input: BoardArticleUpdate): Promise<BoardArticle> {
		const { _id, articleStatus } = input;

		// Shart: id mos + maqola SHU odamniki + hali ACTIVE
		const result = await this.boardArticleModel
			.findOneAndUpdate({ _id: _id, memberId: memberId, articleStatus: BoardArticleStatus.ACTIVE }, input, {
				new: true, // yangilangan holatini qaytar
			})
			.exec();

		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

		// Agar maqola "o'chirildi" deb belgilansa — a'zo hisoblagichini -1 qilamiz
		if (articleStatus === BoardArticleStatus.DELETE) {
			await this.memberService.memberStatsEditor({
				_id: memberId,
				targetKey: 'memberArticles',
				modifier: -1,
			});
		}

		return result;
	}

	// ---------- MAQOLALAR RO'YXATI ----------
	public async getBoardArticles(memberId: ObjectId, input: BoardArticlesInquiry): Promise<BoardArticles> {
		const { articleCategory, text } = input.search;
		const match: T = { articleStatus: BoardArticleStatus.ACTIVE };
		// sort berilmasa — createdAt bo'yicha, direction berilmasa — DESC (yangilari birinchi)
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		if (articleCategory) match.articleCategory = articleCategory;
		// sarlavhadan qidirish, katta-kichik harf farqsiz ('i')
		if (text) match.articleTitle = { $regex: new RegExp(text, 'i') };
		if (input.search?.memberId) {
			match.memberId = shapeIntoMongoObjectId(input.search.memberId);
		}
		console.log('match:', match);

		const result = await this.boardArticleModel
			.aggregate([
				{ $match: match }, // 1. filtrlash
				{ $sort: sort }, // 2. saralash
				{
					// 3. $facet — bitta so'rovda IKKITA natija olamiz
					$facet: {
						list: [
							{ $skip: (input.page - 1) * input.limit }, // oldingi sahifalarni o'tkazib yubor
							{ $limit: input.limit }, // shu sahifa uchun kerakli son
							lookupAuthMemberLiked(memberId),
							// Maqola egasining profil ma'lumotini ro'yxat elementiga qo'shadi.
							lookupMember, // egasining ma'lumotini members kolleksiyasidan ol
							{ $unwind: '$memberData' }, // massivni oddiy obyektga aylantir
						],
						metaCounter: [{ $count: 'total' }], // jami nechta maqola topildi
					},
				},
			])
			.exec();
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		return result[0];
	}
	public async likeTargetBoardArticle(memberId: ObjectId, likeRefId: ObjectId): Promise<BoardArticle> {
		// O'chirilgan maqolaga layk qo'yilmasligi uchun maqola faol holatda ekanini tekshiramiz.
		const target = await this.boardArticleModel
			.findOne({ _id: likeRefId, articleStatus: BoardArticleStatus.ACTIVE })
			.exec();
		if (!target) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		const input: LikeInput = {
			memberId: memberId,
			likeRefId: likeRefId,
			likeGroup: LikeGroup.ARTICLE,
		};

		// Toggle natijasi maqola layklari hisoblagichiga qo'llanadi.
		const modifier: number = await this.likeService.toggleLike(input);
		const result = await this.boardArticleStatsEditor({
			_id: likeRefId,
			targetKey: 'articleLikes',
			modifier: modifier,
		});

		if (!result) throw new InternalServerErrorException(Message.SOMETHING_WENT_WRONG);
		return result;
	}

	// ================= ADMIN =================

	// Admin: barcha maqolalar (ACTIVE ham DELETE ham)
	public async getAllBoardArticlesByAdmin(input: AllBoardArticlesInquiry): Promise<BoardArticles> {
		const { articleStatus, articleCategory } = input.search;
		const match: T = {}; // admin uchun boshida hech qanday cheklov yo'q
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		if (articleStatus) match.articleStatus = articleStatus;
		if (articleCategory) match.articleCategory = articleCategory;

		const result = await this.boardArticleModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						list: [
							{ $skip: (input.page - 1) * input.limit },
							{ $limit: input.limit },
							lookupMember,
							{ $unwind: '$memberData' },
						],
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		return result[0];
	}

	// Admin: istalgan maqolani yangilash (egasi shart emas)
	public async updateBoardArticleByAdmin(input: BoardArticleUpdate): Promise<BoardArticle> {
		const { _id, articleStatus } = input;

		const result = await this.boardArticleModel
			.findOneAndUpdate({ _id: _id, articleStatus: BoardArticleStatus.ACTIVE }, input, {
				new: true,
			})
			.exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

		if (articleStatus === BoardArticleStatus.DELETE) {
			// hisoblagich maqola EGASIniki kamayadi (adminniki emas)
			await this.memberService.memberStatsEditor({
				_id: result.memberId,
				targetKey: 'memberArticles',
				modifier: -1,
			});
		}

		return result;
	}

	// Admin: bazadan butunlay o'chirish (faqat avval DELETE qilinganlarni)
	public async removeBoardArticleByAdmin(articleId: ObjectId): Promise<BoardArticle> {
		const search: T = { _id: articleId, articleStatus: BoardArticleStatus.DELETE };
		const result = await this.boardArticleModel.findOneAndDelete(search).exec();
		if (!result) throw new InternalServerErrorException(Message.REMOVE_FAILED);

		return result;
	}

	// ---------- Statistika hisoblagichini o'zgartirish ----------
	// Masalan: articleViews +1, articleComments +1, articleLikes -1
	public async boardArticleStatsEditor(input: StatisticModifier): Promise<BoardArticle> {
		const { _id, targetKey, modifier } = input;
		const result = await this.boardArticleModel
			.findByIdAndUpdate(
				_id,
				{ $inc: { [targetKey]: modifier } }, // $inc — sonni oshirish/kamaytirish
				{
					new: true,
				},
			)
			.exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);
		return result;
	}
}
