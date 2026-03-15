import { TeamMemberRoleType } from '../team-member.entity';
export declare class CreateTeamDto {
    name: string;
    tagline?: string;
    tags?: string[];
}
declare const UpdateTeamDto_base: import("@nestjs/common").Type<Partial<CreateTeamDto>>;
export declare class UpdateTeamDto extends UpdateTeamDto_base {
}
export declare class AddTeamMemberDto {
    userId: string;
    roleType?: TeamMemberRoleType;
}
export declare class UpdateMemberRoleDto {
    roleType: TeamMemberRoleType;
}
export {};
