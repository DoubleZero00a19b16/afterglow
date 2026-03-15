/**
 * notifications.service.ts
 *
 * Centralised service for all outgoing communications:
 *   - Transactional emails (pulse checks, welcome, resource drops)
 *   - WebSocket push (real-time alerts, pulse confirmations)
 *
 * MVP: all email sends are mocked/logged.
 * Production: swap the _sendEmail stub for @sendgrid/mail or nodemailer.
 */
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';

export interface EmailPayload {
  to: string;
  subject: string;
  templateId?: string;   // SendGrid dynamic template id
  data?: Record<string, unknown>;
  text?: string;          // plain text fallback
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  // ── Public API ────────────────────────────────────────────────────────────

  async sendWelcomeEmail(userId: string): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId }, select: ['email', 'name'] });
    if (!user) return;

    await this._sendEmail({
      to: user.email,
      subject: 'Welcome to AfterGlow 🚀',
      text: `Hi ${user.name}, your account is ready. Let's keep building!`,
    });
  }

  async sendPulseCheckEmail(userId: string, workspaceId: string): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId }, select: ['email', 'name', 'unsubscribed'] });
    if (!user || user.unsubscribed) return;

    await this._sendEmail({
      to: user.email,
      subject: 'Quick check-in from AfterGlow',
      text: `Hi ${user.name}, how's the project going? Reply or visit your dashboard to keep your status active.`,
      data: { workspaceId, userId },
    });
  }

  async sendResourceDrop(userId: string, milestoneTitle: string, resourceUrls: string[]): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId }, select: ['email', 'name', 'unsubscribed'] });
    if (!user || user.unsubscribed) return;

    await this._sendEmail({
      to: user.email,
      subject: `New resources unlocked: ${milestoneTitle}`,
      text: `You've reached a new milestone! Here are your resources:\n${resourceUrls.join('\n')}`,
    });
  }

  async sendGhostingAlert(managerEmail: string, participantName: string, workspaceName: string): Promise<void> {
    await this._sendEmail({
      to: managerEmail,
      subject: `[AfterGlow] Participant may be ghosting – ${participantName}`,
      text: `${participantName} hasn't responded to 2+ pulse checks in ${workspaceName}. You may want to reach out.`,
    });
  }

  async sendInvestorDigest(investorEmail: string, projects: Array<{ title: string; healthScore: number }>): Promise<void> {
    const lines = projects.map(p => `• ${p.title} — Health: ${p.healthScore}/100`).join('\n');
    await this._sendEmail({
      to: investorEmail,
      subject: 'Your monthly AfterGlow project digest',
      text: `Projects you're following this month:\n\n${lines}`,
    });
  }

  // ── Private stub (replace with real transport) ────────────────────────────

  private async _sendEmail(payload: EmailPayload): Promise<void> {
    // MOCK: log to console. In production:
    //   await sgMail.send({ to: payload.to, from: 'noreply@afterglow.dev', ... })
    this.logger.log(`[Email → ${payload.to}] "${payload.subject}"`);
  }
}
