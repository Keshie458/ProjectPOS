import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';
import { RolesGuard } from './roles.guard';
import { APP_GUARD } from '@nestjs/core';


@Module({
  imports: [
    PassportModule,
    JwtModule.register({}), // Supabase signs the tokens, we just verify them
  ],
  providers: [JwtStrategy, RolesGuard],
  exports: [PassportModule, JwtStrategy, RolesGuard],
})
export class AuthModule {
   
    }
