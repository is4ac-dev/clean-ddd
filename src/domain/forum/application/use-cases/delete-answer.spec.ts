import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryAnswersRepository } from '@/test/repositories/in-memory-answers-repository.js';
import { makeAnswer } from '@/test/factories/make-answer.js';
import { UniqueEntityId } from '@/core/entities/unique-entity-id.js';
import { DeleteAnswerUseCase } from './delete-answer.js';

let inMemoryAnswersRepository: InMemoryAnswersRepository;
let sut: DeleteAnswerUseCase; // System under test

describe('Delete an answer', () => {
  beforeEach(() => {
    inMemoryAnswersRepository = new InMemoryAnswersRepository();
    sut = new DeleteAnswerUseCase(inMemoryAnswersRepository);
  });

  it('should be able to delete an answer', async () => {
    const newAnswer = makeAnswer({ authorId: new UniqueEntityId('author-1') }, new UniqueEntityId('answer-1'));
    await inMemoryAnswersRepository.create(newAnswer);

    await sut.execute({ answerId: 'answer-1', authorId: 'author-1' });

    expect(inMemoryAnswersRepository.items).toHaveLength(0);
  });

  it('should not be able to delete an answer from another author', async () => {
    const newAnswer = makeAnswer({ authorId: new UniqueEntityId('author-1') }, new UniqueEntityId('answer-1'));
    await inMemoryAnswersRepository.create(newAnswer);

    await expect(sut.execute({ answerId: 'answer-1', authorId: 'author-2' })).rejects.toThrow('Not allowed');
    expect(inMemoryAnswersRepository.items).toHaveLength(1);
  });

  it('should not be able to delete a non-existent answer', async () => {
    await expect(sut.execute({ answerId: 'nope', authorId: 'author-1' })).rejects.toThrow('Answer not found');
  });
});
