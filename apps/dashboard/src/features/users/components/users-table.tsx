import { flexRender, type Table as TTable } from '@tanstack/react-table';

import { SortableTableHeader } from '@/features/users/components/sortable-table-header';
import { TablePaginationControls } from '@/features/users/components/table-pagination-controls';
import type { UsersTableFeatures } from '@/features/users/components/users-table-features';
import {
    UsersTableEmptyRow,
    UsersTableErrorRow,
    UsersTableLoadingRow,
} from '@/features/users/components/users-table-states';
import type { UserBase } from '@/features/users/types';
import { Table, TableBody, TableCell, TableRow } from '@/shared/ui/table';

export { createUsersColumns } from '@/features/users/components/users-table-columns';

interface UsersDataTableProps {
    table: TTable<UsersTableFeatures, UserBase>;
    isLoading?: boolean;
    isError?: boolean;
    hasActiveFilters?: boolean;
    onClearFilters?: () => void;
}

export function UsersDataTable({
    table,
    isLoading = false,
    isError = false,
    hasActiveFilters = false,
    onClearFilters,
}: UsersDataTableProps) {
    const colSpan = table.getAllColumns().length;
    return (
        <div className="space-y-4">
            <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                    <SortableTableHeader table={table} />
                    <TableBody>
                        {isError ? (
                            <UsersTableErrorRow colSpan={colSpan} />
                        ) : isLoading ? (
                            <UsersTableLoadingRow colSpan={colSpan} />
                        ) : table.getRowModel().rows.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id} className="border-border">
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <UsersTableEmptyRow
                                colSpan={colSpan}
                                hasActiveFilters={hasActiveFilters}
                                onClearFilters={onClearFilters}
                            />
                        )}
                    </TableBody>
                </Table>
            </div>

            <TablePaginationControls table={table} />
        </div>
    );
}
