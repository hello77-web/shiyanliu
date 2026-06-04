import { Task } from '../domain/Task';
import { PaginationQuery, PaginatedResult } from './Pagination';
export interface TaskQueryService {
    getTasksByPriority(userId: string, query?: PaginationQuery): PaginatedResult<Task>;
    getTasksDueBy(dueDate: Date, query?: PaginationQuery): PaginatedResult<Task>;
}
//# sourceMappingURL=TaskQueryService.d.ts.map