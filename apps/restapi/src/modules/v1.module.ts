import { Module } from '@nestjs/common';

import { ActivityModule } from './activity/activity.module';
import { AgentModule } from './agent/agent.module';
import { AuthModule } from './auth/auth.module';
import { ClassSessionsModule } from './class-sessions/class-sessions.module';
import { ClassesModule } from './classes/classes.module';
import { ExercisesModule } from './exercises/exercises.module';
import { HealthModule } from './health/health.module';
import { MeasurementsModule } from './measurements/measurements.module';
import { MembershipsModule } from './memberships/memberships.module';
import { ReservationsModule } from './reservations/reservations.module';
import { RoutinesModule } from './routines/routines.module';
import { StatsModule } from './stats/stats.module';
import { TseModule } from './tse/tse.module';
import { UsersModule } from './users/users.module';

@Module({
    imports: [
        HealthModule,
        AuthModule,
        UsersModule,
        ActivityModule,
        MeasurementsModule,
        MembershipsModule,
        TseModule,
        ClassesModule,
        ClassSessionsModule,
        ReservationsModule,
        AgentModule,
        ExercisesModule,
        RoutinesModule,
        StatsModule,
    ],
})
export class V1Module {}
