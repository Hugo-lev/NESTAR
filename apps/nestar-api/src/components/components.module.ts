import { Module } from '@nestjs/common';
import { MemberModule } from './member/member.module.js';
import { PropertyModule } from './property/property.module.js';

// Loyihadagi barcha biznes komponent modullarini birlashtiruvchi modul
@Module({
	imports: [MemberModule, PropertyModule],
})
export class ComponentsModule {}
