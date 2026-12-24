import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { ObjectId } from 'mongoose';
import { Properties, Property } from '../../libs/dto/property/property.js';
import {
	AgentPropertiesInquiry,
	AllPropertiesInquiry,
	OrdinaryInquiry,
	PropertiesInquiry,
	PropertyInput,
} from '../../libs/dto/property/property.input.js';
import { PropertyUpdate } from '../../libs/dto/property/property.update.js';
import { Direction, Message } from '../../libs/enums/common.enum.js';
import { PropertyStatus } from '../../libs/enums/property.enum.js';
import { ViewGroup } from '../../libs/enums/view.enum.js';
import type { StatisticModifier, T } from '../../libs/types/common.js';
import { lookupAuthMemberLiked, lookupMember, shapeIntoMongoObjectId } from '../../libs/config.js';
import { MemberService } from '../member/member.service.js';
import { ViewService } from '../view/view.service.js';
import { LikeService } from '../like/like.service.js';
import { LikeInput } from '../../libs/dto/like/like.input.js';
import { LikeGroup } from '../../libs/enums/like.enum.js';

// @Injectable: NestJS bu klassni o'zi yaratib, kerakli joyga beradi
@Injectable()
export class PropertyService {
	constructor(
		@InjectModel('Property') private readonly propertyModel: Model<Property>,
		private readonly memberService: MemberService,
		// Ko'rishlar sonini hisoblash uchun yangi qo'shildi
		private readonly viewService: ViewService,
		private likeService: LikeService,
	) {}

	// Uy yaratish (oldingi komitdan): saqlaydi va agentning uylar sonini +1 qiladi
	public async createProperty(input: PropertyInput): Promise<Property> {
		let createdProperty: Property | null = null;
		try {
			const result = await this.propertyModel.create(input);
			createdProperty = result;
			await this.memberService.memberStatsEditor({
				_id: result.memberId,
				targetKey: 'memberProperties',
				modifier: 1,
			});
			return result;
		} catch (err: any) {
			console.log('Error, Service.model:', err.message);
			if (createdProperty) await this.propertyModel.deleteOne({ _id: createdProperty._id }).exec();
			throw new BadRequestException(Message.CREATE_FAILED);
		}
	}

	// ---------- AGENT: o'z uyini tahrirlash ----------
	public async updateProperty(memberId: ObjectId, input: PropertyUpdate): Promise<Property> {
		// input ichidan 3 ta qiymatni ajratib olamiz (destructuring)
		let { propertyStatus, soldAt, deletedAt } = input;
		// Shart: shu id li, SHU agentga tegishli va ACTIVE bo'lgan uy.
		// memberId sharti tufayli birov boshqaning uyini o'zgartira olmaydi
		const search: T = {
			_id: input._id,
			memberId: memberId,
			propertyStatus: PropertyStatus.ACTIVE,
		};

		// Sotilgan yoki o'chirilgan bo'lsa, hozirgi vaqtni yozamiz
		if (propertyStatus === PropertyStatus.SOLD) soldAt = new Date();
		else if (propertyStatus === PropertyStatus.DELETE) deletedAt = new Date();

		// findOneAndUpdate: topib, yangilaydi. { new: true } = yangilangan holatni qaytar.
		// ...input = input ichidagi hamma maydonni yoyib yozish
		const result = await this.propertyModel
			.findOneAndUpdate(search, { ...input, soldAt, deletedAt }, { new: true })
			.exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

		// Uy faol ro'yxatdan chiqdi: agentning memberProperties sonini 1 ga kamaytiramiz
		if (soldAt || deletedAt) {
			await this.memberService.memberStatsEditor({
				_id: memberId,
				targetKey: 'memberProperties',
				modifier: -1,
			});
		}

		return result;
	}

	// ---------- Bitta uyni ko'rish ----------
	public async getProperty(memberId: ObjectId, propertyId: ObjectId): Promise<Property> {
		const search: T = {
			_id: propertyId,
			propertyStatus: PropertyStatus.ACTIVE,
		};

		// lean(): oddiy JS obyekt qaytaradi, shuning uchun unga memberData qo'sha olamiz
		const targetProperty = await this.propertyModel.findOne(search).lean().exec();
		if (!targetProperty) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		// Faqat login qilgan odam uchun ko'rish hisoblanadi
		if (memberId) {
			const viewInput = { memberId, viewRefId: propertyId, viewGroup: ViewGroup.PROPERTY };
			// recordView: avval ko'rmagan bo'lsa yozib qo'yadi, ko'rgan bo'lsa hech narsa qaytarmaydi.
			// Shunda bitta odam sonni qayta-qayta oshira olmaydi
			const newView = await this.viewService.recordView(viewInput);
			if (newView) {
				await this.propertyStatsEditor({ _id: propertyId, targetKey: 'propertyViews', modifier: 1 });
				// Bazada oshdi, javobda ham yangi son ko'rinishi uchun bu yerda ham oshiramiz
				targetProperty.propertyViews++;
			}
			// Joriy a'zoning shu uyga layki bo'lsa meLiked massivida ko'rsatiladi.
			const likeInput = { memberId: memberId, likeRefId: propertyId, likeGroup: LikeGroup.PROPERTY };
			targetProperty.meLiked = await this.likeService.checkLikeExistence(likeInput);
		}

		// Uy egasini qo'shamiz. null = egasi uchun ko'rish hisoblanmasin
		targetProperty.memberData = await this.memberService.getMember(null, targetProperty.memberId);
		return targetProperty;
	}

	// ---------- Hamma uchun uylar ro'yxati ----------
	public async getProperties(memberId: ObjectId, input: PropertiesInquiry): Promise<Properties> {
		// match = filtr. Boshlang'ich shart: faqat ACTIVE uylar
		const match: T = { propertyStatus: PropertyStatus.ACTIVE };
		// ?? = chap tomon bo'sh (null/undefined) bo'lsa, o'ng tomonni ol.
		// [...] ichidagi qiymat obyekt kaliti bo'ladi. DESC = yangisi/kattasi birinchi
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		// Frontend yuborgan filtrlarni match ga qo'shamiz (pastdagi funksiya)
		this.shapeMatchQuery(match, input);
		console.log('match:', match);

		const result = await this.propertyModel
			.aggregate([
				// 1-bosqich: filtrlash
				{ $match: match },
				// 2-bosqich: saralash
				{ $sort: sort },
				{
					// 3-bosqich: $facet bitta natijadan ikkita parallel hisob chiqaradi
					$facet: {
						list: [
							// Oldingi sahifalarni o'tkazib yuboramiz. 2-sahifa, limit 10: (2-1)*10 = 10 ta
							{ $skip: (input.page - 1) * input.limit },
							// Faqat shu sahifadagi miqdorni olamiz
							{ $limit: input.limit },
							lookupAuthMemberLiked(memberId),
							// Egasini biriktiramiz
							lookupMember,
							// [egasi] massivini egasi obyektiga aylantiradi
							{ $unwind: '$memberData' },
						],
						// Mos kelgan jami uylar soni
						metaCounter: [{ $count: 'total' }],
					},
				},
			])
			.exec();
		if (!result.length) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		// aggregate massiv qaytaradi, bizga birinchi elementi kerak: { list, metaCounter }
		return result[0];
	}

	// ---------- Agentning o'z uylari ----------
	public async getAgentProperties(memberId: ObjectId, input: AgentPropertiesInquiry): Promise<Properties> {
		const { propertyStatus } = input.search;
		// Agent o'chirilgan uylarni ko'ra olmaydi
		if (propertyStatus === PropertyStatus.DELETE) throw new BadRequestException(Message.NOT_ALLOWED_REQUEST);

		const match: T = {
			memberId: memberId,
			// Status berilmasa: $ne (teng emas) DELETE, ya'ni ACTIVE va SOLD
			propertyStatus: propertyStatus ?? { $ne: PropertyStatus.DELETE },
		};

		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		const result = await this.propertyModel
			.aggregate([
				{ $match: match },
				{ $sort: sort },
				{
					$facet: {
						list: [
							{ $skip: (input.page - 1) * input.limit },
							{ $limit: input.limit },
							lookupAuthMemberLiked(memberId),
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

	public async getFavorites(memberId: ObjectId, input: OrdinaryInquiry): Promise<Properties> {
		return await this.likeService.getFavoriteProperties(memberId, input);
	}

	public async getVisited(memberId: ObjectId, input: OrdinaryInquiry): Promise<Properties> {
		return await this.viewService.getVisitedProperties(memberId, input);
	}
	// ---------- Filtr yig'uvchi yordamchi funksiya ----------
	// private: faqat shu klass ichida chaqiriladi
	private shapeMatchQuery(match: T, input: PropertiesInquiry): void {
		const {
			memberId,
			locationList,
			roomsList,
			bedsList,
			typeList,
			periodsRange,
			pricesRange,
			squaresRange,
			options,
			text,
		} = input.search;
		// Aniq bir agentning uylari. Matnni ObjectId ga aylantiramiz
		if (memberId) match.memberId = shapeIntoMongoObjectId(memberId);
		// $in: qiymat ro'yxatdagilardan biri bo'lsa bo'ldi
		if (locationList) match.propertyLocation = { $in: locationList };
		if (roomsList) match.propertyRooms = { $in: roomsList };
		if (bedsList) match.propertyBeds = { $in: bedsList };
		if (typeList) match.propertyType = { $in: typeList };
		// $gte = katta yoki teng, $lte = kichik yoki teng
		if (pricesRange) match.propertyPrice = { $gte: pricesRange.start, $lte: pricesRange.end };
		if (periodsRange) match.createdAt = { $gte: periodsRange.start, $lte: periodsRange.end };
		if (squaresRange) match.propertySquare = { $gte: squaresRange.start, $lte: squaresRange.end };
		// Sarlavha ichidan qidirish. 'i' = katta-kichik harf farqi yo'q
		if (text) match.propertyTitle = { $regex: new RegExp(text, 'i') };
		// $or: shartlardan kamida bittasi to'g'ri bo'lsa bo'ldi.
		// ['propertyRent'] -> [{ propertyRent: true }]
		if (options) {
			match['$or'] = options.map((ele) => {
				return { [ele]: true };
			});
		}
	}

	// Sanoqlarni o'zgartiradi. $inc = songa modifier ni qo'shish (+1 yoki -1)
	public async propertyStatsEditor(input: StatisticModifier): Promise<Property> {
		const { _id, targetKey, modifier } = input;
		const result = await this.propertyModel
			.findByIdAndUpdate(_id, { $inc: { [targetKey]: modifier } }, { new: true })
			.exec();
		if (!result) throw new InternalServerErrorException(Message.NO_DATA_FOUND);
		return result;
	}
	public async likeTargetProperty(memberId: ObjectId, likeRefId: ObjectId): Promise<Property> {
		// Faqat faol e'longa layk bosishga ruxsat beriladi.
		const target = await this.propertyModel
			.findOne({ _id: likeRefId, propertyStatus: PropertyStatus.ACTIVE })
			.exec();
		if (!target) throw new InternalServerErrorException(Message.NO_DATA_FOUND);

		const input: LikeInput = {
			memberId: memberId,
			likeRefId: likeRefId,
			likeGroup: LikeGroup.PROPERTY,
		};

		// Layk xizmati yozuvni qo'shish/o'chirishni hal qiladi va hisoblagich uchun +1 yoki -1 beradi.
		const modifier: number = await this.likeService.toggleLike(input);
		const result = await this.propertyStatsEditor({ _id: likeRefId, targetKey: 'propertyLikes', modifier: modifier });

		if (!result) throw new InternalServerErrorException(Message.SOMETHING_WENT_WRONG);
		return result;
	}

	// admin
	// ---------- [2-komit] ADMIN: barcha uylar ----------
	// match bo'sh boshlanadi: admin SOLD va DELETE uylarni ham ko'radi
	public async getAllPropertiesByAdmin(input: AllPropertiesInquiry): Promise<Properties> {
		const { propertyStatus, propertyLocationList } = input.search;
		const match: T = {};
		const sort: T = { [input?.sort ?? 'createdAt']: input?.direction ?? Direction.DESC };

		if (propertyStatus) match.propertyStatus = propertyStatus;
		if (propertyLocationList) match.propertyLocation = { $in: propertyLocationList };

		const result = await this.propertyModel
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

	// ---------- [2-komit] ADMIN: istalgan uyni tahrirlash ----------
	// Agentnikidan farqi: search da memberId yo'q
	public async updatePropertyByAdmin(input: PropertyUpdate): Promise<Property> {
		let { propertyStatus, soldAt, deletedAt } = input;
		const search: T = {
			_id: input._id,
			propertyStatus: PropertyStatus.ACTIVE,
		};

		if (propertyStatus === PropertyStatus.SOLD) soldAt = new Date();
		else if (propertyStatus === PropertyStatus.DELETE) deletedAt = new Date();

		const result = await this.propertyModel
			.findOneAndUpdate(search, { ...input, soldAt, deletedAt }, { new: true })
			.exec();
		if (!result) throw new InternalServerErrorException(Message.UPDATE_FAILED);

		if (soldAt || deletedAt) {
			await this.memberService.memberStatsEditor({
				// Admin o'zi ega emas, shuning uchun uy egasining id sini natijadan olamiz
				_id: result.memberId,
				targetKey: 'memberProperties',
				modifier: -1,
			});
		}

		return result;
	}

	// ---------- [2-komit] ADMIN: bazadan butunlay o'chirish ----------
	// Faqat oldin DELETE statusiga o'tkazilgan uy o'chadi (ehtiyot chorasi)
	public async removePropertyByAdmin(propertyId: ObjectId): Promise<Property> {
		const search: T = { _id: propertyId, propertyStatus: PropertyStatus.DELETE };
		const result = await this.propertyModel.findOneAndDelete(search).exec();
		if (!result) throw new InternalServerErrorException(Message.REMOVE_FAILED);

		return result;
	}
}
