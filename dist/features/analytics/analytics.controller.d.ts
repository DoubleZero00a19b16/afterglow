import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly svc;
    constructor(svc: AnalyticsService);
    summary(workspaceId: string): Promise<import("./analytics.service").WorkspaceSummary>;
    projectRadar(workspaceId: string, minHealthScore?: number, category?: string, limit?: number): Promise<import("./analytics.service").ProjectRadarItem[]>;
    ecosystemHeatmap(workspaceId: string): Promise<import("./analytics.service").EcosystemHeatmapItem[]>;
    talentRadar(workspaceId: string): Promise<import("./analytics.service").TalentRadarItem[]>;
    platformStats(): Promise<{
        totalWorkspaces: number;
        activeWorkspaces: number;
        totalParticipants: number;
        totalProjects: number;
    }>;
}
