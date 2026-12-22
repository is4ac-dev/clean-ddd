import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryAnswerCommentsRepository } from "@/test/repositories/in-memory-answer-comments-repository.js";
import { makeAnswerComment } from "@/test/factories/make-answer-comment.js";
import { UniqueEntityId } from "@/core/entities/unique-entity-id.js";
import { FetchAnswerCommentsUseCase } from "./fetch-answer-comments.js";

let inMemoryAnswerCommentsRepository: InMemoryAnswerCommentsRepository;
let sut: FetchAnswerCommentsUseCase; // System under test

describe("Fetch answer comments", () => {
  beforeEach(() => {
    inMemoryAnswerCommentsRepository = new InMemoryAnswerCommentsRepository();
    sut = new FetchAnswerCommentsUseCase(inMemoryAnswerCommentsRepository);
  });

  it("should be able to fetch comments of an answer only", async () => {
    await inMemoryAnswerCommentsRepository.create(
      makeAnswerComment({ answerId: new UniqueEntityId("answer-1") }),
    );
    await inMemoryAnswerCommentsRepository.create(
      makeAnswerComment({ answerId: new UniqueEntityId("answer-1") }),
    );
    await inMemoryAnswerCommentsRepository.create(
      makeAnswerComment({ answerId: new UniqueEntityId("answer-2") }),
    );

    const result = await sut.execute({ answerId: "answer-1", page: 1 });

    expect(result.isRight()).toBe(true);

    expect(result.value?.answerComments).toHaveLength(2);
  });

  it("should be able to fetch paginated answer comments", async () => {
    for (let i = 1; i <= 22; i++) {
      await inMemoryAnswerCommentsRepository.create(
        makeAnswerComment({ answerId: new UniqueEntityId("answer-1") }),
      );
    }

    const result = await sut.execute({ answerId: "answer-1", page: 2 });

    expect(result.isRight()).toBe(true);

    expect(result.value?.answerComments).toHaveLength(2);
  });
});
