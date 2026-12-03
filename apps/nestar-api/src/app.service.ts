import { Injectable } from '@nestjs/common';

// Asosiy ilova biznes mantig'i xizmati
@Injectable()
export class AppService {
	getHello(): string {
		return 'nestar-api!';
	}
}
