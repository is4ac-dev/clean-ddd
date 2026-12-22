import type { Question } from "@/domain/forum/enterprise/entities/question.js";
import type { QuestionsRepository } from "@/domain/repositories/questions-repository.js";
import type { PaginationParams } from "@/core/repositories/pagination-params.js";

export class InMemoryQuestionsRepository implements QuestionsRepository {
  public items: Question[] = [];

  async create(question: Question) {
    this.items.push(question);
  }

  async findById(id: string) {
    const question = this.items.find((item) => item.id.toString() === id);

    return question ?? null;
  }

  async findBySlug(slug: string) {
    const question = this.items.find((item) => item.slug.value === slug);

    return question ?? null;
  }

  async findManyRecent({ page }: PaginationParams) {
    return [...this.items]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice((page - 1) * 20, page * 20);
  }

  async save(question: Question) {
    const itemIndex = this.items.findIndex(
      (item) => item.id.toString() === question.id.toString(),
    );

    if (itemIndex >= 0) {
      this.items[itemIndex] = question;
    }
  }

  async delete(question: Question) {
    const itemIndex = this.items.findIndex(
      (item) => item.id.toString() === question.id.toString(),
    );

    if (itemIndex >= 0) {
      this.items.splice(itemIndex, 1);
    }
  }
}
