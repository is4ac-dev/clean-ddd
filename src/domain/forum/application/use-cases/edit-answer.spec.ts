import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryAnswersRepository } from "@/test/repositories/in-memory-answers-repository.js";
import { makeAnswer } from "@/test/factories/make-answer.js";
import { UniqueEntityId } from "@/core/entities/unique-entity-id.js";
import { EditAnswerUseCase } from "./edit-answer.js";
import { NotAllowedError } from "./errors/not-allowed-error.js";
import { ResourceNotFoundError } from "./errors/resource-not-found-error.js";

let inMemoryAnswersRepository: InMemoryAnswersRepository;
let sut: EditAnswerUseCase; // System under test

describe("Edit an answer", () => {
  beforeEach(() => {
    inMemoryAnswersRepository = new InMemoryAnswersRepository();
    sut = new EditAnswerUseCase(inMemoryAnswersRepository);
  });

  it("should be able to edit an answer", async () => {
    const newAnswer = makeAnswer(
      { authorId: new UniqueEntityId("author-1") },
      new UniqueEntityId("answer-1"),
    );
    await inMemoryAnswersRepository.create(newAnswer);

    const result = await sut.execute({
      answerId: "answer-1",
      authorId: "author-1",
      content: "Conteúdo editado",
    });

    expect(result.isRight()).toBe(true);

    expect(inMemoryAnswersRepository.items[0]).toMatchObject({
      content: "Conteúdo editado",
    });
  });

  it("should not be able to edit an answer from another author", async () => {
    const newAnswer = makeAnswer(
      { authorId: new UniqueEntityId("author-1") },
      new UniqueEntityId("answer-1"),
    );
    await inMemoryAnswersRepository.create(newAnswer);

    const result = await sut.execute({
      answerId: "answer-1",
      authorId: "author-2",
      content: "x",
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(NotAllowedError);
  });

  it("should not be able to edit a non-existent answer", async () => {
    const result = await sut.execute({
      answerId: "nope",
      authorId: "author-1",
      content: "x",
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
