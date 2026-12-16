# Object-Oriented Programming — DAUST Fall 2026

# Lab 6 — UML, Part 2: Sequence Diagrams

## Exercise 1 — Read a Diagram

**(a) Which messages are returns?**

Messages 3, 5 and 7.

**(b) Which operations must each class have?**

- `Course`: `removeStudent(student)` — message 2; `getCredits()` — message 4.
- `UndergraduateStudent`: `removeCredits(6)` — message 6.

**(c) What happens if the student was never enrolled?**

The service still gets the course credits and removes them from the student's credits, even though the student was not enrolled.

An `opt` fragment should contain messages 4, 5 and 6, with the guard `[student was successfully removed]`.

## Exercise 2 — A New Object and a Message That Does Not Wait

```mermaid
sequenceDiagram
    participant S as service: EnrollmentService
    participant P as printer: Printer
    create participant E as enrollment: Enrollment
    S->>E: new Enrollment(student, course)
    S-)P: printConfirmation(enrollment)
```

**(a)** The enrollment box appears lower because the object is created during the interaction.

**(b)** Message 2 is drawn with a solid line and an open arrowhead because the service does not wait for a response.

## Exercise 3 — opt

```mermaid
sequenceDiagram
    participant S as service: EnrollmentService
    participant C as course: Course
    participant L as lab: LabSession
    S->>C: hasLab()
    C-->>S: hasLab?
    opt course has a lab
        S->>L: reserveBench(student)
    end
```

## Exercise 4 — alt

```mermaid
sequenceDiagram
    actor User
    participant S as service: EnrollmentService
    participant C as course: Course
    participant W as waitlist: Waitlist
    User->>S: enroll(student, course)
    S->>C: hasSeatLeft()
    C-->>S: seat available?
    alt seat is available
        S->>C: addStudent(student)
        S-->>User: "enrolled"
    else no seat is available
        S->>W: add(student)
        S-->>User: "waitlisted"
    end
```

## Exercise 5 — loop

```mermaid
sequenceDiagram
    participant T as transcript: Transcript
    participant E as enrollment: Enrollment
    loop for each enrollment
        T->>E: getGrade()
        E-->>T: grade
        T->>E: getCredits()
        E-->>T: credits
    end
```

## Exercise 6 — break

```mermaid
sequenceDiagram
    actor User
    participant S as service: EnrollmentService
    participant C as course: Course
    participant St as student: UndergraduateStudent
    User->>S: enroll(student, course)
    S->>C: getPrerequisite()
    C-->>S: prereq
    S->>St: hasPassed(prereq)
    St-->>S: passed?
    break student has not passed the prerequisite
        S-->>User: "missing prerequisite"
    end
    S->>C: isOpen()
    C-->>S: open?
```

## Exercise 7 — par

```mermaid
sequenceDiagram
    participant G as grades: GradeService
    participant S as student: Student
    participant A as advisor: Advisor
    par notify student
        G-)S: notify(grade)
    and notify advisor
        G-)A: notify(grade)
    end
```

## Exercise 8 — Which Fragment?

| Sentence from the requirements | Fragment |
|---|---|
| "For each course in the student's list, …" | `loop` |
| "If the student asked for a printed timetable, also print it." | `opt` |
| "The student pays the fees either by card or by bank transfer." | `alt` |
| "If registration is closed, refuse and stop." | `break` |
| "Email the student and the advisor at the same time." | `par` |

## Exercise 9 — From Code to Diagram

```mermaid
sequenceDiagram
    actor Registrar
    participant S as service: WaitlistService
    participant C as course: Course
    participant W as waitlist: Waitlist
    Registrar->>S: promote(course, waitlist)
    S->>C: hasSeatLeft()
    C-->>S: seat available?
    alt course has no seat
        S-->>Registrar: undefined
    else course has a seat
        S->>W: next()
        W-->>S: next
        alt waitlist is empty
            S-->>Registrar: undefined
        else a student is available
            S->>C: addStudent(next)
            S-->>Registrar: next
        end
    end
```

## Exercise 10 — From Diagram to Code

```typescript
enrollAll(student: Student, courses: Course[]): number {
    let accepted = 0;

    for (const course of courses) {
        const open = course.isOpen();

        if (open) {
            const credits = course.getCredits();
            const result = student.addCredits(credits);

            if (result) {
                accepted++;
            }
        }
    }

    return accepted;
}
```

## Exercise 11 — Find Three Mistakes

| # | Line of the diagram | What is wrong | Correction |
|---|---|---|---|
| 1 | `C->>S: true` | A return message must use a dashed arrow. | `C-->>S: open?` |
| 2 | `S->>C: seats = seats - 1` | The diagram directly changes an attribute instead of calling an operation. | `S->>C: addStudent(student)` |
| 3 | `S->>E: new Enrollment(student, course)` | The enrollment is created before checking whether the course is open. | Move the creation inside the open-course path. |

**Corrected diagram**

```mermaid
sequenceDiagram
    actor User
    participant S as service: EnrollmentService
    participant C as course: Course
    User->>S: enroll(student, course)
    S->>C: isOpen()
    C-->>S: open?
    alt course is open
        create participant E as enrollment: Enrollment
        S->>E: new Enrollment(student, course)
        S->>C: addStudent(student)
        S-->>User: enrollment
    else course is closed
        S-->>User: undefined
    end
```

