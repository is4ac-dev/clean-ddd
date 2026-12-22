import type { Answer } from "@/domain/forum/enterprise/entities/answer.js";
import type { AnswersRepository } from "@/domain/repositories/answers-repository.js";
import type { PaginationParams } from "@/core/repositories/pagination-params.js";

export class InMemoryAnswersRepository implements AnswersRepository {
  public items: Answer[] = [];

  async create(answer: Answer) {
    this.items.push(answer);
  }

  async findById(id: string) {
    const answer = this.items.find((item) => item.id.toString() === id);

    return answer ?? null;
  }

  async findManyByQuestionId(questionId: string, { page }: PaginationParams) {
    return this.items
      .filter((item) => item.questionId.toString() === questionId)
      .slice((page - 1) * 20, page * 20);
  }

  async save(answer: Answer) {
    const itemIndex = this.items.findIndex(
      (item) => item.id.toString() === answer.id.toString(),
    );

    if (itemIndex >= 0) {
      this.items[itemIndex] = answer;
    }
  }

  async delete(answer: Answer) {
    const itemIndex = this.items.findIndex(
      (item) => item.id.toString() === answer.id.toString(),
    );

    if (itemIndex >= 0) {
      this.items.splice(itemIndex, 1);
    }
  }
}
