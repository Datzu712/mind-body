import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';

import { ListExercisesQueryDto } from './dto/exercise.dtos';
import { ExercisesService } from './exercises.service';

@Controller('exercises')
export class ExercisesController {
    constructor(private readonly exercises: ExercisesService) {}

    @Get()
    async list(@Query() query: ListExercisesQueryDto) {
        return this.exercises.list(query);
    }

    @Get('facets')
    async facets() {
        return this.exercises.facets();
    }

    @Get(':id')
    async detail(@Param('id', ParseUUIDPipe) id: string) {
        return this.exercises.detail(id);
    }
}
