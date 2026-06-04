export type Priority = 'low' | 'medium' | 'high';
export interface Task {
    id: string;
    title: string;
    priority: Priority;
    dueDate: Date;
    completed: boolean;
    createdAt: Date;
}
export interface CreateTaskCommand {
    title: string;
    priority: Priority;
    dueDate: Date;
}
//# sourceMappingURL=Task.d.ts.map