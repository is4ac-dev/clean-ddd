import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryQuestionCommentsRepository } from "@/test/repositories/in-memory-question-comments-repository.js";
import { makeQuestionComment } from "@/test/factories/make-question-comment.js";
import { UniqueEntityId } from "@/core/entities/unique-entity-id.js";
import { DeleteQuestionCommentUseCase } from "./delete-question-comment.js";
import { NotAllowedError } from "./errors/not-allowed-error.js";
import { ResourceNotFoundError } from "./errors/resource-not-found-error.js";

let inMemoryQuestionCommentsRepository: InMemoryQuestionCommentsRepository;
let sut: DeleteQuestionCommentUseCase; // System under test

describe("Delete question comment", () => {
  beforeEach(() => {
    inMemoryQuestionCommentsRepository =
      new InMemoryQuestionCommentsRepository();
    sut = new DeleteQuestionCommentUseCase(inMemoryQuestionCommentsRepository);
  });

  it("should be able to delete a question comment", async () => {
    await inMemoryQuestionCommentsRepository.create(
      makeQuestionComment(
        { authorId: new UniqueEntityId("author-1") },
        new UniqueEntityId("comment-1"),
      ),
    );

    const result = await sut.execute({
      questionCommentId: "comment-1",
      authorId: "author-1",
    });

    expect(result.isRight()).toBe(true);

    expect(inMemoryQuestionCommentsRepository.items).toHaveLength(0);
  });

  it("should not be able to delete another user question comment", async () => {
    await inMemoryQuestionCommentsRepository.create(
      makeQuestionComment(
        { authorId: new UniqueEntityId("author-1") },
        new UniqueEntityId("comment-1"),
      ),
    );

    const result = await sut.execute({
      questionCommentId: "comment-1",
      authorId: "author-2",
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(NotAllowedError);
    expect(inMemoryQuestionCommentsRepository.items).toHaveLength(1);
  });

  it("should not be able to delete a non-existent question comment", async () => {
    const result = await sut.execute({
      questionCommentId: "nope",
      authorId: "author-1",
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
