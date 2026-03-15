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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const user_entity_1 = require("../users/user.entity");
let AuthService = class AuthService {
    constructor(userRepo, jwtService, configService) {
        this.userRepo = userRepo;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async register(dto) {
        const existing = await this.userRepo.findOne({ where: { email: dto.email } });
        if (existing) {
            throw new common_1.ConflictException('Email already registered');
        }
        const user = this.userRepo.create({
            email: dto.email,
            name: dto.name,
            passwordHash: dto.password,
            role: dto.role ?? user_entity_1.GlobalRole.PARTICIPANT,
        });
        await this.userRepo.save(user);
        return this.generateTokens(user);
    }
    async login(dto) {
        const user = await this.userRepo.findOne({
            where: { email: dto.email },
            select: ['id', 'email', 'passwordHash', 'role'],
        });
        if (!user || !(await user.comparePassword(dto.password))) {
            throw new common_1.UnauthorizedException('Invalid email or password');
        }
        await this.userRepo.update(user.id, { lastActiveAt: new Date() });
        return this.generateTokens(user);
    }
    async refresh(refreshToken) {
        let payload;
        try {
            payload = this.jwtService.verify(refreshToken, {
                secret: this.configService.get('jwt.refreshSecret'),
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Refresh token invalid or expired');
        }
        const user = await this.userRepo.findOne({
            where: { id: payload.sub },
            select: ['id', 'email', 'role'],
        });
        if (!user)
            throw new common_1.UnauthorizedException('User not found');
        return this.generateTokens(user);
    }
    generateTokens(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            globalRole: user.role,
        };
        const expiresIn = 7 * 24 * 3600;
        const accessToken = this.jwtService.sign(payload, {
            secret: this.configService.get('jwt.secret'),
            expiresIn,
        });
        const refreshToken = this.jwtService.sign(payload, {
            secret: this.configService.get('jwt.refreshSecret'),
            expiresIn: '30d',
        });
        return {
            accessToken,
            refreshToken,
            expiresIn,
            role: user.role,
            userId: user.id,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService,
        config_1.ConfigService])
], AuthService);
//# sourceMappingURL=auth.service.js.map