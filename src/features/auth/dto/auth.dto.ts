/**
 * auth.dto.ts – all request/response shapes for the auth feature.
 */
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { GlobalRole } from '../../../features/users/user.entity';

// ── Register ──────────────────────────────────────────────────────────────

export class RegisterDto {
  @ApiProperty({ example: 'ada@afterglow.dev' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Ada Lovelace' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name: string;

  @ApiProperty({ example: 'SuperSecret123!', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  password: string;

  @ApiPropertyOptional({ enum: GlobalRole, default: GlobalRole.PARTICIPANT })
  @IsOptional()
  @IsEnum(GlobalRole)
  role?: GlobalRole;
}

// ── Login ─────────────────────────────────────────────────────────────────

export class LoginDto {
  @ApiProperty({ example: 'ada@afterglow.dev' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SuperSecret123!' })
  @IsString()
  @IsNotEmpty()
  password: string;
}

// ── Token response ────────────────────────────────────────────────────────

export class TokenResponseDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  refreshToken: string;

  @ApiProperty({ example: 604800 })
  expiresIn: number;

  @ApiProperty({ enum: GlobalRole })
  role: GlobalRole;

  @ApiProperty({ example: 'uuid-here' })
  userId: string;
}

// ── Refresh ───────────────────────────────────────────────────────────────

export class RefreshTokenDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}
