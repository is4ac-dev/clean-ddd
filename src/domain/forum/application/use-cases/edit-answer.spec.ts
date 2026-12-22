import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryAnswersRepository } from '@/test/repositories/in-memory-answers-repository.js';
import { makeAnswer } from '@/test/factories/make-answer.js';
import { UniqueEntityId } from '@/core/entities/unique-entity-id.js';
import { EditAnswerUseCase } from './edit-answer.js';

let inMemoryAnswersRepository: InMemoryAnswersRepository;
let sut: EditAnswerUseCase; // System under test

describe('Edit an answer', () => {
  beforeEach(() => {
    inMemoryAnswersRepository = new InMemoryAnswersRepository();
    sut = new EditAnswerUseCase(inMemoryAnswersRepository);
  });

  it('should be able to edit an answer', async () => {
    const newAnswer = makeAnswer({ authorId: new UniqueEntityId('author-1') }, new UniqueEntityId('answer-1'));
    await inMemoryAnswersRepository.create(newAnswer);

    await sut.execute({ answerId: 'answer-1', authorId: 'author-1', content: 'Conteúdo editado' });

    expect(inMemoryAnswersRepository.items[0]).toMatchObject({ content: 'Conteúdo editado' });
  });

  it('should not be able to edit an answer from another author', async () => {
    const newAnswer = makeAnswer({ authorId: new UniqueEntityId('author-1') }, new UniqueEntityId('answer-1'));
    await inMemoryAnswersRepository.create(newAnswer);

    await expect(sut.execute({ answerId: 'answer-1', authorId: 'author-2', content: 'x' })).rejects.toThrow(
      'Not allowed',
    );
  });

  it('should not be able to edit a non-existent answer', async () => {
    await expect(sut.execute({ answerId: 'nope', authorId: 'author-1', content: 'x' })).rejects.toThrow(
      'Answer not found',
    );
  });
});
