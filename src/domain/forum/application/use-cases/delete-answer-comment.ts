import type { AnswerCommentsRepository } from '@/domain/repositories/answer-comments-repository.js';

interface DeleteAnswerCommentUseCaseRequest {
  authorId: string;
  answerCommentId: string;
}

export class DeleteAnswerCommentUseCase {
  constructor(private answerCommentsRepository: AnswerCommentsRepository) {}

  async execute({ authorId, answerCommentId }: DeleteAnswerCommentUseCaseRequest): Promise<void> {
    const answerComment = await this.answerCommentsRepository.findById(answerCommentId);

    if (!answerComment) {
      throw new Error('Answer comment not found');
    }

    if (authorId !== answerComment.authorId.toString()) {
      throw new Error('Not allowed');
    }

    await this.answerCommentsRepository.delete(answerComment);
  }
}
