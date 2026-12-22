import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryQuestionCommentsRepository } from "@/test/repositories/in-memory-question-comments-repository.js";
import { makeQuestionComment } from "@/test/factories/make-question-comment.js";
import { UniqueEntityId } from "@/core/entities/unique-entity-id.js";
import { FetchQuestionCommentsUseCase } from "./fetch-question-comments.js";

let inMemoryQuestionCommentsRepository: InMemoryQuestionCommentsRepository;
let sut: FetchQuestionCommentsUseCase; // System under test

describe("Fetch question comments", () => {
  beforeEach(() => {
    inMemoryQuestionCommentsRepository =
      new InMemoryQuestionCommentsRepository();
    sut = new FetchQuestionCommentsUseCase(inMemoryQuestionCommentsRepository);
  });

  it("should be able to fetch comments of a question only", async () => {
    await inMemoryQuestionCommentsRepository.create(
      makeQuestionComment({ questionId: new UniqueEntityId("question-1") }),
    );
    await inMemoryQuestionCommentsRepository.create(
      makeQuestionComment({ questionId: new UniqueEntityId("question-1") }),
    );
    await inMemoryQuestionCommentsRepository.create(
      makeQuestionComment({ questionId: new UniqueEntityId("question-2") }),
    );

    const result = await sut.execute({ questionId: "question-1", page: 1 });

    expect(result.isRight()).toBe(true);

    expect(result.value?.questionComments).toHaveLength(2);
  });

  it("should be able to fetch paginated question comments", async () => {
    for (let i = 1; i <= 22; i++) {
      await inMemoryQuestionCommentsRepository.create(
        makeQuestionComment({ questionId: new UniqueEntityId("question-1") }),
      );
    }

    const result = await sut.execute({ questionId: "question-1", page: 2 });

    expect(result.isRight()).toBe(true);

    expect(result.value?.questionComments).toHaveLength(2);
  });
});
