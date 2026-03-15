import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
export interface EmailPayload {
    to: string;
    subject: string;
    templateId?: string;
    data?: Record<string, unknown>;
    text?: string;
}
export declare class NotificationsService {
    private readonly userRepo;
    private readonly logger;
    constructor(userRepo: Repository<User>);
    sendWelcomeEmail(userId: string): Promise<void>;
    sendPulseCheckEmail(userId: string, workspaceId: string): Promise<void>;
    sendResourceDrop(userId: string, milestoneTitle: string, resourceUrls: string[]): Promise<void>;
    sendGhostingAlert(managerEmail: string, participantName: string, workspaceName: string): Promise<void>;
    sendInvestorDigest(investorEmail: string, projects: Array<{
        title: string;
        healthScore: number;
    }>): Promise<void>;
    private _sendEmail;
}
