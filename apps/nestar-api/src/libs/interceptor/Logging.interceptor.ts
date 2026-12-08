// Injectable          - NestJS bu klassni boshqara oladi
// NestInterceptor     - interceptor rioya qiladigan qolip (interface)
// ExecutionContext    - hozirgi so'rov haqidagi ma'lumot
// CallHandler         - navbatdagi qadamga (resolverga) o'tkazuvchi
// Logger              - NestJSning chiroyli log yozuvchisi
import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
// GraphQL so'rovini o'qish uchun yordamchilar
import { GqlContextType, GqlExecutionContext } from '@nestjs/graphql';
// Observable - qiymati keyinroq keladigan "oqim" (rxjs kutubxonasi)
import { Observable } from 'rxjs';
// tap - oqimdagi qiymatni o'zgartirmasdan ko'rib qo'yish
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
	// private - faqat shu klass ichida, readonly - qayta almashtirilmaydi
	private readonly logger: Logger = new Logger();

	// NestJS har bir so'rovda shu metodni o'zi chaqiradi
	public intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
		// boshlanish vaqti (millisekundda), keyin davomiylikni hisoblaymiz
		const recordTime = Date.now();
		// so'rov turi: 'http' (REST) yoki 'graphql'
		const requestType = context.getType<GqlContextType>();

		if (requestType === 'http') {
			// Develop if needed!
		} else if (requestType === 'graphql') {
			/** (1) Print Request */
			// umumiy contextni GraphQL contextiga aylantiramiz
			const gqlContext = GqlExecutionContext.create(context);
			// req.body - client yuborgan so'rov; 'REQUEST' - log yorlig'i
			this.logger.log(`${this.stringify(gqlContext.getContext().req.body)}`, 'REQUEST');

			/** (2) Errors handling via GraphQL */
			// xatolar bu yerda emas, app.module.ts dagi formatError da ushlanadi

			/** (3) No Errors, giving Response below */
			// next.handle() - resolverni ishga tushiradi
			// pipe(tap(...)) - javob muvaffaqiyatli qaytsa, ichidagi kod ishlaydi
			return next.handle().pipe(
				tap((context) => {
					// diqqat: bu yerdagi context aslida RESOLVER JAVOBI
					const responseTime = Date.now() - recordTime;
					this.logger.log(`${this.stringify(context)} - ${responseTime}ms \n\n`, 'RESPONSE');
				}),
			);
		}

		// GraphQL bo'lmasa, hech narsa qilmay o'tkazib yuboramiz
		return next.handle();
	}

	// obyektni matnga aylantirib, faqat dastlabki 75 ta belgisini oladi
	private stringify(context: ExecutionContext): string {
		return JSON.stringify(context).slice(0, 75);
	}
}
