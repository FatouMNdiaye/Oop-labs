# Kanban Board with WIP Limits, Workflows and Undo/Redo

**Kanban Board** lets a team manage its work on a board of columns (To Do, In Progress, Review, Done): create tasks of several kinds, assign them, and move them from column to column. The app enforces the rules of Kanban: a column never holds more tasks than its **WIP limit**, each kind of task follows its own **workflow**, and every action can be **undone and redone**. 
## Members

| Member | Area | Use cases | Sequence diagram | Main code owned | Rules & OOP focus |
|---|---|---|---|---|---|
| *Fatou Mané Ndiaye* | Task Management | Create task, Delete task, Assign task | 3.1 Create task | `TaskService`, `Task`, `FeatureTask`, `BugTask`, `ChoreTask`, `TaskFactory`, `TeamMember`, `AddTaskCommand`, `DeleteTaskCommand`, `AssignTaskCommand`, `taskForm`, `taskCard` | R5, R7, R8 · Inheritance (`Task`), Abstract class, `Map` (`TaskFactory`) |
| *Ndeye Marieme Thiam* | Flow and Limits | Move task, Change WIP limit | 3.2 Move task | `FlowService`, `Session`, `Board`, `Column`, `Workflow`, `Role`, `ProjectManagerRole`, `TeamMemberRole`, `MoveTaskCommand`, `ChangeWipLimitCommand`, `columnHeader`, `roleSwitcher`, `loginScreen` | R1–R4, R8 · Encapsulation, Polymorphism (`Workflow`, `Role`), Composition/Aggregation |
| *Soumayah Traorè* | History and Overview | View board, Undo action, Redo action | 3.3 Undo action | `OverviewService`, `History`, `Command`, `Repository<T>`, `InMemoryRepository`, `LocalStorageRepository`, `Serializer<T>`, `BoardSerializer`, `app.ts`, `boardScreen`, `historyBar`, `messages`, `dom` | R6 · Interfaces (`Command`, `Repository`, `Serializer`), Generics, Polymorphic Undo/Redo |

### Presentation order (Section 9)

1. **The problem** *(Member 1)* — what the Kanban board solves and the 2 actor roles.
2. **Live demo & rule refusal** *(Member 2)* — sign in, create/assign/move tasks, then show a rule refused in red (e.g. WIP limit R1 or workflow R3).
3. **Architecture** *(Member 3)* — layers (`ui/` → `services/` → `domain/` / `storage/`) and the path of one click (`docs/architecture.md`).
4. **Class diagram** *(all 3 members)* — Services → Actors → Storage → Core Domain (`docs/class-diagram.md`).
5. **Each member's part** *(Member 1 → Member 2 → Member 3)* — each presents their own use-case diagram (`docs/use-cases.md`), sequence diagram (`docs/sequence-diagrams.md`), and code side by side.

## Install and run

You need [Node.js](https://nodejs.org) 20 or later.

```bash
npm install
npm run dev        # starts the app, open the address shown (http://localhost:5173)
npm run build      # checks every type with tsc, then builds the app (must show 0 errors)
npx tsx src/demo.ts   # optional: runs a full scenario on the rules, without the screens
```

The app starts with sample data (7 tasks and 3 team members), so it can be used at once. The board is saved in the browser's `localStorage`, so it is still there after a restart. To go back to the sample data, clear the site data in the browser (DevTools, *Application*, *Local storage*, delete `kanban-board`) and reload.

## The two actors

At the top of the screen, the **"Acting as"** switch chooses who is using the app.

| Actor | What they can do |
|---|---|
| **Project Manager** | Everything: create, assign, move, and delete tasks, change WIP limits, undo and redo |
| **Team Member** *(Awa Ndiaye, Moussa Sow, Fatou Diop)* | The daily work: create and move tasks, view the board, undo and redo. Assigning a task, deleting a task, or changing a WIP limit is **refused** (R8) |

## How to use it

- **Create task:** choose a kind (Feature, Bug or Chore), type a title, click *Create task*. It starts in To Do.
- **Assign task:** use the "Assign to…" menu of a task.
- **Move task:** use the "Move to…" menu of a task. Every column is offered; the rules decide.
- **Change WIP limit:** type a number in the column header (empty = no limit) and click *Set limit*.
- **Delete task:** the *Delete* button of a task.
- **Undo / Redo:** the buttons at the top right.

## The rules the app enforces

| # | Rule |
|---|---|
| R1 | A column never holds more tasks than its WIP limit |
| R2 | A WIP limit is a whole number of at least 1 (or none), and never lower than the number of tasks already in the column |
| R3 | A task only moves along the workflow of its kind: a **Feature** must pass through Review; a **Chore** never goes to Review; a **Bug** can jump from In Progress to Done |
| R4 | A task needs an assignee to enter In Progress, Review or Done |
| R5 | A task has a title, and no two tasks have the same title |
| R6 | There must be something to undo or redo; a new action erases what could be redone |
| R7 | A task cannot be assigned to the member who already has it |
| R8 | Only the Project Manager can assign a task, delete a task, or change a WIP limit |

**Quick demo with the sample data** (each step ends with a refusal you can show):

1. Move *Add payment with Wave* (T5) to **In Progress**: refused, the column is full (R1).
2. Move *Design the login page* (T3, a Feature) to **Done**: refused, a Feature must pass through Review (R3).
3. Set the WIP limit of In Progress to 1 while it holds 2 tasks: refused (R2).
4. Move *Fix the cart total* (T4, a Bug) to **Done**: accepted, a Bug may skip the review.
5. Click **Undo**: the Bug comes back to In Progress. Click **Redo**: it goes to Done again.
6. Switch to a **Team Member** (e.g. **Awa Ndiaye**) to see their assigned tasks and daily workflow; assigning, deleting, and WIP limit editing are restricted to the **Project Manager** (R8).

## Project structure

```text
├── README.md
├── docs/
│   ├── use-cases.md          use-case diagrams and descriptions, one section per member
│   ├── class-diagram.md      the class diagram and why each relationship
│   ├── sequence-diagrams.md  one sequence diagram per member
│   ├── architecture.md       the layers and the path of one click
│   └── oop-principles.md     P1 to P7: where in the code and why
└── src/
    ├── domain/     the classes and all the rules (no UI, no storage)
    ├── services/   one class per area: TaskService, FlowService, OverviewService, and Session (the current actor)
    ├── storage/    Repository<T>, InMemoryRepository, LocalStorageRepository, BoardSerializer
    ├── ui/         the screens (they only call the services and show the result)
    ├── app.ts      creates the repositories and the services, and connects them
    ├── main.ts     the entry point loaded by Vite
    └── demo.ts     a scenario without the screens (run with npx tsx)
```

## Screenshots

*(Add three screenshots in `docs/screenshots/` and show them here: the board at start, a task moved with success, and a rule refused with its red message.)*

## Git

One repository, shared with the teacher. Every member commits their own work (their use-case diagram, their sequence diagram and the code behind it).
