import { Injectable, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { drizzle, PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as relations from './schemas/relations';
import * as schema from './schemas/schema';

const fullSchema = { ...schema, ...relations };

@Injectable()
export class DrizzleService implements OnModuleDestroy, OnModuleInit {
    private readonly client: postgres.Sql;
    readonly db: PostgresJsDatabase<typeof fullSchema>;

    constructor() {
        this.client = postgres(process.env['DATABASE_URL'] ?? '');
        this.db = drizzle(this.client, { schema: fullSchema, casing: 'snake_case' });
    }

    async onModuleInit() {
        try {
            await this.db.execute('SELECT 1+1 AS result');
        } catch (cause) {
            throw new Error(`Failed to connect to the database`, { cause });
        }
    }

    async onModuleDestroy() {
        await this.client.end();
    }
}
