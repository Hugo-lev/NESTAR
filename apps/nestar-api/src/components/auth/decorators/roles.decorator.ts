import { SetMetadata } from '@nestjs/common';

// @Roles('ADMIN', 'AGENT') yozilsa, metodga { roles: ['ADMIN', 'AGENT'] } metadata'si biriktiriladi.
// ...roles (rest parameter): istalgancha argumentni bitta massivga yig'adi.
// RolesGuard aynan shu 'roles' kalitini Reflector orqali o'qiydi
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
