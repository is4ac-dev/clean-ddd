import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryQuestionsRepository } from "@/test/repositories/in-memory-questions-repository.js";
import { makeQuestion } from "@/test/factories/make-question.js";
import { FetchRecentQuestionsUseCase } from "./fetch-recent-questions.js";

let inMemoryQuestionsRepository: InMemoryQuestionsRepository;
let sut: FetchRecentQuestionsUseCase; // System under test

describe("Fetch recent questions", () => {
  beforeEach(() => {
    inMemoryQuestionsRepository = new InMemoryQuestionsRepository();
    sut = new FetchRecentQuestionsUseCase(inMemoryQuestionsRepository);
  });

  it("should be able to fetch recent questions ordered by creation date", async () => {
    await inMemoryQuestionsRepository.create(
      makeQuestion({ createdAt: new Date(2026, 0, 20) }),
    );
    await inMemoryQuestionsRepository.create(
      makeQuestion({ createdAt: new Date(2026, 0, 18) }),
    );
    await inMemoryQuestionsRepository.create(
      makeQuestion({ createdAt: new Date(2026, 0, 23) }),
    );

    const result = await sut.execute({ page: 1 });

    expect(result.isRight()).toBe(true);

    expect(result.value?.questions.map((q) => q.createdAt)).toEqual([
      new Date(2026, 0, 23),
      new Date(2026, 0, 20),
      new Date(2026, 0, 18),
    ]);
  });

  it("should be able to fetch paginated recent questions", async () => {
    for (let i = 1; i <= 22; i++) {
      await inMemoryQuestionsRepository.create(makeQuestion());
    }

    const result = await sut.execute({ page: 2 });

    expect(result.isRight()).toBe(true);

    expect(result.value?.questions).toHaveLength(2);
  });
});
