import { beforeEach, describe, expect, it } from "vitest";
import { CreateQuestionUseCase } from "./create-question.js";
import { InMemoryQuestionsRepository } from "@/test/repositories/in-memory-questions-repository.js";

let inMemoryQuestionsRepository: InMemoryQuestionsRepository;
let sut: CreateQuestionUseCase; // System under test

describe("Create a question", () => {
  beforeEach(() => {
    inMemoryQuestionsRepository = new InMemoryQuestionsRepository();
    sut = new CreateQuestionUseCase(inMemoryQuestionsRepository);
  });

  it("should be able to create a question", async () => {
    const result = await sut.execute({
      authorId: "1",
      title: "Nova perguta",
      content: "Conteúdo da pergunta",
    });

    expect(result.isRight()).toBe(true);

    expect(result.value?.question.id).toBeTruthy();
    expect(inMemoryQuestionsRepository.items[0]?.id).toEqual(
      result.value?.question.id,
    );
  });
});
