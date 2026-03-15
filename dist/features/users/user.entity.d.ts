export declare enum GlobalRole {
    PARTICIPANT = "PARTICIPANT",
    MANAGER = "MANAGER",
    INVESTOR = "INVESTOR",
    ADMIN = "ADMIN"
}
export declare enum GrowthTrack {
    CONTINUE_BUILDING = "CONTINUE_BUILDING",
    LOOKING_FOR_JOB = "LOOKING_FOR_JOB",
    SELL_IDEA = "SELL_IDEA",
    UNDECIDED = "UNDECIDED"
}
export declare class User {
    id: string;
    email: string;
    name: string;
    passwordHash: string | null;
    role: GlobalRole;
    profileCompleteScore: number;
    githubId: string | null;
    githubUsername: string | null;
    linkedinId: string | null;
    avatarUrl: string | null;
    bio: string | null;
    growthTrack: GrowthTrack;
    hiringIntent: boolean;
    lastActiveAt: Date | null;
    emailVerified: boolean;
    unsubscribed: boolean;
    createdAt: Date;
    updatedAt: Date;
    hashPassword(): Promise<void>;
    comparePassword(plaintext: string): Promise<boolean>;
}
