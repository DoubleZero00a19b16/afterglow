import { Team } from './team.entity';
import { User } from '../users/user.entity';
export declare enum TeamMemberRoleType {
    LEAD = "LEAD",
    DEVELOPER = "DEVELOPER",
    DESIGNER = "DESIGNER",
    DATA_SCIENTIST = "DATA_SCIENTIST",
    BUSINESS = "BUSINESS",
    OTHER = "OTHER"
}
export declare enum ParticipantStatus {
    ACTIVE = "ACTIVE",
    GHOSTED = "GHOSTED",
    INACTIVE = "INACTIVE",
    EXITED = "EXITED"
}
export declare class TeamMember {
    id: string;
    teamId: string;
    team: Team;
    userId: string;
    user: User;
    roleType: TeamMemberRoleType;
    status: ParticipantStatus;
    missedPulseChecks: number;
    lastPulseAt: Date | null;
    highPotential: boolean;
    introOptIn: boolean;
    joinedAt: Date;
}
