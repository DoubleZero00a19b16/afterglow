"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkspaceRole = void 0;
const common_1 = require("@nestjs/common");
exports.WorkspaceRole = (0, common_1.createParamDecorator)((_data, ctx) => {
    return ctx.switchToHttp().getRequest().workspaceRole;
});
//# sourceMappingURL=workspace-role.decorator.js.map