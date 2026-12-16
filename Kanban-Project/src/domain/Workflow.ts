// The moves a kind of task is allowed to make between columns.
export class Workflow {
  private transitions: Map<string, Set<string>>;

  constructor(allowedMoves: [string, string][]) {
    this.transitions = new Map();
    for (const [from, to] of allowedMoves) {
      const targets = this.transitions.get(from) ?? new Set<string>();
      targets.add(to);
      this.transitions.set(from, targets);
    }
  }

  // Rule R3 asks this question: may a task go from this column to that one?
  allows(from: string, to: string): boolean {
    const targets = this.transitions.get(from);
    return targets !== undefined && targets.has(to);
  }
}
