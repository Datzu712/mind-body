import type { AppRole } from '../src/common/constant/roles.constant';
import type { User } from '../src/infra/database/pg/schemas/drizzle.schema';

declare module 'fastify' {
    interface FastifyRequest {
        user?: User;
        roles?: AppRole[];
    }
}
