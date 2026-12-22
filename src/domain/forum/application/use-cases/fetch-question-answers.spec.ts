import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryAnswersRepository } from "@/test/repositories/in-memory-answers-repository.js";
import { makeAnswer } from "@/test/factories/make-answer.js";
import { UniqueEntityId } from "@/core/entities/unique-entity-id.js";
import { FetchQuestionAnswersUseCase } from "./fetch-question-answers.js";

let inMemoryAnswersRepository: InMemoryAnswersRepository;
let sut: FetchQuestionAnswersUseCase; // System under test

describe("Fetch question answers", () => {
  beforeEach(() => {
    inMemoryAnswersRepository = new InMemoryAnswersRepository();
    sut = new FetchQuestionAnswersUseCase(inMemoryAnswersRepository);
  });

  it("should be able to fetch answers of a question only", async () => {
    await inMemoryAnswersRepository.create(
      makeAnswer({ questionId: new UniqueEntityId("question-1") }),
    );
    await inMemoryAnswersRepository.create(
      makeAnswer({ questionId: new UniqueEntityId("question-1") }),
    );
    await inMemoryAnswersRepository.create(
      makeAnswer({ questionId: new UniqueEntityId("question-2") }),
    );

    const result = await sut.execute({ questionId: "question-1", page: 1 });

    expect(result.isRight()).toBe(true);

    expect(result.value?.answers).toHaveLength(2);
  });

  it("should be able to fetch paginated question answers", async () => {
    for (let i = 1; i <= 22; i++) {
      await inMemoryAnswersRepository.create(
        makeAnswer({ questionId: new UniqueEntityId("question-1") }),
      );
    }

    const result = await sut.execute({ questionId: "question-1", page: 2 });

    expect(result.isRight()).toBe(true);

    expect(result.value?.answers).toHaveLength(2);
  });
});
