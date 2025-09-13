import { storage } from './storage';
import { User } from '@shared/schema';

export async function getUserByIdOrUsername(identifier: string): Promise<User | null> {
  // Try to get user by ID first, then by username
  let user = await storage.getUser(identifier);
  if (!user) {
    user = await storage.getUserByUsername(identifier);
  }
  return user || null;
}
