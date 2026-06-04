import { StatsService } from '../application/StatsService';
import { PracticeSession, UserStats, SessionStats } from '../domain/Statistics';
import { Answer } from '../domain/Answer';
export declare class StatsServiceImpl implements StatsService {
    calculateSessionStats(answers: Answer[]): SessionStats;
    updateUserStats(session: PracticeSession, existingStats?: UserStats): UserStats;
    private calculateAccuracy;
    getDailyStats(date: Date): Promise<UserStats | null>;
    getWeeklyStats(startDate: Date, endDate: Date): Promise<UserStats | null>;
}
//# sourceMappingURL=StatsServiceImpl.d.ts.map