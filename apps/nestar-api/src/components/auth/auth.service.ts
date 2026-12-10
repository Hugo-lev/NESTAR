import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Member } from '../../libs/dto/member/member';
import { T } from '../../libs/types/common';
import { shapeIntoMongoObjectId } from '../../libs/config'; // YANGI

@Injectable()
export class AuthService {
	constructor(private jwtService: JwtService) {}

	// Parolni hash qilish (o'zgarmadi)
	public async hashPassword(memberPassword: string): Promise<string> {
		const salt = await bcrypt.genSalt();
		return await bcrypt.hash(memberPassword, salt);
	}

	// Parolni solishtirish (o'zgarmadi)
	public async comparePasswords(password: string, hashedPassword: string): Promise<boolean> {
		return await bcrypt.compare(password, hashedPassword);
	}

	// Token yaratish (o'zgarmadi)
	public async createToken(member: Member): Promise<string> {
		const payload: T = {};
		const source: T = (member as T)['_doc'] ?? member;
		for (const ele of Object.keys(source)) {
			payload[ele] = source[ele];
		}
		delete payload.memberPassword;

		return await this.jwtService.signAsync(payload);
	}

	// Tokenni tekshirish
	public async verifyToken(token: string): Promise<Member> {
		const member = await this.jwtService.verifyAsync(token);
		// YANGI: token ichidagi _id string bo'lib keladi, uni yana ObjectId'ga aylantiramiz
		member._id = shapeIntoMongoObjectId(member._id);
		return member;
	}
}
