import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { PinoLoggerModule } from './common/logger/logger.module';
import { AppConfigModule } from './config/config.module';
import { DatabaseModule } from './infra/database/database.module';
import { V1Module } from './modules/v1.module';

@Module({
    imports: [AppConfigModule, PinoLoggerModule, DatabaseModule, ScheduleModule.forRoot(), V1Module],
})
export class AppModule {}
