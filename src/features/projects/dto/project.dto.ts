import {
  IsString, IsNotEmpty, IsEnum, IsOptional, IsArray,
  IsUrl, MaxLength, IsNumber, Min, Max, IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { ProjectStatus } from '../project.entity';
import { ScoreType } from '../project-score.entity';

export class CreateProjectDto {
  @ApiProperty({ example: 'FinFlow – AI-powered budgeting' })
  @IsString() @IsNotEmpty() @MaxLength(200)
  title: string;

  @ApiPropertyOptional()
  @IsOptional() @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'FinTech' })
  @IsOptional() @IsString() @MaxLength(100)
  category?: string;

  @ApiPropertyOptional()
  @IsOptional() @IsUrl()
  githubRepo?: string;

  @ApiPropertyOptional()
  @IsOptional() @IsUrl()
  demoUrl?: string;

  @ApiPropertyOptional()
  @IsOptional() @IsUrl()
  deckUrl?: string;

  @ApiPropertyOptional()
  @IsOptional() @IsUrl()
  devpostUrl?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional() @IsArray() @IsString({ each: true })
  tags?: string[];
}

export class UpdateProjectDto extends PartialType(CreateProjectDto) {
  @ApiPropertyOptional({ enum: ProjectStatus })
  @IsOptional() @IsEnum(ProjectStatus)
  status?: ProjectStatus;
}

export class ScoreProjectDto {
  @ApiProperty({ enum: ScoreType })
  @IsEnum(ScoreType)
  scoreType: ScoreType;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumber() @Min(0) @Max(100)
  score: number;

  @ApiPropertyOptional()
  @IsOptional() @IsString() @MaxLength(1000)
  feedback?: string;
}

export class ProjectQueryDto {
  @ApiPropertyOptional({ enum: ProjectStatus })
  @IsOptional() @IsEnum(ProjectStatus)
  status?: ProjectStatus;

  @ApiPropertyOptional()
  @IsOptional() @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional() @IsString()
  search?: string;
}
