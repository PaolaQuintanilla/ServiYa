import { createZodDto } from 'nestjs-zod';
import { currentUserSchema, roleSelectionSchema } from '@a-la-orden/validation';

export class RoleSelectionDto extends createZodDto(roleSelectionSchema) {}

export class CurrentUserDto extends createZodDto(currentUserSchema) {}
