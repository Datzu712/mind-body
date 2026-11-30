import { Module } from '@nestjs/common';

import { PadronModule } from '../padron/padron.module';
import { TseController } from './tse.controller';
import { TseService } from './tse.service';

@Module({
    imports: [PadronModule],
    controllers: [TseController],
    providers: [TseService],
    exports: [TseService],
})
export class TseModule {}
