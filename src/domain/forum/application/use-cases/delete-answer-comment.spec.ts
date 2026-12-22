import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryAnswerCommentsRepository } from "@/test/repositories/in-memory-answer-comments-repository.js";
import { makeAnswerComment } from "@/test/factories/make-answer-comment.js";
import { UniqueEntityId } from "@/core/entities/unique-entity-id.js";
import { DeleteAnswerCommentUseCase } from "./delete-answer-comment.js";
import { NotAllowedError } from "./errors/not-allowed-error.js";
import { ResourceNotFoundError } from "./errors/resource-not-found-error.js";

let inMemoryAnswerCommentsRepository: InMemoryAnswerCommentsRepository;
let sut: DeleteAnswerCommentUseCase; // System under test

describe("Delete answer comment", () => {
  beforeEach(() => {
    inMemoryAnswerCommentsRepository = new InMemoryAnswerCommentsRepository();
    sut = new DeleteAnswerCommentUseCase(inMemoryAnswerCommentsRepository);
  });

  it("should be able to delete an answer comment", async () => {
    await inMemoryAnswerCommentsRepository.create(
      makeAnswerComment(
        { authorId: new UniqueEntityId("author-1") },
        new UniqueEntityId("comment-1"),
      ),
    );

    const result = await sut.execute({
      answerCommentId: "comment-1",
      authorId: "author-1",
    });

    expect(result.isRight()).toBe(true);

    expect(inMemoryAnswerCommentsRepository.items).toHaveLength(0);
  });

  it("should not be able to delete another user answer comment", async () => {
    await inMemoryAnswerCommentsRepository.create(
      makeAnswerComment(
        { authorId: new UniqueEntityId("author-1") },
        new UniqueEntityId("comment-1"),
      ),
    );

    const result = await sut.execute({
      answerCommentId: "comment-1",
      authorId: "author-2",
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(NotAllowedError);
    expect(inMemoryAnswerCommentsRepository.items).toHaveLength(1);
  });

  it("should not be able to delete a non-existent answer comment", async () => {
    const result = await sut.execute({
      answerCommentId: "nope",
      authorId: "author-1",
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
