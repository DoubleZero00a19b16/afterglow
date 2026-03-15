/**
 * teams.service.ts
 * All operations are workspace-scoped. workspaceId is always the first param.
 */
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Team } from './team.entity';
import { TeamMember, TeamMemberRoleType, ParticipantStatus } from './team-member.entity';
import { Workspace } from '../workspaces/workspace.entity';
import {
  AddTeamMemberDto, CreateTeamDto, UpdateMemberRoleDto, UpdateTeamDto,
} from './dto/team.dto';

@Injectable()
export class TeamsService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepo: Repository<Team>,
    @InjectRepository(TeamMember)
    private readonly memberRepo: Repository<TeamMember>,
    @InjectRepository(Workspace)
    private readonly workspaceRepo: Repository<Workspace>,
  ) {}

  // ── CRUD ──────────────────────────────────────────────────────────────────

  async create(workspaceId: string, leadId: string, dto: CreateTeamDto): Promise<Team> {
    await this.assertWorkspaceExists(workspaceId);

    // A user can only lead one team per workspace
    const existingLead = await this.teamRepo.findOne({ where: { workspaceId, leadId } });
    if (existingLead) {
      throw new ConflictException('You are already the lead of a team in this workspace');
    }

    const team = await this.teamRepo.save(
      this.teamRepo.create({
        workspaceId,
        leadId,
        name: dto.name,
        tagline: dto.tagline ?? null,
        tags: dto.tags ?? null,
      }),
    );

    // Auto-add the creator as a LEAD member
    await this.memberRepo.save(
      this.memberRepo.create({
        teamId: team.id,
        userId: leadId,
        roleType: TeamMemberRoleType.LEAD,
        status: ParticipantStatus.ACTIVE,
      }),
    );

    return team;
  }

  async findAll(workspaceId: string): Promise<Team[]> {
    return this.teamRepo.find({
      where: { workspaceId },
      relations: ['members', 'members.user'],
      order: { createdAt: 'ASC' },
    });
  }

  async findOne(workspaceId: string, teamId: string): Promise<Team> {
    const team = await this.teamRepo.findOne({
      where: { id: teamId, workspaceId },
      relations: ['members', 'members.user', 'lead'],
    });
    if (!team) throw new NotFoundException(`Team ${teamId} not found in this workspace`);
    return team;
  }

  async update(
    workspaceId: string,
    teamId: string,
    userId: string,
    dto: UpdateTeamDto,
  ): Promise<Team> {
    const team = await this.findOne(workspaceId, teamId);
    this.assertTeamLead(team, userId);
    Object.assign(team, dto);
    return this.teamRepo.save(team);
  }

  async delete(workspaceId: string, teamId: string, userId: string): Promise<void> {
    const team = await this.findOne(workspaceId, teamId);
    this.assertTeamLead(team, userId);
    await this.teamRepo.remove(team);
  }

  // ── Members ───────────────────────────────────────────────────────────────

  async addMember(
    workspaceId: string,
    teamId: string,
    leadId: string,
    dto: AddTeamMemberDto,
  ): Promise<TeamMember> {
    const team = await this.findOne(workspaceId, teamId);
    this.assertTeamLead(team, leadId);

    // Enforce max team size from workspace settings
    const ws = await this.workspaceRepo.findOne({ where: { id: workspaceId } });
    const maxSize = ws?.settings?.maxTeamSize ?? 6;
    const currentSize = await this.memberRepo.count({ where: { teamId } });
    if (currentSize >= maxSize) {
      throw new ConflictException(`Team is full (max ${maxSize} members)`);
    }

    // A user can only be in one team per workspace
    const alreadyInWorkspace = await this.memberRepo
      .createQueryBuilder('tm')
      .innerJoin(Team, 't', 't.id = tm.teamId')
      .where('t.workspaceId = :workspaceId', { workspaceId })
      .andWhere('tm.userId = :userId', { userId: dto.userId })
      .getCount();

    if (alreadyInWorkspace > 0) {
      throw new ConflictException('This user is already a member of a team in this workspace');
    }

    return this.memberRepo.save(
      this.memberRepo.create({
        teamId,
        userId: dto.userId,
        roleType: dto.roleType ?? TeamMemberRoleType.OTHER,
        status: ParticipantStatus.ACTIVE,
      }),
    );
  }

  async removeMember(
    workspaceId: string,
    teamId: string,
    leadId: string,
    userId: string,
  ): Promise<void> {
    const team = await this.findOne(workspaceId, teamId);
    this.assertTeamLead(team, leadId);

    if (userId === leadId) {
      throw new ConflictException('Team lead cannot remove themselves; transfer lead first');
    }

    const member = await this.memberRepo.findOne({ where: { teamId, userId } });
    if (!member) throw new NotFoundException('Member not found in this team');

    await this.memberRepo.remove(member);
  }

  async updateMemberRole(
    workspaceId: string,
    teamId: string,
    leadId: string,
    userId: string,
    dto: UpdateMemberRoleDto,
  ): Promise<TeamMember> {
    await this.findOne(workspaceId, teamId); // workspace isolation check
    const member = await this.memberRepo.findOne({ where: { teamId, userId } });
    if (!member) throw new NotFoundException('Member not found');
    member.roleType = dto.roleType;
    return this.memberRepo.save(member);
  }

  /**
   * Called by the lifecycle pulse-check cron.
   * Increments missedPulseChecks for members who haven't responded.
   * After 2 misses → status = GHOSTED, notify manager.
   */
  async markMissedPulse(teamId: string, userId: string): Promise<void> {
    const member = await this.memberRepo.findOne({ where: { teamId, userId } });
    if (!member) return;

    member.missedPulseChecks += 1;
    if (member.missedPulseChecks >= 2) {
      member.status = ParticipantStatus.GHOSTED;
    }
    await this.memberRepo.save(member);
  }

  async recordPulseResponse(teamId: string, userId: string): Promise<void> {
    await this.memberRepo.update(
      { teamId, userId },
      { lastPulseAt: new Date(), missedPulseChecks: 0, status: ParticipantStatus.ACTIVE },
    );
  }

  // ── Private ───────────────────────────────────────────────────────────────

  private assertTeamLead(team: Team, userId: string): void {
    if (team.leadId !== userId) {
      throw new ForbiddenException('Only the team lead can perform this action');
    }
  }

  private async assertWorkspaceExists(workspaceId: string): Promise<void> {
    const exists = await this.workspaceRepo.findOne({
      where: { id: workspaceId },
      select: ['id'],
    });
    if (!exists) throw new NotFoundException(`Workspace ${workspaceId} not found`);
  }
}
