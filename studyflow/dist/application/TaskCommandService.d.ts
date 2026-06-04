import { Task, CreateTaskCommand } from '../domain/Task';
export interface TaskCommandService {
    createTask(input: CreateTaskCommand): Task;
    completeTask(taskId: string): Task;
}
//# sourceMappingURL=TaskCommandService.d.ts.map