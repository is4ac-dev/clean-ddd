import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryQuestionsRepository } from "@/test/repositories/in-memory-questions-repository.js";
import { makeQuestion } from "@/test/factories/make-question.js";
import { UniqueEntityId } from "@/core/entities/unique-entity-id.js";
import { EditQuestionUseCase } from "./edit-question.js";
import { NotAllowedError } from "./errors/not-allowed-error.js";
import { ResourceNotFoundError } from "./errors/resource-not-found-error.js";

let inMemoryQuestionsRepository: InMemoryQuestionsRepository;
let sut: EditQuestionUseCase; // System under test

describe("Edit a question", () => {
  beforeEach(() => {
    inMemoryQuestionsRepository = new InMemoryQuestionsRepository();
    sut = new EditQuestionUseCase(inMemoryQuestionsRepository);
  });

  it("should be able to edit a question", async () => {
    const newQuestion = makeQuestion(
      { authorId: new UniqueEntityId("author-1") },
      new UniqueEntityId("question-1"),
    );
    await inMemoryQuestionsRepository.create(newQuestion);

    const result = await sut.execute({
      questionId: "question-1",
      authorId: "author-1",
      title: "Pergunta editada",
      content: "Conteúdo editado",
    });

    expect(result.isRight()).toBe(true);

    expect(inMemoryQuestionsRepository.items[0]).toMatchObject({
      title: "Pergunta editada",
      content: "Conteúdo editado",
    });
    expect(inMemoryQuestionsRepository.items[0]?.slug.value).toEqual(
      "pergunta-editada",
    );
  });

  it("should not be able to edit a question from another author", async () => {
    const newQuestion = makeQuestion(
      { authorId: new UniqueEntityId("author-1") },
      new UniqueEntityId("question-1"),
    );
    await inMemoryQuestionsRepository.create(newQuestion);

    const result = await sut.execute({
      questionId: "question-1",
      authorId: "author-2",
      title: "x",
      content: "y",
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(NotAllowedError);
  });

  it("should not be able to edit a non-existent question", async () => {
    const result = await sut.execute({
      questionId: "nope",
      authorId: "author-1",
      title: "x",
      content: "y",
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
