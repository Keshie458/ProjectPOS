import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Get the roles required for this specific URL
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    
    // If no roles are required, let them in
    if (!requiredRoles) {
      return true;
    }

    // Get the user from the request (attached by JwtStrategy)
    const { user } = context.switchToHttp().getRequest();
    
    // Check if the user's role matches one of the required roles
    return requiredRoles.includes(user.role);
  }
}