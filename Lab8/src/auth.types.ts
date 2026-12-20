export type Role = 'customer' | 'admin';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthRequest {
  headers: { authorization?: string };
  user?: AuthUser;
}
