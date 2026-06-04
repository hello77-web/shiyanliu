export interface PaginationQuery {
    page?: number;
    pageSize?: number;
}
export interface PaginatedResult<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
}
//# sourceMappingURL=Pagination.d.ts.map