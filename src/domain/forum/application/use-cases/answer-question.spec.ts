import { beforeEach, describe, expect, it } from 'vitest';
import { AnswerQuestionUseCase } from '@/domain/forum/application/use-cases/answer-question.js';
import { InMemoryAnswersRepository } from '@/test/repositories/in-memory-answers-repository.js';

let inMemoryAnswersRepository: InMemoryAnswersRepository;
let sut: AnswerQuestionUseCase; // System under test

describe('Create an answer', () => {
  beforeEach(() => {
    inMemoryAnswersRepository = new InMemoryAnswersRepository();
    sut = new AnswerQuestionUseCase(inMemoryAnswersRepository);
  });

  it('create an answer', async () => {
    const { answer } = await sut.execute({
      questionId: '1',
      instructorId: '1',
      content: 'Conteúdo da resposta',
    });

    expect(answer.id).toBeTruthy();
    expect(inMemoryAnswersRepository.items[0]?.id).toEqual(answer.id);
  });
});
