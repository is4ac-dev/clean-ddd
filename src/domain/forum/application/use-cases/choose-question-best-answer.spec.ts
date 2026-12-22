import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryAnswersRepository } from "@/test/repositories/in-memory-answers-repository.js";
import { InMemoryQuestionsRepository } from "@/test/repositories/in-memory-questions-repository.js";
import { makeAnswer } from "@/test/factories/make-answer.js";
import { makeQuestion } from "@/test/factories/make-question.js";
import { UniqueEntityId } from "@/core/entities/unique-entity-id.js";
import { ChooseQuestionBestAnswerUseCase } from "./choose-question-best-answer.js";
import { NotAllowedError } from "./errors/not-allowed-error.js";
import { ResourceNotFoundError } from "./errors/resource-not-found-error.js";

let inMemoryQuestionsRepository: InMemoryQuestionsRepository;
let inMemoryAnswersRepository: InMemoryAnswersRepository;
let sut: ChooseQuestionBestAnswerUseCase; // System under test

describe("Choose question best answer", () => {
  beforeEach(() => {
    inMemoryQuestionsRepository = new InMemoryQuestionsRepository();
    inMemoryAnswersRepository = new InMemoryAnswersRepository();
    sut = new ChooseQuestionBestAnswerUseCase(
      inMemoryQuestionsRepository,
      inMemoryAnswersRepository,
    );
  });

  it("should be able to choose the question best answer", async () => {
    const question = makeQuestion(
      { authorId: new UniqueEntityId("author-1") },
      new UniqueEntityId("question-1"),
    );
    const answer = makeAnswer(
      { questionId: question.id },
      new UniqueEntityId("answer-1"),
    );
    await inMemoryQuestionsRepository.create(question);
    await inMemoryAnswersRepository.create(answer);

    const result = await sut.execute({
      answerId: "answer-1",
      authorId: "author-1",
    });

    expect(result.isRight()).toBe(true);

    expect(
      inMemoryQuestionsRepository.items[0]?.bestAnswerId?.toString(),
    ).toEqual("answer-1");
  });

  it("should not be able to choose another user question best answer", async () => {
    const question = makeQuestion(
      { authorId: new UniqueEntityId("author-1") },
      new UniqueEntityId("question-1"),
    );
    const answer = makeAnswer(
      { questionId: question.id },
      new UniqueEntityId("answer-1"),
    );
    await inMemoryQuestionsRepository.create(question);
    await inMemoryAnswersRepository.create(answer);

    const result = await sut.execute({
      answerId: "answer-1",
      authorId: "author-2",
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(NotAllowedError);
  });

  it("should not be able to choose a non-existent answer", async () => {
    const result = await sut.execute({
      answerId: "nope",
      authorId: "author-1",
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
