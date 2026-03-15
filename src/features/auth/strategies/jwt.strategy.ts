/**
 * jwt.strategy.ts
 * Validates the Bearer token on every protected request.
 * Enriches req.user with userId and globalRole from the JWT payload.
 */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { User } from '../../users/user.entity';

export interface JwtPayload {
  sub: string;          // userId (UUID)
  email: string;
  globalRole: string;
  iat?: number;
  exp?: number;
}

/** Shape attached to req.user after the guard runs */
export interface AuthenticatedUser {
  userId: string;
  email: string;
  globalRole: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.secret'),
    });
  }

  /**
   * Called by Passport after signature is verified.
   * We do a lightweight DB check to ensure the user still exists.
   */
  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const user = await this.userRepo.findOne({
      where: { id: payload.sub },
      select: ['id', 'email', 'role'],
    });

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    return {
      userId: user.id,
      email: user.email,
      globalRole: user.role,
    };
  }
}
