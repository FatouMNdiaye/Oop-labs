# Object-Oriented Programming — DAUST Fall 2026

# Lab 5 — UML, Part 1: Class Diagrams

## Step 1

```mermaid
classDiagram
    class Restaurant {
        -name: string
        -address: string
        +getName() string
    }
```

## Step 2

The Customer class was created in `order.ts` with private `name` and `phone` fields, a constructor and a public `getName()` method.

## Step 3

```mermaid
classDiagram
    direction TB
    class MenuItem {
        <<abstract>>
        -name: string
        -price: number
        +getPrice() number
        +describe() string
        #category()* string
    }
    class Dish {
        -spicy: boolean
        #category() string
    }
    class Drink {
        -volumeCl: number
        #category() string
    }
    MenuItem <|-- Dish
    MenuItem <|-- Drink
```

## Step 4

**Prediction 1.**

| Line | Will it be underlined in red? Which symbol tells you? | The error message |
|---|---|---|
| (a) | Yes, because MenuItem is abstract. | Cannot create an instance of an abstract class. |
| (b) | Yes, because `#` means protected. | Property 'category' is protected and only accessible within class 'MenuItem' and its subclasses. |
| (c) | Yes, because `-` means private. | Property 'name' is private and only accessible within class 'Customer'. |

## Step 5

```mermaid
classDiagram
    direction LR
    Customer "1" -- "0..*" Order : places
    OrderLine "0..*" --> "1" MenuItem : refers to
```

**Question 1.**

- (a) YES. `0..*`, at the Order end: a customer can have zero orders.
- (b) NO. `1`, at the Customer end: one order belongs to one customer.
- (c) YES. `0..*`, at the OrderLine end: a MenuItem can appear in many order lines.
- (d) NO. `1`, at the MenuItem end: one order line refers to one menu item.

## Step 6

```mermaid
classDiagram
    direction LR
    class OrderLine {
        -quantity: number
        +subtotal() number
    }
    OrderLine "0..*" --> "1" MenuItem : refers to
```

**Question 2.**

Without OrderLine, we would not be able to store the quantity of each menu item in an order. For example, if Awa orders 2 Thieboudienne, we would know the item but not its quantity. OrderLine stores the quantity and calculates the subtotal.

## Step 7

```mermaid
classDiagram
    direction LR
    class Order {
        +addLine(item: MenuItem, quantity: number) boolean
        +lineCount() number
        +total() number
        +summary() string
    }
    Customer "1" -- "0..*" Order : places
    Order "1" *-- "1..*" OrderLine : contains
```

**Question 3.**

Order owns OrderLine, so an OrderLine cannot exist without its Order. However, MenuItem exists independently of OrderLine.

## Step 8

```mermaid
classDiagram
    direction TB
    class Customer {
        -name: string
        -phone: string
        +getName() string
    }
    class Order {
        +addLine(item: MenuItem, quantity: number) boolean
        +lineCount() number
        +total() number
        +summary() string
    }
    class OrderLine {
        -quantity: number
        +subtotal() number
    }
    class MenuItem {
        <<abstract>>
        -name: string
        -price: number
        +getPrice() number
        +describe() string
        #category()* string
    }
    class Dish {
        -spicy: boolean
        #category() string
    }
    class Drink {
        -volumeCl: number
        #category() string
    }
    Customer "1" -- "0..*" Order : places
    Order "1" *-- "1..*" OrderLine : contains
    OrderLine "0..*" --> "1" MenuItem : refers to
    MenuItem <|-- Dish
    MenuItem <|-- Drink
```

**Question 4.**

(a) No, my code is not wrong. The diagram says that each customer can have zero or many orders. The code does not need an `orders` field because each Order stores its Customer.

(b) Neither is wrong, but they disagree about whether an empty order is allowed. Since the constructor starts with an empty array, I would change the diagram from `1..*` to `0..*`.

## Part B diagram

```mermaid
classDiagram
    direction TB
    class Trackable {
        <<interface>>
        +location() string
    }
    class Courier {
        -name: string
        -position: string
        +getName() string
        +moveTo(place: string) void
        +location() string
    }
    class DeliveryBike {
        -plate: string
        -gpsFix: string
        +location() string
    }
    class DeliveryZone {
        -name: string
        -couriers: Courier[]
        +getName() string
        +addCourier(courier: Courier) void
        +removeCourier(courier: Courier) boolean
        +firstAvailable() Courier | undefined
    }
    class Dispatcher {
        +assign(orderRef: string, zone: DeliveryZone) string | undefined
    }
    Trackable <|.. Courier
    Trackable <|.. DeliveryBike
    DeliveryZone "0..*" o-- "0..*" Courier : aggregates
    Dispatcher ..> DeliveryZone : uses
    Dispatcher ..> Courier : uses
```

## Step 10

**Prediction 2.**

```text
Moussa
undefined Moussa Médina
```

**Question 5.**

These lines show that Moussa can exist independently of a DeliveryZone because he can be removed from one zone and added to another without being destroyed.

```typescript
plateau.removeCourier(moussa);
medina.addCourier(moussa);
```

Composition is wrong because a Courier can exist independently of their zone. Aggregation is the correct relationship.

## Step 11

**Question 6.**

To justify a solid line to DeliveryZone, Dispatcher would need to keep a DeliveryZone as an attribute instead of only receiving it as a parameter.

## Step 12

**Question 7.**

| Relationship | Line number in `dispatch.ts` | That line of code |
|---|---:|---|
| `Courier` realizes `Trackable` | 5 | `class Courier implements Trackable {` |
| `DeliveryBike` realizes `Trackable` | 27 | `class DeliveryBike implements Trackable {` |
| `DeliveryZone` aggregates `Courier` | 45 | `private couriers: Courier[] = []` |
| `Dispatcher` uses `Courier` | 73 | `const courier = zone.firstAvailable();` |
| `Dispatcher` uses `DeliveryZone` | 72 | `assign(orderRef: string, zone: DeliveryZone)` |

## Step 13

**Prediction 3.**

```text
6500 5000
26500 25000
```

**Checkpoint 13**

Fatou's total changed although nobody touched her order because she shared the same OrderLine object as Awa. When Awa changes its quantity, Fatou's total also changes.

## Step 14

**Question 8.**

The composition relationship is broken because the same OrderLine can belong to multiple Orders. `getLines()` gives access to the existing lines, and `addExistingLine()` allows another Order to take an existing line instead of creating its own.

## Step 15

**Checkpoint 15.**

```text
6500 6500
true false
26500 6500
```

## Step 16

**Question 9.**

The is-a test fails first because a Courier is not a Customer. They have different responsibilities. The substitution test also fails because a Courier cannot replace a Customer. The stability test fails because changing Customer could affect Courier in an unexpected way.

I would keep Customer and Courier as independent classes because they have different responsibilities.

## Part D

## Step 17

```mermaid
classDiagram
    class PromoCalculator
    class Order
    class Menu
    class MenuSection
    class MenuItem
    class Restaurant
    class Courier

    PromoCalculator ..> Order : uses
    Menu "1" *-- "1..*" MenuSection : contains
    MenuSection "0..*" o-- "0..*" MenuItem : shares
    Restaurant "0..*" -- "0..*" Courier : works with
```

| # | Relationship | Reason |
|---|---|---|
| 1 | Dependency | PromoCalculator uses Order but does not keep it. |
| 2 | Composition | Menu creates and owns its MenuSections. |
| 3 | Aggregation | MenuItems can be shared by several MenuSections. |
| 4 | Association | Restaurant and Courier can work together independently. |

## Part E — working diagram

### Step 18 — The Boxes

```mermaid
classDiagram
    class Vehicle {
        -plate: string
        -capacity: number
    }
    class Minibus
    class Taxi {
        -farePerKilometre: number
    }
    class Route {
        -name: string
    }
    class Stop {
        -name: string
    }
    class Driver {
        -name: string
        -licenceNumber: string
    }
    class Trip {
        -date: Date
    }
    class Ticket {
        -number: string
        -price: number
    }
    class FareCalculator {
        +calculate(route: Route, stopsTravelled: number) number
    }
```

### Step 19 — Kinds and Promises

```mermaid
classDiagram
    class Vehicle {
        <<abstract>>
        -plate: string
        -capacity: number
        +insuranceExpiry() Date
    }
    class Minibus
    class Taxi {
        -farePerKilometre: number
    }
    class Driver {
        -name: string
        -licenceNumber: string
        +insuranceExpiry() Date
    }
    class Insurable {
        <<interface>>
        +insuranceExpiry() Date
    }
    Vehicle <|-- Minibus
    Vehicle <|-- Taxi
    Insurable <|.. Vehicle
    Insurable <|.. Driver
```

### Step 20 — Links and Multiplicities

```mermaid
classDiagram
    Minibus "0..*" --> "1" Route : serves
    Trip "0..*" --> "1" Driver : records
    Trip "0..*" --> "1" Vehicle : records
    Trip "0..*" --> "1" Route : records
```

### Step 21 — First Draft

```mermaid
classDiagram
    class Vehicle {
        <<abstract>>
        -plate: string
        -capacity: number
        +insuranceExpiry() Date
    }
    class Minibus
    class Taxi {
        -farePerKilometre: number
    }
    class Route {
        -name: string
    }
    class Stop {
        -name: string
    }
    class Driver {
        -name: string
        -licenceNumber: string
        +insuranceExpiry() Date
    }
    class Trip {
        -date: Date
    }
    class Ticket {
        -number: string
        -price: number
    }
    class FareCalculator {
        +calculate(route: Route, stopsTravelled: number) number
    }
    class Insurable {
        <<interface>>
        +insuranceExpiry() Date
    }

    Vehicle <|-- Minibus
    Vehicle <|-- Taxi
    Insurable <|.. Vehicle
    Insurable <|.. Driver

    Minibus "0..*" --> "1" Route : serves
    Trip "0..*" --> "1" Driver : records
    Trip "0..*" --> "1" Vehicle : records
    Trip "0..*" --> "1" Route : records

    Trip "1" *-- "1..*" Ticket : contains
    Route "0..*" o-- "0..*" Stop : ordered stops
    FareCalculator ..> Route : uses
```

## Part E — first draft

The first draft is the diagram from Step 21. It is kept unchanged for comparison with the final diagram.

```mermaid
classDiagram
    class Vehicle {
        <<abstract>>
        -plate: string
        -capacity: number
        +insuranceExpiry() Date
    }
    class Minibus
    class Taxi {
        -farePerKilometre: number
    }
    class Route {
        -name: string
    }
    class Stop {
        -name: string
    }
    class Driver {
        -name: string
        -licenceNumber: string
        +insuranceExpiry() Date
    }
    class Trip {
        -date: Date
    }
    class Ticket {
        -number: string
        -price: number
    }
    class FareCalculator {
        +calculate(route: Route, stopsTravelled: number) number
    }
    class Insurable {
        <<interface>>
        +insuranceExpiry() Date
    }

    Vehicle <|-- Minibus
    Vehicle <|-- Taxi
    Insurable <|.. Vehicle
    Insurable <|.. Driver

    Minibus "0..*" --> "1" Route : serves
    Trip "0..*" --> "1" Driver : records
    Trip "0..*" --> "1" Vehicle : records
    Trip "0..*" --> "1" Route : records

    Trip "1" *-- "1..*" Ticket : contains
    Route "0..*" o-- "0..*" Stop : ordered stops
    FareCalculator ..> Route : uses
```

## Part E — final

```mermaid
classDiagram
    class Vehicle {
        <<abstract>>
        -plate: string
        -capacity: number
        +insuranceExpiry() Date
    }
    class Minibus
    class Taxi {
        -farePerKilometre: number
    }
    class Route {
        -name: string
    }
    class Stop {
        -name: string
    }
    class Driver {
        -name: string
        -licenceNumber: string
        +insuranceExpiry() Date
    }
    class Trip {
        -date: Date
    }
    class Ticket {
        -number: string
        -price: number
    }
    class FareCalculator {
        +calculate(route: Route, stopsTravelled: number) number
    }
    class Insurable {
        <<interface>>
        +insuranceExpiry() Date
    }

    Vehicle <|-- Minibus
    Vehicle <|-- Taxi
    Insurable <|.. Vehicle
    Insurable <|.. Driver

    Minibus "0..*" --> "1" Route : serves
    Trip "0..*" --> "1" Driver : records
    Trip "0..*" --> "1" Vehicle : records
    Trip "0..*" --> "1" Route : records

    Trip "1" *-- "0..*" Ticket : contains
    Route "0..*" o-- "1..*" Stop : ordered stops
    FareCalculator ..> Route : uses
```

**Question 11.**

| Classes | Relationship | Requirement sentence that justifies it |
|---|---|---|
| Vehicle, Minibus | Generalization | Each vehicle is either a minibus or a taxi. |
| Vehicle, Taxi | Generalization | Each vehicle is either a minibus or a taxi. |
| Vehicle, Insurable | Realization | Vehicles must report `insuranceExpiry()`. |
| Driver, Insurable | Realization | Drivers must report `insuranceExpiry()`. |
| Minibus, Route | Association | Each minibus serves one fixed route. |
| Trip, Driver | Association | A trip records the driver. |
| Trip, Vehicle | Association | A trip records the vehicle. |
| Trip, Route | Association | A trip records the route. |
| Trip, Ticket | Composition | A ticket belongs to exactly one trip and means nothing without it. |
| Route, Stop | Aggregation | The same stop is used by several routes. |
| FareCalculator, Route | Dependency | The fare calculator computes a ticket price from a route. |

(a) The hardest relationship to choose was Route and Stop. I chose aggregation because a Stop can exist independently and can be shared by several Routes.

(b) I changed Trip–Ticket from `1..*` to `0..*` because a trip can exist before tickets are sold. I also changed Route–Stop from `0..*` to `1..*` because a route must have at least one stop.