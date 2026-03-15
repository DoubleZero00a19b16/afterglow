import { Repository } from 'typeorm';
import { Project } from './project.entity';
import { ProjectScore } from './project-score.entity';
import { Team } from '../teams/team.entity';
import { TeamMember } from '../teams/team-member.entity';
import { WorkspaceAdmin } from '../workspaces/workspace-admin.entity';
import { CreateProjectDto, ProjectQueryDto, ScoreProjectDto, UpdateProjectDto } from './dto/project.dto';
export declare class ProjectsService {
    private readonly projectRepo;
    private readonly scoreRepo;
    private readonly teamRepo;
    private readonly memberRepo;
    private readonly adminRepo;
    constructor(projectRepo: Repository<Project>, scoreRepo: Repository<ProjectScore>, teamRepo: Repository<Team>, memberRepo: Repository<TeamMember>, adminRepo: Repository<WorkspaceAdmin>);
    create(workspaceId: string, userId: string, dto: CreateProjectDto): Promise<Project>;
    findAll(workspaceId: string, query: ProjectQueryDto): Promise<Project[]>;
    findOne(workspaceId: string, projectId: string): Promise<Project>;
    update(workspaceId: string, projectId: string, userId: string, dto: UpdateProjectDto): Promise<Project>;
    submit(workspaceId: string, projectId: string, userId: string): Promise<Project>;
    score(workspaceId: string, projectId: string, scorerId: string, dto: ScoreProjectDto): Promise<Project>;
    getScores(workspaceId: string, projectId: string): Promise<ProjectScore[]>;
    generateRoadmap(workspaceId: string, projectId: string): Promise<Project>;
    private assertProjectMember;
    private recalculateHealthScore;
    private mockGenerateMilestones;
}
