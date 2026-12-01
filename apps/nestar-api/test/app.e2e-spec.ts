// ============================================================
// app.e2e-spec.ts — nestar-api uchun end-to-end test
// ============================================================
// E2E test = ilovani haqiqatan ishga tushirib, HTTP so'rov yuborib tekshirish.
// Ishga tushirish: `npm run test:e2e`
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
	let app: INestApplication<App>;

	beforeEach(async () => {
		// Bu safar to'liq AppModule (GraphQL, Config bilan) yuklanadi.
		const moduleFixture: TestingModule = await Test.createTestingModule({
			imports: [AppModule],
		}).compile();

		app = moduleFixture.createNestApplication();
		await app.init();
	});

	it('/ (GET)', () => {
		return request(app.getHttpServer()).get('/').expect(200).expect('nestar-api!');
	});

	afterEach(async () => {
		await app.close();
	});
});
