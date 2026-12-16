# Class Diagram

The diagram is cut in **4 small parts**, one per layer. Each part is a tree, so the lines never cross, and each one is easy to explain on its own. Together they show every class of the project. The UI files are left out, and the simple getters are not drawn.

The 4 parts: **1** the board and its tasks, **2** undo and redo, **3** the services, **4** the actors (roles) and the storage.

---

## 1. The board and its tasks

```mermaid
classDiagram
    direction TB

    class Board {
        -id: string
        -name: string
        -columns: Column[]
        -taskCounter: number
        +addTask(task: Task) string | undefined
        +removeTask(task: Task) boolean
        +moveTask(task: Task, targetColumnId: string) string | undefined
        +restoreTask(task: Task, columnId: string, index: number) string | undefined
        +countByKind() Map~string, number~
    }
    class Column {
        -id: string
        -name: string
        -wipLimit: number | undefined
        -assigneeRequired: boolean
        -tasks: Task[]
        +addTaskAt(task: Task, index: number) string | undefined
        +removeTask(task: Task) boolean
        +changeWipLimit(newLimit: number | undefined) string | undefined
    }
    class Task {
        <<abstract>>
        -id: string
        -title: string
        -assignee: TeamMember | undefined
        +assignTo(member: TeamMember) string | undefined
        +unassign() void
        +describe() string
        +getKindName()* string
        +getWorkflow()* Workflow
    }
    class FeatureTask {
        +getKindName() string
        +getWorkflow() Workflow
    }
    class BugTask {
        +getKindName() string
        +getWorkflow() Workflow
    }
    class ChoreTask {
        +getKindName() string
        +getWorkflow() Workflow
    }
    class TeamMember {
        -id: string
        -name: string
    }
    class Workflow {
        -transitions: Map~string, Set~string~~
        +allows(from: string, to: string) boolean
    }
    class TaskFactory {
        -makers: Map~string, TaskMaker~
        +getKinds() string[]
        +create(kind: string, id: string, title: string) Task | undefined
    }

    Board "1" *-- "1..*" Column : columns
    Column "1" o-- "0..*" Task : tasks
    Task <|-- FeatureTask
    Task <|-- BugTask
    Task <|-- ChoreTask
    Task "0..*" --> "0..1" TeamMember : assignee
    Task ..> Workflow : getWorkflow
    TaskFactory ..> Task : creates
```

**How to explain it:** "A board is made of columns, and a column holds tasks. A task is abstract: it is always a feature, a bug or a chore, and each kind gives its own workflow. A task may have one assignee. The factory builds the right kind of task from its name."

---

## 2. Undo and redo

```mermaid
classDiagram
    direction TB

    class History {
        -undoStack: Command[]
        -redoStack: Command[]
        +run(command: Command) string | undefined
        +undo() string | undefined
        +redo() string | undefined
        +canUndo() boolean
        +canRedo() boolean
    }
    class Command {
        <<interface>>
        +execute() string | undefined
        +undo() string | undefined
        +describe() string
    }
    class AddTaskCommand {
        -board: Board
        -task: Task
    }
    class DeleteTaskCommand {
        -board: Board
        -task: Task
        -columnId: string
        -index: number
    }
    class AssignTaskCommand {
        -task: Task
        -member: TeamMember
        -previous: TeamMember | undefined
    }
    class MoveTaskCommand {
        -board: Board
        -task: Task
        -targetColumnId: string
        -sourceColumnId: string
        -sourceIndex: number
    }
    class ChangeWipLimitCommand {
        -column: Column
        -newLimit: number | undefined
        -previousLimit: number | undefined
    }

    History "1" o-- "0..*" Command : undoStack, redoStack
    Command <|.. AddTaskCommand
    Command <|.. DeleteTaskCommand
    Command <|.. AssignTaskCommand
    Command <|.. MoveTaskCommand
    Command <|.. ChangeWipLimitCommand
```

**How to explain it:** "Every action is a command that knows how to do itself and how to undo itself. The history keeps two stacks of commands, one to undo and one to redo, and it calls them without knowing which kind each one is." Each command keeps the objects it works on (`board`, `task`, `member`, `column`): they are the private fields written in the boxes. The arrows to `Board`, `Task`, `TeamMember` and `Column` are left out here because they are drawn in part 1, and they would cross everything.

---

## 3. The services

```mermaid
classDiagram
    direction TB

    class TaskService {
        <<service>>
        -boards: Repository~Board~
        -members: Repository~TeamMember~
        -history: History
        -factory: TaskFactory
        -session: Session
        +createTask(kind: string, title: string) ActionResult
        +deleteTask(taskId: string) ActionResult
        +assignTask(taskId: string, memberId: string) ActionResult
    }
    class FlowService {
        <<service>>
        -boards: Repository~Board~
        -history: History
        -session: Session
        +moveTask(taskId: string, columnId: string) ActionResult
        +changeWipLimit(columnId: string, limit: number | undefined) ActionResult
    }
    class OverviewService {
        <<service>>
        -boards: Repository~Board~
        -history: History
        +viewBoard() Board | undefined
        +undo() ActionResult
        +redo() ActionResult
    }
    class Repository~T~ {
        <<interface>>
    }
    class History
    class Session
    class TaskFactory

    OverviewService "1" --> "1" Repository : boards
    OverviewService "1" --> "1" History : history
    FlowService "1" --> "1" Repository : boards
    FlowService "1" --> "1" History : history
    FlowService "1" --> "1" Session : session
    TaskService "1" --> "2" Repository : boards, members
    TaskService "1" --> "1" History : history
    TaskService "1" --> "1" Session : session
    TaskService "1" --> "1" TaskFactory : factory
```

**How to explain it:** "There is one service per area of the app. A service never keeps data itself: it asks the repository for the board, asks the session who is acting, and runs each action through the history." `Repository`, `History`, `Session` and `TaskFactory` are drawn as empty boxes here because they are detailed in parts 1, 2 and 4.

---

## 4. The actors (roles) and the storage

```mermaid
classDiagram
    direction TB

    class Session {
        -roles: Map~string, Role~
        -current: Role
        +getRole() Role
        +getRoles() Role[]
        +switchTo(roleName: string) boolean
    }
    class Role {
        <<abstract>>
        -name: string
        +getName() string
        +canManageBoard()* boolean
    }
    class ProjectManagerRole {
        +canManageBoard() boolean
    }
    class TeamMemberRole {
        -member: TeamMember | undefined
        +canManageBoard() boolean
    }
    class Repository~T~ {
        <<interface>>
        +save(entity: T) void
        +findById(id: string) T | undefined
        +findAll() T[]
    }
    class InMemoryRepository~T~ {
        -entities: Map~string, T~
    }
    class LocalStorageRepository~T~ {
        -key: string
        -serializer: Serializer~T~
        -entities: Map~string, T~
    }
    class Serializer~T~ {
        <<interface>>
        +toData(entity: T) unknown
        +fromData(data: unknown) T
    }
    class BoardSerializer {
        -members: Repository~TeamMember~
        -factory: TaskFactory
    }

    Session "1" o-- "2..*" Role : roles
    Role <|-- ProjectManagerRole
    Role <|-- TeamMemberRole

    Repository <|.. InMemoryRepository
    Repository <|.. LocalStorageRepository
    LocalStorageRepository "1" --> "1" Serializer : serializer
    Serializer <|.. BoardSerializer
```

**How to explain it:** "The session holds the two roles and knows which one is current (the `current` field). The role answers `canManageBoard()` for itself: the manager says yes, the team member says no. That is rule R8, with no `if`. For the storage, the services only know the `Repository` interface. We can keep the data in memory or in the browser's `localStorage`, and the serializer is the part that turns a board into JSON and back." `Session → Role : current` is no longer drawn as a second line (it was a double line between the same two boxes, which made a loop). It is the `-current: Role` field of the box.

---

## Relationship Summary

| Relationship | UML Type | Why |
|---|---|---|
| `FeatureTask`, `BugTask`, `ChoreTask` → `Task` | Generalization | Each kind **is a** `Task` and shares `id`, `title`, `assignee`; only its name and its `Workflow` differ |
| `ProjectManagerRole`, `TeamMemberRole` → `Role` | Generalization | Both **are** roles; only `canManageBoard()` differs (rule R8) |
| The 5 commands → `Command` | Realization | They share no fields, only `execute()`, `undo()` and `describe()` |
| `InMemoryRepository`, `LocalStorageRepository` → `Repository<T>` | Realization | Services depend on the interface, so they do not know where the data is kept |
| `BoardSerializer` → `Serializer<T>` | Realization | Converts a `Board` to and from JSON for `localStorage` |
| `Board` ◆— `Column` (`1` to `1..*`) | Composition | Columns exist only inside their board |
| `Column` ◇— `Task` (`1` to `0..*`) | Aggregation | Tasks move between columns, so a column does not own a task's life |
| `History` ◇— `Command` (`1` to `0..*`) | Aggregation | The history holds commands in `undoStack` and `redoStack` |
| `Session` ◇— `Role` (`1` to `2..*`) | Aggregation | The session holds the available roles and knows the `current` one |
| `Task` → `TeamMember` (`0..*` to `0..1`) | Association | A task has no assignee or exactly one |
| `Services` → `Repository`, `History`, `Session`, `TaskFactory` | Association | Each service keeps the objects it needs (see part 3 for the multiplicities) |
| `LocalStorageRepository` → `Serializer` | Association | The repository keeps one serializer to write and read its objects |
| `TaskFactory` ⇢ `Task`, `Task` ⇢ `Workflow` | Dependency | The factory creates tasks; `Task.getWorkflow()` returns a `Workflow` |
