import { AuthService } from './auth.service';
import { LoginDto, RefreshTokenDto, RegisterDto, TokenResponseDto } from './dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<TokenResponseDto>;
    login(dto: LoginDto): Promise<TokenResponseDto>;
    refresh(dto: RefreshTokenDto): Promise<TokenResponseDto>;
}
