"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SkipWorkspaceCheck = exports.SKIP_WORKSPACE_CHECK_KEY = void 0;
const common_1 = require("@nestjs/common");
exports.SKIP_WORKSPACE_CHECK_KEY = 'skipWorkspaceCheck';
const SkipWorkspaceCheck = () => (0, common_1.SetMetadata)(exports.SKIP_WORKSPACE_CHECK_KEY, true);
exports.SkipWorkspaceCheck = SkipWorkspaceCheck;
//# sourceMappingURL=skip-workspace-check.decorator.js.map