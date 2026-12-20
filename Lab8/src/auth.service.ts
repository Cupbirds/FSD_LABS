import {
  Injectable, UnauthorizedException, ConflictException, BadRequestException,
} from '@nestjs/common';
import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual, createHmac } from 'node:crypto';
import { promisify } from 'node:util';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { AuthUser, Role, UserRecord } from './auth.types';

const scrypt = promisify(scryptCallback);
const usersFile = join(process.cwd(), 'data', 'users.json');
const tokenLifetimeSeconds = 60 * 60;

interface TokenPayload { sub: string; role: Role; iat: number; exp: number; }

@Injectable()
export class AuthService {
  private readonly secret = process.env.JWT_SECRET;

  constructor() {
    if (!this.secret || this.secret.length < 32) {
      throw new Error('Set JWT_SECRET to a random value with at least 32 characters before starting the API.');
    }
  }

  async register(name: unknown, email: unknown, password: unknown) {
    if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== 'string' || password.length < 8) {
      throw new BadRequestException('A name, valid email, and password of at least 8 characters are required.');
    }
    const users = await this.readUsers();
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some(user => user.email === normalizedEmail)) throw new ConflictException('An account with this email already exists.');
    const salt = randomBytes(16).toString('hex');
    const hash = (await scrypt(password, salt, 64) as Buffer).toString('hex');
    const record: UserRecord = {
      id: randomUUID(), name: name.trim(), email: normalizedEmail,
      passwordHash: `${salt}:${hash}`, role: 'customer', createdAt: new Date().toISOString(),
    };
    users.push(record);
    await this.writeUsers(users);
    return this.createSession(record);
  }

  async login(email: unknown, password: unknown) {
    if (typeof email !== 'string' || typeof password !== 'string') {
      throw new BadRequestException('Email and password are required.');
    }
    const normalizedEmail = email.trim().toLowerCase();
    const user = (await this.readUsers()).find(item => item.email === normalizedEmail);
    if (!user || !(await this.verifyPassword(password, user.passwordHash))) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }
    return this.createSession(user);
  }

  async authenticate(token: string): Promise<AuthUser> {
    const parts = token.split('.');
    if (parts.length !== 3) throw new UnauthorizedException('Invalid access token.');
    const [header, body, signature] = parts;
    const expected = this.sign(`${header}.${body}`);
    const actualBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) {
      throw new UnauthorizedException('Invalid access token.');
    }
    let payload: TokenPayload;
    try { payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload; }
    catch { throw new UnauthorizedException('Invalid access token.'); }
    if (typeof payload.sub !== 'string' || payload.exp <= Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Access token has expired or is invalid.');
    }
    const user = (await this.readUsers()).find(item => item.id === payload.sub);
    if (!user) throw new UnauthorizedException('Account no longer exists.');
    return this.publicUser(user);
  }

  private async createSession(user: UserRecord) {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: user.id, role: user.role, iat: now, exp: now + tokenLifetimeSeconds })).toString('base64url');
    return { accessToken: `${header}.${payload}.${this.sign(`${header}.${payload}`)}`, tokenType: 'Bearer', expiresIn: tokenLifetimeSeconds, user: this.publicUser(user) };
  }

  private async verifyPassword(password: string, saved: string) {
    const [salt, hashHex] = saved.split(':');
    if (!salt || !hashHex) return false;
    const expected = Buffer.from(hashHex, 'hex');
    const actual = await scrypt(password, salt, expected.length) as Buffer;
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }

  private sign(value: string) { return createHmac('sha256', this.secret!).update(value).digest('base64url'); }
  private publicUser(user: UserRecord): AuthUser { return { id: user.id, name: user.name, email: user.email, role: user.role }; }

  private async readUsers(): Promise<UserRecord[]> {
    try {
      const content = await readFile(usersFile, 'utf8');
      const parsed: unknown = JSON.parse(content);
      if (!Array.isArray(parsed)) throw new Error('User data must be an array.');
      return parsed as UserRecord[];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw error;
    }
  }

  private async writeUsers(users: UserRecord[]) {
    await mkdir(join(process.cwd(), 'data'), { recursive: true });
    await writeFile(usersFile, `${JSON.stringify(users, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
  }
}
