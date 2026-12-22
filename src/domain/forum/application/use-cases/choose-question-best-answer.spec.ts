import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryAnswersRepository } from '@/test/repositories/in-memory-answers-repository.js';
import { InMemoryQuestionsRepository } from '@/test/repositories/in-memory-questions-repository.js';
import { makeAnswer } from '@/test/factories/make-answer.js';
import { makeQuestion } from '@/test/factories/make-question.js';
import { UniqueEntityId } from '@/core/entities/unique-entity-id.js';
import { ChooseQuestionBestAnswerUseCase } from './choose-question-best-answer.js';

let inMemoryQuestionsRepository: InMemoryQuestionsRepository;
let inMemoryAnswersRepository: InMemoryAnswersRepository;
let sut: ChooseQuestionBestAnswerUseCase; // System under test

describe('Choose question best answer', () => {
  beforeEach(() => {
    inMemoryQuestionsRepository = new InMemoryQuestionsRepository();
    inMemoryAnswersRepository = new InMemoryAnswersRepository();
    sut = new ChooseQuestionBestAnswerUseCase(inMemoryQuestionsRepository, inMemoryAnswersRepository);
  });

  it('should be able to choose the question best answer', async () => {
    const question = makeQuestion({ authorId: new UniqueEntityId('author-1') }, new UniqueEntityId('question-1'));
    const answer = makeAnswer({ questionId: question.id }, new UniqueEntityId('answer-1'));
    await inMemoryQuestionsRepository.create(question);
    await inMemoryAnswersRepository.create(answer);

    await sut.execute({ answerId: 'answer-1', authorId: 'author-1' });

    expect(inMemoryQuestionsRepository.items[0]?.bestAnswerId?.toString()).toEqual('answer-1');
  });

  it('should not be able to choose another user question best answer', async () => {
    const question = makeQuestion({ authorId: new UniqueEntityId('author-1') }, new UniqueEntityId('question-1'));
    const answer = makeAnswer({ questionId: question.id }, new UniqueEntityId('answer-1'));
    await inMemoryQuestionsRepository.create(question);
    await inMemoryAnswersRepository.create(answer);

    await expect(sut.execute({ answerId: 'answer-1', authorId: 'author-2' })).rejects.toThrow('Not allowed');
  });

  it('should not be able to choose a non-existent answer', async () => {
    await expect(sut.execute({ answerId: 'nope', authorId: 'author-1' })).rejects.toThrow('Answer not found');
  });
});
