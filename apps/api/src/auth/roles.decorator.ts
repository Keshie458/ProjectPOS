import { SetMetadata } from '@nestjs/common';

// This allows us to use @Roles('owner') on our controllers
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);