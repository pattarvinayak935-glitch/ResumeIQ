export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  role: 'admin' | 'developer' | 'viewer';
}

export function formatUserId(user: UserProfile): string {
  return `USER_${user.userId.toUpperCase()}`;
}
