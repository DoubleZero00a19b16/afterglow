import { ProjectStatus } from '../project.entity';
import { ScoreType } from '../project-score.entity';
export declare class CreateProjectDto {
    title: string;
    description?: string;
    category?: string;
    githubRepo?: string;
    demoUrl?: string;
    deckUrl?: string;
    devpostUrl?: string;
    tags?: string[];
}
declare const UpdateProjectDto_base: import("@nestjs/common").Type<Partial<CreateProjectDto>>;
export declare class UpdateProjectDto extends UpdateProjectDto_base {
    status?: ProjectStatus;
}
export declare class ScoreProjectDto {
    scoreType: ScoreType;
    score: number;
    feedback?: string;
}
export declare class ProjectQueryDto {
    status?: ProjectStatus;
    category?: string;
    search?: string;
}
export {};
