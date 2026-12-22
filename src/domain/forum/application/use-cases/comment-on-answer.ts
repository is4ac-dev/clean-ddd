import { left, right, type Either } from "@/core/either.js";
import { ResourceNotFoundError } from "./errors/resource-not-found-error.js";
import { UniqueEntityId } from "@/core/entities/unique-entity-id.js";
import type { AnswerCommentsRepository } from "@/domain/repositories/answer-comments-repository.js";
import type { AnswersRepository } from "@/domain/repositories/answers-repository.js";
import { AnswerComment } from "../../enterprise/entities/answer-comment.js";

interface CommentOnAnswerUseCaseRequest {
  authorId: string;
  answerId: string;
  content: string;
}

type CommentOnAnswerUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    answerComment: AnswerComment;
  }
>;

export class CommentOnAnswerUseCase {
  constructor(
    private answersRepository: AnswersRepository,
    private answerCommentsRepository: AnswerCommentsRepository,
  ) {}

  async execute({
    authorId,
    answerId,
    content,
  }: CommentOnAnswerUseCaseRequest): Promise<CommentOnAnswerUseCaseResponse> {
    const answer = await this.answersRepository.findById(answerId);

    if (!answer) {
      return left(new ResourceNotFoundError());
    }

    const answerComment = AnswerComment.create({
      authorId: new UniqueEntityId(authorId),
      answerId: new UniqueEntityId(answerId),
      content,
    });

    await this.answerCommentsRepository.create(answerComment);

    return right({ answerComment });
  }
}
