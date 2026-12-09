import { InternalServerErrorException, Logger } from '@nestjs/common';

const logger = new Logger('Supabase');

export function throwSupabaseError(
  operation: string,
  error: { code?: string },
): never {
  logger.error(
    `Database operation failed: ${operation}${error.code ? ` (${error.code})` : ''}`,
  );
  throw new InternalServerErrorException(`Unable to ${operation}.`);
}
