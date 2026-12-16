import { Role } from "./Role";

export class ProjectManagerRole extends Role {
  constructor(name = "Project Manager") {
    super(name);
  }

  canManageBoard(): boolean {
    return true;
  }
}
