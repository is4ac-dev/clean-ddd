import type { QuestionsRepository } from '@/domain/repositories/questions-repository.js';
import type { Question } from '../../enterprise/entities/question.js';

interface GetQuestionBySlugRequest {
  slug: string;
}

interface GetQuestionBySlugResponse {
  question: Question;
}

export class GetQuestionBySlugUseCase {
  constructor(private questionsRepository: QuestionsRepository) {}

  async execute({ slug }: GetQuestionBySlugRequest): Promise<GetQuestionBySlugResponse> {
    const question = await this.questionsRepository.findBySlug(slug);

    if (!question) {
      throw new Error('Question not found');
    }

    return {
      question,
    };
  }
}
