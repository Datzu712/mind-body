import { Module } from '@nestjs/common';

import { KeycloakModule } from '@/infra/keycloak/keycloak.module';

import { AuthModule } from '../auth/auth.module';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

@Module({
    imports: [AuthModule, KeycloakModule],
    controllers: [HealthController],
    providers: [HealthService],
})
export class HealthModule {}
