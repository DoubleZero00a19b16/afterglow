import { ProjectsService } from './projects.service';
import { CreateProjectDto, ProjectQueryDto, ScoreProjectDto, UpdateProjectDto } from './dto/project.dto';
import { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class ProjectsController {
    private readonly svc;
    constructor(svc: ProjectsService);
    create(workspaceId: string, user: AuthenticatedUser, dto: CreateProjectDto): Promise<import("./project.entity").Project>;
    findAll(workspaceId: string, query: ProjectQueryDto): Promise<import("./project.entity").Project[]>;
    findOne(workspaceId: string, projectId: string): Promise<import("./project.entity").Project>;
    update(workspaceId: string, projectId: string, user: AuthenticatedUser, dto: UpdateProjectDto): Promise<import("./project.entity").Project>;
    submit(workspaceId: string, projectId: string, user: AuthenticatedUser): Promise<import("./project.entity").Project>;
    score(workspaceId: string, projectId: string, user: AuthenticatedUser, dto: ScoreProjectDto): Promise<import("./project.entity").Project>;
    getScores(workspaceId: string, projectId: string): Promise<import("./project-score.entity").ProjectScore[]>;
    generateRoadmap(workspaceId: string, projectId: string): Promise<import("./project.entity").Project>;
}
