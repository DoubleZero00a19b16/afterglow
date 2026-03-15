"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../users/user.entity");
let NotificationsService = NotificationsService_1 = class NotificationsService {
    constructor(userRepo) {
        this.userRepo = userRepo;
        this.logger = new common_1.Logger(NotificationsService_1.name);
    }
    async sendWelcomeEmail(userId) {
        const user = await this.userRepo.findOne({ where: { id: userId }, select: ['email', 'name'] });
        if (!user)
            return;
        await this._sendEmail({
            to: user.email,
            subject: 'Welcome to AfterGlow 🚀',
            text: `Hi ${user.name}, your account is ready. Let's keep building!`,
        });
    }
    async sendPulseCheckEmail(userId, workspaceId) {
        const user = await this.userRepo.findOne({ where: { id: userId }, select: ['email', 'name', 'unsubscribed'] });
        if (!user || user.unsubscribed)
            return;
        await this._sendEmail({
            to: user.email,
            subject: 'Quick check-in from AfterGlow',
            text: `Hi ${user.name}, how's the project going? Reply or visit your dashboard to keep your status active.`,
            data: { workspaceId, userId },
        });
    }
    async sendResourceDrop(userId, milestoneTitle, resourceUrls) {
        const user = await this.userRepo.findOne({ where: { id: userId }, select: ['email', 'name', 'unsubscribed'] });
        if (!user || user.unsubscribed)
            return;
        await this._sendEmail({
            to: user.email,
            subject: `New resources unlocked: ${milestoneTitle}`,
            text: `You've reached a new milestone! Here are your resources:\n${resourceUrls.join('\n')}`,
        });
    }
    async sendGhostingAlert(managerEmail, participantName, workspaceName) {
        await this._sendEmail({
            to: managerEmail,
            subject: `[AfterGlow] Participant may be ghosting – ${participantName}`,
            text: `${participantName} hasn't responded to 2+ pulse checks in ${workspaceName}. You may want to reach out.`,
        });
    }
    async sendInvestorDigest(investorEmail, projects) {
        const lines = projects.map(p => `• ${p.title} — Health: ${p.healthScore}/100`).join('\n');
        await this._sendEmail({
            to: investorEmail,
            subject: 'Your monthly AfterGlow project digest',
            text: `Projects you're following this month:\n\n${lines}`,
        });
    }
    async _sendEmail(payload) {
        this.logger.log(`[Email → ${payload.to}] "${payload.subject}"`);
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map