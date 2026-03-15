/**
 * auth.service.ts
 * Handles registration, login, token issuance, and refresh.
 */
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User, GlobalRole } from '../users/user.entity';
import {
  LoginDto,
  RegisterDto,
  TokenResponseDto,
} from './dto/auth.dto';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  // ── Register ─────────────────────────────────────────────────────────────

  async register(dto: RegisterDto): Promise<TokenResponseDto> {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const user = this.userRepo.create({
      email: dto.email,
      name: dto.name,
      passwordHash: dto.password, // @BeforeInsert hook hashes it
      role: dto.role ?? GlobalRole.PARTICIPANT,
    });

    await this.userRepo.save(user);
    return this.generateTokens(user);
  }

  // ── Login ─────────────────────────────────────────────────────────────────

  async login(dto: LoginDto): Promise<TokenResponseDto> {
    const user = await this.userRepo.findOne({
      where: { email: dto.email },
      select: ['id', 'email', 'passwordHash', 'role'],
    });

    if (!user || !(await user.comparePassword(dto.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Update last active timestamp
    await this.userRepo.update(user.id, { lastActiveAt: new Date() });

    return this.generateTokens(user);
  }

  // ── Refresh ───────────────────────────────────────────────────────────────

  async refresh(refreshToken: string): Promise<TokenResponseDto> {
    let payload: JwtPayload;
    try {
      payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: this.configService.get<string>('jwt.refreshSecret'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token invalid or expired');
    }

    const user = await this.userRepo.findOne({
      where: { id: payload.sub },
      select: ['id', 'email', 'role'],
    });

    if (!user) throw new UnauthorizedException('User not found');

    return this.generateTokens(user);
  }

  // ── Internal ──────────────────────────────────────────────────────────────

  private generateTokens(user: User): TokenResponseDto {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      globalRole: user.role,
    };

    const expiresIn = 7 * 24 * 3600; // 7 days in seconds

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('jwt.secret'),
      expiresIn,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('jwt.refreshSecret'),
      expiresIn: '30d',
    });

    return {
      accessToken,
      refreshToken,
      expiresIn,
      role: user.role,
      userId: user.id,
    };
  }
}
