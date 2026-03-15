import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { Strategy } from 'passport-jwt';
import { User } from '../../users/user.entity';
export interface JwtPayload {
    sub: string;
    email: string;
    globalRole: string;
    iat?: number;
    exp?: number;
}
export interface AuthenticatedUser {
    userId: string;
    email: string;
    globalRole: string;
}
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly userRepo;
    constructor(configService: ConfigService, userRepo: Repository<User>);
    validate(payload: JwtPayload): Promise<AuthenticatedUser>;
}
export {};
