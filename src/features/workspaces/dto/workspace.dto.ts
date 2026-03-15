import {
  IsString, IsNotEmpty, IsDateString, IsEnum, IsOptional,
  IsObject, MaxLength, Matches, IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { WorkspaceStatus, WorkspaceSettings } from '../workspace.entity';
import { WorkspaceAdminRole } from '../workspace-admin.entity';

export class CreateWorkspaceDto {
  @ApiProperty({ example: 'HackLondon 2025' })
  @IsString() @IsNotEmpty() @MaxLength(200)
  name: string;

  @ApiProperty({ example: 'hacklondon-2025', description: 'URL-safe slug, unique platform-wide' })
  @IsString()
  @Matches(/^[a-z0-9-]+$/, { message: 'slug must be lowercase alphanumeric with hyphens' })
  @MaxLength(100)
  slug: string;

  @ApiPropertyOptional()
  @IsOptional() @IsString() @MaxLength(1000)
  description?: string;

  @ApiProperty({ example: '2025-03-01T09:00:00Z' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2025-03-02T18:00:00Z' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ type: Object })
  @IsOptional() @IsObject()
  settings?: WorkspaceSettings;
}

export class UpdateWorkspaceDto extends PartialType(CreateWorkspaceDto) {
  @ApiPropertyOptional({ enum: WorkspaceStatus })
  @IsOptional() @IsEnum(WorkspaceStatus)
  status?: WorkspaceStatus;
}

export class AddWorkspaceAdminDto {
  @ApiProperty()
  @IsUUID()
  userId: string;

  @ApiProperty({ enum: WorkspaceAdminRole })
  @IsEnum(WorkspaceAdminRole)
  role: WorkspaceAdminRole;
}

export class WorkspaceQueryDto {
  @ApiPropertyOptional({ enum: WorkspaceStatus })
  @IsOptional() @IsEnum(WorkspaceStatus)
  status?: WorkspaceStatus;

  @ApiPropertyOptional()
  @IsOptional() @IsString()
  search?: string;
}
