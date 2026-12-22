import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryQuestionsRepository } from '@/test/repositories/in-memory-questions-repository.js';
import { InMemoryQuestionCommentsRepository } from '@/test/repositories/in-memory-question-comments-repository.js';
import { makeQuestion } from '@/test/factories/make-question.js';
import { UniqueEntityId } from '@/core/entities/unique-entity-id.js';
import { CommentOnQuestionUseCase } from './comment-on-question.js';

let inMemoryQuestionsRepository: InMemoryQuestionsRepository;
let inMemoryQuestionCommentsRepository: InMemoryQuestionCommentsRepository;
let sut: CommentOnQuestionUseCase; // System under test

describe('Comment on question', () => {
  beforeEach(() => {
    inMemoryQuestionsRepository = new InMemoryQuestionsRepository();
    inMemoryQuestionCommentsRepository = new InMemoryQuestionCommentsRepository();
    sut = new CommentOnQuestionUseCase(inMemoryQuestionsRepository, inMemoryQuestionCommentsRepository);
  });

  it('should be able to comment on question', async () => {
    const question = makeQuestion({}, new UniqueEntityId('question-1'));
    await inMemoryQuestionsRepository.create(question);

    const { questionComment } = await sut.execute({
      questionId: 'question-1',
      authorId: 'author-1',
      content: 'Comentário teste',
    });

    expect(questionComment.id).toBeTruthy();
    expect(inMemoryQuestionCommentsRepository.items[0]).toMatchObject({ content: 'Comentário teste' });
    expect(inMemoryQuestionCommentsRepository.items[0]?.questionId.toString()).toEqual('question-1');
  });

  it('should not be able to comment on a non-existent question', async () => {
    await expect(
      sut.execute({ questionId: 'nope', authorId: 'author-1', content: 'x' }),
    ).rejects.toThrow('Question not found');
  });
});
