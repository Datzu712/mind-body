import { columnVisibilityFeature, rowPaginationFeature, rowSortingFeature, tableFeatures } from '@tanstack/react-table';

/** Server-driven sorting and pagination: no client row models needed. */
export const usersTableFeatures = tableFeatures({ columnVisibilityFeature, rowSortingFeature, rowPaginationFeature });

export type UsersTableFeatures = typeof usersTableFeatures;
