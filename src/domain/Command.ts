// One action of the user that can be done, undone and done again.
// execute() and undo() return the reason of the refusal, or undefined when it worked.
export interface Command {
  execute(): string | undefined;
  undo(): string | undefined;
  describe(): string;
}
