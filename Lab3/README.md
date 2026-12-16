
# Object-Oriented Programming — Lab 3
## Inheritance in Practice

**Course:** Object-Oriented Programming  
**Semester:** Fall 2026  
**Institution:** DAUST

---

## Project Description

This lab explores inheritance and composition in TypeScript.

The main objectives are:
- Understand code duplication.
- Use inheritance with `extends`.
- Use `super()` in constructors.
- Understand `private` and `protected`.
- Override methods.
- Understand polymorphism.
- Identify problems with inheritance.
- Use composition to solve inheritance problems.

## Project Structure

```text
oop-lab3/
├── students.ts
├── course.ts
├── registration.ts
└── README.md
```

## How to Run

Run each TypeScript file using Node.js:

```bash
node students.ts
node course.ts
node registration.ts
```

---

# Part 1 — Feel the Duplication

### Question 1

**How many places did you edit? How many would it be if DAUST also had exchange students and doctoral students, each in their own copied class?**

I edited two places: Student and GraduateStudent.

If DAUST had exchange students and doctoral students, I would have to edit four places in total. This creates duplication.

---

# Part 2 — Refactor With extends

### Question 2

**What is the error when `this.advisor = advisor` is placed before `super(name, id)`?**

The error is:

`super must be called before accessing 'this' in the constructor of a derived class.`

### Question 3

**Why must the base part of the object exist before this is used?**

Because the parent constructor must initialize the base object before the child class can use `this`.

### Question 4

**A GraduateStudent object contains a name. Why can it not use it?**

Because `name` is private in Student. Private members can only be accessed inside the class where they are declared.

---

# Part 3 — Override Only What Differs

### Question 5

**What is the error when the method is renamed to describ but keeps override?**

The compiler reports that the method does not override any method in the base class. It suggests using `describe`.

### Question 6

**What does the override keyword protect you from?**

It protects us from mistakes when overriding a method, such as spelling the method name incorrectly.

### Question 7

**Which version of getCreditLimit() is called, and why?**

The GraduateStudent version is called because Fatou is a GraduateStudent object. JavaScript uses the overridden method.

### Question 8

**How many places now contain the whole-number rule? Compare with Question 1.**

Only one place contains the whole-number rule: Student. It is shared by GraduateStudent through inheritance.

---

# Part 4 — When Inheritance Goes Wrong

### Question 9

**Which rules did the four lines break, and why did the compiler not object?**

They broke the capacity rule and the no-duplicates rule. The compiler did not object because add() and clear() are public methods inherited from StudentList.

### Question 10

**What is the error for oop.add("Awa") after composition?**

`Property 'add' does not exist on type 'Course'.`

### Question 11

**Why does composition protect the course even at runtime?**

Because Course contains a private StudentList instead of inheriting its public methods. Therefore, users cannot directly call add() or clear() on Course.

---

# Part 5 — Keeping the Parent's Promises

### Question 12

**Which class is at fault: the function or AlwaysOpenCourse? State the rule that was broken.**

AlwaysOpenCourse is at fault. A child class must respect the behavior promised by its parent class. Closing registration should prevent new enrollments.

### Question 13

**Why does LabCourse.enroll() call super.enroll() instead of adding the student to the list itself? Give two reasons.**

1. It reuses the enrollment rules of Course.
2. It avoids duplicating code and keeps the capacity and duplicate checks.

### Question 14

**Why is LabCourse refusing some students not a broken promise, while AlwaysOpenCourse is?**

Course already allows enrollment to fail. LabCourse adds an extra condition for safety training while keeping the original rules. AlwaysOpenCourse breaks the promise that closing registration prevents enrollment.

---

# Part 6 — Decide

| Design | Is-a? | Substitutable? | Stable? | Verdict |
|---|---|---|---|---|
| GraduateStudent extends Student | Yes | Yes | Yes | Good inheritance |
| Course extends StudentList | No | No | No | Use composition |
| AlwaysOpenCourse extends Course | Yes | No | No | Broken promise |
| LabCourse extends Course | Yes | Yes | Yes | Good inheritance |

### Question 15

**Mamadou is a student who becomes a teaching assistant for one year. Would TeachingAssistant extends Student pass all three tests? Which one fails, and what would you use instead?**

No. The Is-a test fails because being a teaching assistant is a temporary role, not a permanent type of student. I would use composition by giving the Student a TeachingAssistant role.

---

## Summary

In this lab, I learned that inheritance helps avoid code duplication, but it must be used carefully.

I learned how to use `extends`, `super()`, `private`, `protected`, and `override`.

I also learned that composition is sometimes better than inheritance because it gives more control over which methods are available.

Finally, I learned that a child class must respect the promises of its parent class.
