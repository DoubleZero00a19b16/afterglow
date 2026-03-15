import { Project } from './project.entity';
import { User } from '../users/user.entity';
export declare enum ScoreType {
    JURY = "JURY",
    MENTOR = "MENTOR",
    PRESENTATION = "PRESENTATION"
}
export declare class ProjectScore {
    id: string;
    projectId: string;
    project: Project;
    scorerId: string;
    scorer: User;
    scoreType: ScoreType;
    score: number;
    feedback: string | null;
    createdAt: Date;
}
