import { SetMetadata } from '@nestjs/common';

import { IS_PUBLIC_RESOURCE_KEY } from '@/common/constant/public.decorator';

export const Public = () => SetMetadata(IS_PUBLIC_RESOURCE_KEY, true);
