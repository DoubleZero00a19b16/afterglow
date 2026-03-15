import { SetMetadata } from '@nestjs/common';
import { GlobalRole } from '../../features/users/user.entity';

export const ROLES_KEY = 'roles';
/** Restrict a route to one or more global roles. */
export const Roles = (...roles: GlobalRole[]) => SetMetadata(ROLES_KEY, roles);
