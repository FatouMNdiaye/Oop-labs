import type { Identifiable, Repository } from "./Repository";
import type { Serializer } from "./Serializer";

// Same contract as InMemoryRepository, but the data survives a restart:
// every save writes all the entities in the browser's localStorage.
export class LocalStorageRepository<T extends Identifiable> implements Repository<T> {
  private key: string;
  private serializer: Serializer<T>;
  private entities: Map<string, T>;

  constructor(key: string, serializer: Serializer<T>) {
    this.key = key;
    this.serializer = serializer;
    this.entities = new Map();
    this.load();
  }

  save(entity: T): void {
    this.entities.set(entity.getId(), entity);
    this.persist();
  }

  findById(id: string): T | undefined {
    return this.entities.get(id);
  }

  findAll(): T[] {
    return [...this.entities.values()];
  }

  private load(): void {
    try {
      const text = localStorage.getItem(this.key);
      if (text === null) {
        return;
      }
      const list = JSON.parse(text) as unknown[];
      for (const data of list) {
        const entity = this.serializer.fromData(data);
        this.entities.set(entity.getId(), entity);
      }
    } catch {
      // Damaged or old data: start empty, the app will create its sample data.
      this.entities.clear();
    }
  }

  private persist(): void {
    try {
      const list = [...this.entities.values()].map((entity) => this.serializer.toData(entity));
      localStorage.setItem(this.key, JSON.stringify(list));
    } catch {
      // Storage full or blocked: the app keeps working in memory.
    }
  }
}
