import {
  IsString, IsNotEmpty, IsEnum, IsOptional, IsArray,
  IsUUID, MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { TeamMemberRoleType } from '../team-member.entity';

export class CreateTeamDto {
  @ApiProperty({ example: 'Team Nebula' })
  @IsString() @IsNotEmpty() @MaxLength(200)
  name: string;

  @ApiPropertyOptional({ example: 'AI-powered carbon accounting' })
  @IsOptional() @IsString() @MaxLength(500)
  tagline?: string;

  @ApiPropertyOptional({ type: [String], example: ['climate', 'ai', 'b2b'] })
  @IsOptional() @IsArray() @IsString({ each: true })
  tags?: string[];
}

export class UpdateTeamDto extends PartialType(CreateTeamDto) {}

export class AddTeamMemberDto {
  @ApiProperty()
  @IsUUID()
  userId: string;

  @ApiPropertyOptional({ enum: TeamMemberRoleType })
  @IsOptional() @IsEnum(TeamMemberRoleType)
  roleType?: TeamMemberRoleType;
}

export class UpdateMemberRoleDto {
  @ApiProperty({ enum: TeamMemberRoleType })
  @IsEnum(TeamMemberRoleType)
  roleType: TeamMemberRoleType;
}
