import { Global, Module } from '@nestjs/common';

import { DrizzleService } from './pg/drizzle.service';
import { redisProvider } from './redis/redis-provider';

@Global()
@Module({
    providers: [redisProvider, DrizzleService],
    exports: [redisProvider, DrizzleService],
})
export class DatabaseModule {}
