import { StorageService } from '../application/StorageService';
import { Question } from '../domain/Question';
import { Answer } from '../domain/Answer';
import { PracticeSession, UserStats } from '../domain/Statistics';
export declare class StorageServiceImpl implements StorageService {
    private questionsPath;
    private answersPath;
    private sessionsPath;
    private statsPath;
    constructor();
    saveQuestions(questions: Question[]): Promise<void>;
    loadQuestions(): Promise<Question[]>;
    saveAnswers(answers: Answer[]): Promise<void>;
    loadAnswers(): Promise<Answer[]>;
    savePracticeSession(session: PracticeSession): Promise<void>;
    loadPracticeSessions(): Promise<PracticeSession[]>;
    saveUserStats(stats: UserStats): Promise<void>;
    loadUserStats(userId: string): Promise<UserStats | null>;
}
//# sourceMappingURL=StorageServiceImpl.d.ts.map