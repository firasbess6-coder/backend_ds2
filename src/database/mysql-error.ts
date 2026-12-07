import { QueryFailedError } from 'typeorm';

export function isMysqlError(error: unknown, code: string): boolean {
  if (error instanceof QueryFailedError) {
    return error.driverError.code === code;
  }
  return false;
}
