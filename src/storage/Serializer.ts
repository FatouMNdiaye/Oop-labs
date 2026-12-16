// Turns an object into plain data that can be written as JSON, and back.
export interface Serializer<T> {
  toData(entity: T): unknown;
  fromData(data: unknown): T;
}
