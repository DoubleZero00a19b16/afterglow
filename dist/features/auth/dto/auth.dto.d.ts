import { GlobalRole } from '../../../features/users/user.entity';
export declare class RegisterDto {
    email: string;
    name: string;
    password: string;
    role?: GlobalRole;
}
export declare class LoginDto {
    email: string;
    password: string;
}
export declare class TokenResponseDto {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    role: GlobalRole;
    userId: string;
}
export declare class RefreshTokenDto {
    refreshToken: string;
}
