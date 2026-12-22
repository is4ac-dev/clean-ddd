import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryAnswersRepository } from '@/test/repositories/in-memory-answers-repository.js';
import { InMemoryAnswerCommentsRepository } from '@/test/repositories/in-memory-answer-comments-repository.js';
import { makeAnswer } from '@/test/factories/make-answer.js';
import { UniqueEntityId } from '@/core/entities/unique-entity-id.js';
import { CommentOnAnswerUseCase } from './comment-on-answer.js';

let inMemoryAnswersRepository: InMemoryAnswersRepository;
let inMemoryAnswerCommentsRepository: InMemoryAnswerCommentsRepository;
let sut: CommentOnAnswerUseCase; // System under test

describe('Comment on answer', () => {
  beforeEach(() => {
    inMemoryAnswersRepository = new InMemoryAnswersRepository();
    inMemoryAnswerCommentsRepository = new InMemoryAnswerCommentsRepository();
    sut = new CommentOnAnswerUseCase(inMemoryAnswersRepository, inMemoryAnswerCommentsRepository);
  });

  it('should be able to comment on answer', async () => {
    const answer = makeAnswer({}, new UniqueEntityId('answer-1'));
    await inMemoryAnswersRepository.create(answer);

    const { answerComment } = await sut.execute({
      answerId: 'answer-1',
      authorId: 'author-1',
      content: 'Comentário teste',
    });

    expect(answerComment.id).toBeTruthy();
    expect(inMemoryAnswerCommentsRepository.items[0]).toMatchObject({ content: 'Comentário teste' });
    expect(inMemoryAnswerCommentsRepository.items[0]?.answerId.toString()).toEqual('answer-1');
  });

  it('should not be able to comment on a non-existent answer', async () => {
    await expect(sut.execute({ answerId: 'nope', authorId: 'author-1', content: 'x' })).rejects.toThrow(
      'Answer not found',
    );
  });
});
