import { createZodDto } from 'nestjs-zod';
import { messageInputSchema, messageSchema } from '@a-la-orden/validation';

export class MessageInputDto extends createZodDto(messageInputSchema) {}

export class MessageDto extends createZodDto(messageSchema) {}
