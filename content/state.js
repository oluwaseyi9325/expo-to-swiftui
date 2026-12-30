GUIDE.add({
  id: "state",
  section: "state",
  order: 1,
  title: "useState → @State",
  navTitle: "useState → @State",
  rn: ["useState", "props", "callback props", "useMemo", "key"],
  swift: ["@State", "@Binding", "let properties", "computed properties", ".id()"],
  summary: "How a SwiftUI view keeps its own state with `@State`, receives props as `let` properties, and lets a child change the parent's state with `@Binding`. You also learn why state survives redraws and how to reset it.",
  minutes: 25,
  blocks: [
    { t: "h", text: "State that a view owns" },
    { t: "p", text: "In React Native, `useState` gives you a value and a setter function. When you call the setter, React runs your component function again and draws the new result.\n\nIn SwiftUI, you write `@State` in front of a property. `@State` is a *property wrapper*: a word in front of a property that gives it extra behaviour. Here the extra behaviour is this: SwiftUI keeps the value for you, and when you change it, SwiftUI runs `body` again and updates the screen." },
    {
      t: "compare",
      title: "A counter",
      rnFile: "Counter.tsx",
      swiftFile: "CounterView.swift",
      rn: `import { useState } from "react";
import { Pressable, Text, View } from "react-native";

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <View style={{ alignItems: "center", gap: 16 }}>
      <Text style={{ fontSize: 64, fontWeight: "bold" }}>{count}</Text>
      <Pressable style={styles.button} onPress={() => setCount(count + 1)}>
        <Text style={styles.buttonText}>Add one</Text>
      </Pressable>
    </View>
  );
}
// ...styles`,
      swift: `import SwiftUI

struct CounterView: View {
    @State private var count = 0

    var body: some View {
        VStack(spacing: 16) {
            Text("\\(count)")
                .font(.system(size: 64, weight: .bold, design: .rounded))
            Button("Add one") {
                count += 1
            }
            .buttonStyle(.borderedProminent)
        }
    }
}

#Preview {
    CounterView()
}`,
      check: "ios",
      note: "`\\(count)` puts a value inside a string. It does the same job as `${count}` in a JavaScript template string."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="vstack" style="--gap:16px;padding:12px 0">
  <span class="rounded-font bold" style="font-size:64px;line-height:1" data-out="count">0</span>
  <button class="ios-btn prominent" data-inc="count">Add one</button>
</div>`,
      caption: "Tap **Add one**. Each tap changes `count`, and SwiftUI draws the new number."
    },
    { t: "rn", title: "There is no setter function", text: "You change a `@State` value by assigning to it: `count += 1`. There is no `setCount`. SwiftUI notices the change and runs `body` again, in the same way that React runs your component again after `setCount`.\n\nIf one button action changes several `@State` values, SwiftUI redraws once at the end. React batches updates in the same way.\n\nThere are also no stale values. A button action always reads the current `count`, so you never need the `setCount((c) => c + 1)` form." },
    { t: "p", text: "Why do you need `@State` at all? A view is a `struct`, and inside `body` or a button action its properties cannot change. A plain `var` is not enough. The compiler stops you:" },
    {
      t: "code",
      check: "error",
      expect: "'self' is immutable",
      code: `struct TapCounter: View {
    var count = 0

    var body: some View {
        Button("Tapped \\(count) times") {
            count += 1   // error: 'self' is immutable
        }
    }
}`,
      note: "`@State` moves the value out of the struct into storage that SwiftUI manages. The struct only holds a small handle to that storage. That is why the change is allowed, and how SwiftUI knows when to redraw. Read [Structs, classes & extensions](#swift-structs) if structs are new to you."
    },

    { t: "h", text: "Props become let properties" },
    { t: "p", text: "A React component receives its props as one object. A SwiftUI view receives its inputs as **stored properties** of the struct, usually written with `let`.\n\nYou do not write a constructor. Swift creates one for you, called the *memberwise initializer*. It has one argument for each stored property, in the order you wrote them. A `var` that has a default value becomes an argument you can leave out. That is how you write an optional prop with a default value." },
    {
      t: "compare",
      title: "A product row with props and a callback",
      rnFile: "ProductRow.tsx",
      swiftFile: "ProductRow.swift",
      rn: `type Props = {
  name: string;
  price: number;
  isOnSale?: boolean;
  onAdd: () => void;
};

export function ProductRow({ name, price, isOnSale = false, onAdd }: Props) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{name}</Text>
        <Text style={isOnSale ? styles.sale : styles.price}>
          \${price.toFixed(2)}
        </Text>
      </View>
      <Button title="Add" onPress={onAdd} />
    </View>
  );
}

// Using it
<ProductRow name="Green tea" price={4.5} onAdd={() => console.log("Added tea")} />
<ProductRow name="Oat milk" price={2.99} isOnSale onAdd={() => console.log("Added milk")} />`,
      swift: `struct ProductRow: View {
    let name: String
    let price: Double
    var isOnSale = false
    let onAdd: () -> Void

    var body: some View {
        HStack {
            VStack(alignment: .leading) {
                Text(name)
                    .font(.headline)
                Text(price, format: .currency(code: "USD"))
                    .foregroundStyle(isOnSale ? Color.red : Color.secondary)
            }
            Spacer()
            Button("Add", action: onAdd)
                .buttonStyle(.bordered)
        }
    }
}

#Preview {
    List {
        ProductRow(name: "Green tea", price: 4.5) {
            print("Added tea")
        }
        ProductRow(name: "Oat milk", price: 2.99, isOnSale: true) {
            print("Added milk")
        }
    }
}`,
      check: "ios",
      note: "When the last argument is a closure, you can write it after the parentheses. This is called a *trailing closure*. Here `{ print(\"Added tea\") }` is the `onAdd` callback."
    },
    { t: "p", text: "A callback prop becomes a property with a function type. `() -> Void` is a function that takes nothing and returns nothing, like `() => void` in TypeScript. A callback that receives a value is written `(Product) -> Void`, like `(product: Product) => void`." },
    {
      t: "code",
      file: "ProductPicker.swift",
      check: "ios",
      code: `struct Product: Identifiable {
    let id: Int
    let name: String
}

struct ProductPicker: View {
    let products: [Product]
    let onSelect: (Product) -> Void

    var body: some View {
        List(products) { product in
            Button(product.name) {
                onSelect(product)
            }
        }
    }
}

#Preview {
    ProductPicker(products: [
        Product(id: 1, name: "Green tea"),
        Product(id: 2, name: "Oat milk")
    ]) { product in
        print("Picked \\(product.name)")
    }
}`
    },
    { t: "rn", title: "Props are read-only here too", text: "A child must not change its props in React. In Swift the compiler enforces the same rule: you cannot assign to a `let` property. If you try `name = \"Ada\"` inside a view, the build fails with *cannot assign to property: 'name' is a 'let' constant*." },
    { t: "h3", text: "Why @State is always private" },
    { t: "p", text: "Apple recommends marking every `@State` property `private`. State belongs to the view that declares it. Nobody outside should set it, because SwiftUI would ignore the value after the first time anyway.\n\nA `@State private var` is not part of the memberwise initializer, so a parent cannot even try to pass it:" },
    {
      t: "code",
      check: "error",
      expect: "extra argument 'isExpanded'",
      code: `struct FAQRow: View {
    let question: String
    @State private var isExpanded = false

    var body: some View {
        DisclosureGroup(question, isExpanded: $isExpanded) {
            Text("Yes, within 30 days.")
        }
    }
}

struct FAQScreen: View {
    var body: some View {
        // error: extra argument 'isExpanded' in call
        FAQRow(question: "Can I return an item?", isExpanded: true)
    }
}`,
      note: "The parent can create the row, but only the row can open and close itself. If a parent must control the value, the child should use `@Binding` instead. That is the next section."
    },

    { t: "h", text: "@Binding: a child changes the parent's state" },
    { t: "p", text: "Sometimes a child view must change a value that its parent owns. A quantity stepper inside an order screen is a good example. In React you pass two props: the value and a setter.\n\nIn SwiftUI you pass one **binding**. A binding is a two-way connection to a piece of state that lives somewhere else. The child declares it with `@Binding`. The parent creates it by writing `$` in front of its state: `$quantity`." },
    {
      t: "compare",
      title: "A quantity stepper that edits the parent",
      rnFile: "OrderScreen.tsx",
      swiftFile: "OrderView.swift",
      rn: `type StepperProps = { value: number; onChange: (n: number) => void };

function QuantityStepper({ value, onChange }: StepperProps) {
  return (
    <View style={styles.stepper}>
      <Button title="-" onPress={() => value > 1 && onChange(value - 1)} />
      <Button title="+" onPress={() => value < 10 && onChange(value + 1)} />
    </View>
  );
}

export default function OrderScreen() {
  const [quantity, setQuantity] = useState(1);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Flat white × {quantity}</Text>
      <QuantityStepper value={quantity} onChange={setQuantity} />
    </View>
  );
}
// ...styles`,
      swift: `struct QuantityStepper: View {
    @Binding var quantity: Int

    var body: some View {
        HStack(spacing: 0) {
            Button {
                if quantity > 1 { quantity -= 1 }
            } label: {
                Image(systemName: "minus")
                    .frame(width: 46, height: 32)
            }
            Divider()
                .frame(height: 18)
            Button {
                if quantity < 10 { quantity += 1 }
            } label: {
                Image(systemName: "plus")
                    .frame(width: 46, height: 32)
            }
        }
        .foregroundStyle(.primary)
        .background(.fill.tertiary, in: .capsule)
    }
}

struct OrderView: View {
    @State private var quantity = 1

    var body: some View {
        VStack(spacing: 20) {
            Text("Flat white × \\(quantity)")
                .font(.title2.bold())
            QuantityStepper(quantity: $quantity)
        }
    }
}

#Preview {
    OrderView()
}`,
      check: "ios"
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="vstack" style="--gap:20px;padding:8px 0">
  <div class="t-title2 bold">Flat white × <span data-out="qty" data-min="1" data-max="10">1</span></div>
  <div class="frame-dbg pad-sm" style="border-radius:999px">
    <div class="ios-stepper"><button data-dec="qty" aria-label="Fewer"><i class="sym" data-s="minus"></i></button><button data-inc="qty" aria-label="More"><i class="sym" data-s="plus"></i></button></div>
  </div>
</div>`,
      caption: "Tap minus and plus. The dashed box is `QuantityStepper`. It changes `quantity`, but the number lives in `OrderView`, and `OrderView` draws it."
    },
    { t: "rn", title: "One binding instead of value + onChange", text: "`$quantity` is the value and the setter in one. Inside the child, you read `quantity` and write `quantity += 1` as if the child owned it. The write goes back to the parent's `@State`, and SwiftUI redraws every view that reads it.\n\nThe parent stays the *single source of truth*. This means there is exactly one place where the value is stored, which is the same goal as in React." },
    { t: "h3", text: "Where bindings come from" },
    {
      t: "list",
      items: [
        "`$name` on a `@State` property gives a `Binding<String>`.",
        "`$order.quantity` gives a binding to one property of a struct that is stored in state.",
        "Inside a child with `@Binding var quantity`, `$quantity` passes the same binding further down to a grandchild.",
        "`List($todos) { $todo in ... }` or `ForEach($todos) { $todo in ... }` gives a binding to each element of an array.",
        "`.constant(3)` makes a binding that never changes. It is useful in previews.",
        "`$cart.promoCode` gives a binding to a property of an `@Observable` model. See [Context & stores → @Observable](#shared-state)."
      ]
    },
    {
      t: "code",
      file: "Bindings.swift",
      check: "ios",
      code: `struct Todo: Identifiable {
    let id = UUID()
    var title: String
    var isDone = false
}

struct TodoListView: View {
    @State private var todos = [
        Todo(title: "Buy milk"),
        Todo(title: "Call the dentist", isDone: true)
    ]

    var body: some View {
        // $todo is a Binding<Todo> for one element of the array
        List($todos) { $todo in
            Toggle(todo.title, isOn: $todo.isDone)
        }
    }
}

struct QuantityLabel: View {
    @Binding var quantity: Int

    var body: some View {
        Stepper("Quantity: \\(quantity)", value: $quantity, in: 1...10)
    }
}

#Preview("Fixed value") {
    QuantityLabel(quantity: .constant(3))
}

#Preview("Live value") {
    @Previewable @State var quantity = 3
    QuantityLabel(quantity: $quantity)
}`,
      note: "`@Previewable` lets you declare `@State` directly inside `#Preview`. The preview then works like the real app: the stepper changes the number."
    },

    { t: "h", text: "Lifting state up" },
    { t: "p", text: "The React rule still works. When two sibling views need the same value, move the state up to their closest common parent. The parent then passes a **binding** to the child that changes the value, and a **plain value** to the child that only reads it." },
    {
      t: "compare",
      title: "A filter bar and a list share one filter",
      rnFile: "TasksScreen.tsx",
      swiftFile: "TasksScreen.swift",
      rn: `import SegmentedControl from "@react-native-segmented-control/segmented-control";

const FILTERS = ["All", "Open", "Done"] as const;
type Filter = (typeof FILTERS)[number];

function FilterBar({ filter, onChange }: { filter: Filter; onChange: (f: Filter) => void }) {
  return (
    <SegmentedControl
      values={[...FILTERS]}
      selectedIndex={FILTERS.indexOf(filter)}
      onChange={(e) => onChange(FILTERS[e.nativeEvent.selectedSegmentIndex])}
    />
  );
}

function TaskList({ tasks, filter }: { tasks: Task[]; filter: Filter }) {
  const visible = tasks.filter((t) =>
    filter === "All" ? true : filter === "Done" ? t.isDone : !t.isDone
  );
  return <FlatList data={visible} renderItem={({ item }) => <TaskRow task={item} />} />;
}

export default function TasksScreen() {
  const [filter, setFilter] = useState<Filter>("All"); // lifted up

  return (
    <View style={{ flex: 1 }}>
      <FilterBar filter={filter} onChange={setFilter} />
      <TaskList tasks={TASKS} filter={filter} />
    </View>
  );
}`,
      swift: `enum TaskFilter: String, CaseIterable {
    case all = "All"
    case open = "Open"
    case done = "Done"
}

struct TaskItem: Identifiable {
    let id = UUID()
    let title: String
    let isDone: Bool
}

struct FilterBar: View {
    @Binding var filter: TaskFilter   // this child writes the value

    var body: some View {
        Picker("Filter", selection: $filter) {
            ForEach(TaskFilter.allCases, id: \\.self) { option in
                Text(option.rawValue).tag(option)
            }
        }
        .pickerStyle(.segmented)
        .padding(.horizontal)
    }
}

struct TaskList: View {
    let tasks: [TaskItem]
    let filter: TaskFilter            // this child only reads it

    private var visibleTasks: [TaskItem] {
        switch filter {
        case .all: tasks
        case .open: tasks.filter { !$0.isDone }
        case .done: tasks.filter { $0.isDone }
        }
    }

    var body: some View {
        List(visibleTasks) { task in
            Label(task.title, systemImage: task.isDone ? "checkmark.circle.fill" : "circle")
        }
    }
}

struct TasksScreen: View {
    @State private var filter = TaskFilter.all   // lifted up
    private let tasks = [
        TaskItem(title: "Pack the boxes", isDone: true),
        TaskItem(title: "Book the van", isDone: false),
        TaskItem(title: "Change the address", isDone: false)
    ]

    var body: some View {
        VStack {
            FilterBar(filter: $filter)
            TaskList(tasks: tasks, filter: filter)
        }
    }
}

#Preview {
    TasksScreen()
}`,
      check: "ios",
      note: "`$0` is the first argument of a short closure, like `t` in `(t) => !t.isDone`."
    },
    {
      t: "preview",
      height: 420,
      html: `<div class="pad-h" style="padding-top:8px"><div class="ios-seg" data-bind="filter"><button aria-pressed="true">All</button><button>Open</button><button>Done</button></div></div>
<div class="ios-list" style="padding-top:16px">
  <div class="ios-group" data-case="filter:All">
    <div class="ios-row"><span class="ios-label"><i class="sym" data-s="checkmark.circle.fill"></i>Pack the boxes</span></div>
    <div class="ios-row"><span class="ios-label"><i class="sym" data-s="circle"></i>Book the van</span></div>
    <div class="ios-row"><span class="ios-label"><i class="sym" data-s="circle"></i>Change the address</span></div>
  </div>
  <div class="ios-group" data-case="filter:Open" hidden>
    <div class="ios-row"><span class="ios-label"><i class="sym" data-s="circle"></i>Book the van</span></div>
    <div class="ios-row"><span class="ios-label"><i class="sym" data-s="circle"></i>Change the address</span></div>
  </div>
  <div class="ios-group" data-case="filter:Done" hidden>
    <div class="ios-row"><span class="ios-label"><i class="sym" data-s="checkmark.circle.fill"></i>Pack the boxes</span></div>
  </div>
</div>`,
      caption: "Pick **Open** or **Done**. `FilterBar` writes the filter, `TasksScreen` stores it, and `TaskList` reads it."
    },
    { t: "tip", title: "Which one should the child use?", text: "Ask one question about each value: who owns it?\n\n**Only this view needs it:** `@State private var`.\n\n**The parent owns it and the child only shows it:** `let`.\n\n**The parent owns it and the child changes it:** `@Binding var`." },

    { t: "h", text: "Derived values are computed properties" },
    { t: "p", text: "In React you calculate derived values while rendering, for example `const total = items.reduce(...)`. If the work is slow, you wrap it in `useMemo` with a dependency array.\n\nIn SwiftUI you write a *computed property*: a property with code instead of a stored value. It runs each time something reads it. There is no dependency array. `body` reads the computed property, the computed property reads the state, and SwiftUI already knows when that state changes." },
    {
      t: "compare",
      title: "Subtotal, tip and total",
      rnFile: "CartSummary.tsx",
      swiftFile: "CartSummary.swift",
      rn: `type Line = { id: string; name: string; price: number; quantity: number };

export function CartSummary({ lines }: { lines: Line[] }) {
  const [tipPercent, setTipPercent] = useState(10);

  const subtotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.price * l.quantity, 0),
    [lines]
  );
  const tip = (subtotal * tipPercent) / 100;
  const total = subtotal + tip;

  return (
    <View style={styles.card}>
      <Row label="Subtotal" amount={subtotal} />
      <TipStepper value={tipPercent} onChange={setTipPercent} />
      <Row label="Tip" amount={tip} />
      <Row label="Total" amount={total} bold />
    </View>
  );
}`,
      swift: `struct Line: Identifiable {
    let id = UUID()
    let name: String
    let price: Double
    let quantity: Int
}

struct CartSummary: View {
    let lines: [Line]
    @State private var tipPercent = 10

    private var subtotal: Double {
        lines.reduce(0) { sum, line in
            sum + line.price * Double(line.quantity)
        }
    }
    private var tip: Double { subtotal * Double(tipPercent) / 100 }
    private var total: Double { subtotal + tip }

    var body: some View {
        Form {
            LabeledContent("Subtotal", value: subtotal, format: .currency(code: "USD"))
            Stepper("Tip: \\(tipPercent)%", value: $tipPercent, in: 0...30, step: 5)
            LabeledContent("Tip", value: tip, format: .currency(code: "USD"))
            LabeledContent("Total", value: total, format: .currency(code: "USD"))
                .bold()
        }
    }
}

#Preview {
    CartSummary(lines: [
        Line(name: "Green tea", price: 4.5, quantity: 2),
        Line(name: "Oat milk", price: 2.99, quantity: 1)
    ])
}`,
      check: "ios",
      note: "When the stepper changes `tipPercent`, SwiftUI runs `body` again. `body` reads `tip` and `total`, so they are calculated again with the new value."
    },
    { t: "rn", title: "Do not copy derived data into state", text: "In React you learn not to keep `total` in its own `useState` and sync it with an effect. The same is true in SwiftUI. If a value can be calculated from other state, make it a computed property. If you keep two copies of the same fact, they can stop matching." },
    { t: "tip", title: "What about slow work?", text: "A computed property runs every time `body` reads it. That is fine for sums, filters and formatting of normal amounts of data. If the work is slow, for example sorting thousands of rows, do it once when the input changes and store the result. You can do that in `.onChange(of:)` or in a model object. See [useEffect → .task & .onChange](#effects)." },

    { t: "h", text: "Starting state from a prop" },
    { t: "p", text: "Sometimes a child needs its own copy of a value. An edit screen is a common example: the text field starts with the current name, the user changes it, and nothing is saved until they tap **Save**. In React you write `useState(props.name)`.\n\nIn SwiftUI you give the `@State` its first value inside an `init`. `_draft`, with an underscore, is the `State` storage itself, and `State(initialValue:)` creates it." },
    {
      t: "compare",
      title: "An edit screen with a draft",
      rnFile: "EditNameScreen.tsx",
      swiftFile: "EditNameView.swift",
      rn: `type Props = { name: string; onSave: (name: string) => void };

function EditNameScreen({ name, onSave }: Props) {
  const [draft, setDraft] = useState(name); // a copy of the prop

  return (
    <View style={styles.form}>
      <TextInput value={draft} onChangeText={setDraft} style={styles.input} />
      <Button title="Save" onPress={() => onSave(draft)} />
    </View>
  );
}`,
      swift: `struct EditNameView: View {
    let onSave: (String) -> Void
    @State private var draft: String

    init(name: String, onSave: @escaping (String) -> Void) {
        self.onSave = onSave
        _draft = State(initialValue: name)   // a copy of the prop
    }

    var body: some View {
        Form {
            TextField("Name", text: $draft)
            Button("Save") {
                onSave(draft)
            }
        }
    }
}

#Preview {
    EditNameView(name: "Ada") { newName in
        print("Saved \\(newName)")
    }
}`,
      check: "ios",
      note: "When you write your own `init`, Swift no longer creates the memberwise one, so you set every property yourself. `@escaping` tells Swift that the closure is stored and called later. Apple prefers a default value in the declaration for normal state, so keep this `init` pattern for drafts that start from a prop."
    },
    { t: "warn", title: "The first value is used only once", text: "SwiftUI reads `State(initialValue:)` only the first time the view appears. If the parent later passes a different `name`, the `init` runs again, but SwiftUI keeps the `draft` it already stores and ignores the new value. React has exactly the same trap with `useState(props.name)`.\n\nSo copy a prop into `@State` only when you want a draft that is independent of the parent. If the child should always show the parent's current value, use a `let` (read only) or a `@Binding` (read and write). If you need a fresh draft when the input changes, reset the view with `.id()`. The next section shows how." },

    { t: "h", text: "Views are re-created, state survives" },
    { t: "p", text: "A SwiftUI view is a struct: a small value that *describes* part of the screen. It is not the thing on the screen. Each time a parent's `body` runs, it creates new copies of its child structs. This is cheap, and it happens often.\n\nThe `@State` values are not lost when that happens, because they are not stored inside the struct. SwiftUI keeps them in its own storage and connects them to the view's **identity**. The identity is the view's type and its place in the tree of views. React works the same way: it keeps the hook state for each component instance, while your function runs again and again." },
    {
      t: "list",
      items: [
        "**Same view in the same place in `body`:** the state survives every redraw.",
        "**The view is removed**, for example an `if` becomes false or a row leaves a list: its state is thrown away. If the view comes back, it starts again from its initial value.",
        "**`if` and `else` branches:** they are two different places, so they hold two different views, even when both create a `CounterView`. Switching from one branch to the other resets the state. React is different here: it keeps the state of the same component type at the same position.",
        "**A new `.id(...)` value:** SwiftUI treats the view as a new view and resets its state."
      ]
    },
    {
      t: "code",
      file: "IdentityDemo.swift",
      check: "ios",
      code: `struct CounterView: View {
    @State private var count = 0

    var body: some View {
        Button("Tapped \\(count) times") {
            count += 1
        }
    }
}

struct IdentityDemo: View {
    @State private var isLarge = false

    var body: some View {
        VStack(spacing: 24) {
            Toggle("Large text", isOn: $isLarge)

            // Two branches = two identities.
            // Each time isLarge changes, this counter starts again at 0.
            if isLarge {
                CounterView().font(.largeTitle)
            } else {
                CounterView().font(.body)
            }

            // One view = one identity. Only a modifier changes,
            // so this count survives.
            CounterView()
                .font(isLarge ? .largeTitle : .body)
        }
        .padding()
    }
}

#Preview {
    IdentityDemo()
}`,
      note: "Run this preview. Tap both counters a few times, then flip the toggle. The first counter goes back to 0. The second one keeps its count."
    },
    { t: "h3", text: ".id() does the job of the key prop" },
    { t: "p", text: "In React you reset a component by giving it a new `key`. In SwiftUI you give it a new `.id(...)`. When the value passed to `.id` changes, SwiftUI throws away the old view and its state and creates a new one. Its `.onAppear` and `.task` run again too." },
    {
      t: "compare",
      title: "A fresh draft for each contact",
      rnFile: "ContactsScreen.tsx",
      swiftFile: "ContactsView.swift",
      rn: `export default function ContactsScreen() {
  const [contacts, setContacts] = useState(INITIAL_CONTACTS);
  const [selectedId, setSelectedId] = useState(1);
  const selected = contacts.find((c) => c.id === selectedId)!;

  const save = (name: string) =>
    setContacts((all) => all.map((c) => (c.id === selectedId ? { ...c, name } : c)));

  return (
    <View style={{ flex: 1 }}>
      <ContactPicker contacts={contacts} value={selectedId} onChange={setSelectedId} />
      {/* A new key = a new EditNameScreen with a fresh draft */}
      <EditNameScreen key={selected.id} name={selected.name} onSave={save} />
    </View>
  );
}`,
      swift: `struct Contact: Identifiable {
    let id: Int
    var name: String
}

struct EditNameView: View {
    let onSave: (String) -> Void
    @State private var draft: String

    init(name: String, onSave: @escaping (String) -> Void) {
        self.onSave = onSave
        _draft = State(initialValue: name)
    }

    var body: some View {
        Form {
            TextField("Name", text: $draft)
            Button("Save") { onSave(draft) }
        }
    }
}

struct ContactsView: View {
    @State private var contacts = [
        Contact(id: 1, name: "Ada"),
        Contact(id: 2, name: "Grace")
    ]
    @State private var selectedID = 1

    var body: some View {
        VStack {
            Picker("Contact", selection: $selectedID) {
                ForEach(contacts) { contact in
                    Text(contact.name).tag(contact.id)
                }
            }
            .pickerStyle(.segmented)
            .padding()

            if let index = contacts.firstIndex(where: { $0.id == selectedID }) {
                // A new id = a new EditNameView with a fresh draft
                EditNameView(name: contacts[index].name) { newName in
                    contacts[index].name = newName
                }
                .id(selectedID)
            }
        }
    }
}

#Preview {
    ContactsView()
}`,
      check: "ios"
    },
    { t: "warn", title: "Never write .id(UUID())", text: "`UUID()` creates a new value each time `body` runs. The view then gets a new identity on every redraw, so its state resets all the time and SwiftUI rebuilds it from nothing. It is the same mistake as `key={Math.random()}` in React. Use a stable value, like the id of the item you show." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`const [count, setCount] = useState(0)`", "`@State private var count = 0`", "Owned by this view. Always `private`."],
        ["`setCount(count + 1)`", "`count += 1`", "Assign to the property. SwiftUI redraws."],
        ["`setCount((c) => c + 1)`", "`count += 1`", "No stale values. An action always reads the current value."],
        ["the props object", "`let` properties", "Swift writes the memberwise initializer for you."],
        ["optional prop with a default", "`var isOnSale = false`", "The caller can leave the argument out."],
        ["callback prop `onAdd: () => void`", "`let onAdd: () -> Void`", "Often passed as a trailing closure."],
        ["`value` + `onChange` props", "`@Binding var value: Int`", "One property that reads and writes."],
        ["`value={qty} onChange={setQty}`", "`QuantityStepper(quantity: $qty)`", "`$` turns state into a binding."],
        ["lifting state up", "`@State` in the parent, `$value` or `value` to the children", "Same rule as in React."],
        ["`useMemo(() => ..., [deps])`", "a computed property", "No dependency array. Store slow results yourself."],
        ["`useState(props.name)`", "`_draft = State(initialValue: name)`", "Used only the first time the view appears."],
        ["`key={item.id}`", "`.id(item.id)`", "A new value resets the view and its state."]
      ]
    },

    {
      t: "exercise",
      title: "A star rating",
      prompt: "Make a `StarRating` view with `@Binding var rating: Int`. It shows five star buttons in a row. Tapping the third star sets the rating to 3. Filled stars use the symbol `star.fill`, empty stars use `star`.\n\nThen make a `ReviewView` that owns the rating with `@State`. Under the stars it shows *You chose 3 of 5 stars*, or *Tap a star* when the rating is 0. Write that text as a computed property.",
      hint: "Use `ForEach(1...5, id: \\.self) { number in ... }` for the stars. A star is filled when `number <= rating`. The parent passes `$rating`.",
      solution: `struct StarRating: View {
    @Binding var rating: Int

    var body: some View {
        HStack {
            ForEach(1...5, id: \\.self) { number in
                Button {
                    rating = number
                } label: {
                    Image(systemName: number <= rating ? "star.fill" : "star")
                        .font(.title)
                        .foregroundStyle(.yellow)
                }
                .buttonStyle(.plain)
            }
        }
    }
}

struct ReviewView: View {
    @State private var rating = 0

    private var message: String {
        rating == 0 ? "Tap a star" : "You chose \\(rating) of 5 stars"
    }

    var body: some View {
        VStack(spacing: 12) {
            StarRating(rating: $rating)
            Text(message)
                .foregroundStyle(.secondary)
        }
    }
}

#Preview {
    ReviewView()
}`,
      check: "ios",
      explain: "`StarRating` never stores the rating. It writes through the binding, so `ReviewView` keeps the only copy. `message` is calculated from `rating`, so it can never show an old value."
    },
    {
      t: "exercise",
      title: "Fix the editor that does not reset",
      prompt: "A `NotesScreen` has a segmented picker with two notes and a `NoteEditor(text:)` below it. `NoteEditor` copies `text` into `@State private var draft` in its `init` and shows it in a `TextEditor`.\n\nThe bug: when you pick the second note, the editor still shows the text of the first note. Write both views and fix the bug with one modifier.",
      hint: "The editor is the same view in the same place, so SwiftUI keeps its state. Give it an identity that changes with the selected note.",
      solution: `struct Note: Identifiable {
    let id: Int
    let title: String
    let text: String
}

struct NoteEditor: View {
    @State private var draft: String

    init(text: String) {
        _draft = State(initialValue: text)
    }

    var body: some View {
        TextEditor(text: $draft)
            .padding()
    }
}

struct NotesScreen: View {
    private let notes = [
        Note(id: 1, title: "Shopping", text: "Milk, eggs, bread"),
        Note(id: 2, title: "Ideas", text: "A weather app with big icons")
    ]
    @State private var selectedID = 1

    var body: some View {
        VStack {
            Picker("Note", selection: $selectedID) {
                ForEach(notes) { note in
                    Text(note.title).tag(note.id)
                }
            }
            .pickerStyle(.segmented)
            .padding()

            if let note = notes.first(where: { $0.id == selectedID }) {
                NoteEditor(text: note.text)
                    .id(note.id)   // the fix: a new note means a new editor
            }
        }
    }
}

#Preview {
    NotesScreen()
}`,
      check: "ios",
      explain: "Without `.id`, SwiftUI sees the same `NoteEditor` in the same place and keeps the old `draft`. With `.id(note.id)`, a new id means a new view, so `State(initialValue:)` runs again with the new text."
    },
    {
      t: "quiz",
      q: "A child view must change a number that its parent owns. What should the child declare?",
      options: ["`@State private var number: Int`", "`@Binding var number: Int`", "`let number: Int`", "`var number = 0`"],
      answer: 1,
      why: "`@Binding` connects the child to the parent's state, and the parent passes `$number`. `@State` would create a separate copy that the parent never sees, and `let` is read only."
    },
    {
      t: "quiz",
      q: "`ProfileView(name:)` copies `name` into `@State` in its `init`. Later the parent passes a different name. What does the view show?",
      options: ["The new name, because `init` runs again", "The old name, because SwiftUI keeps the state it already stores", "An empty string", "The app crashes"],
      answer: 1,
      why: "SwiftUI uses `State(initialValue:)` only the first time the view appears. After that it keeps its own stored value. Use a `let`, a `@Binding`, or a new `.id(...)` if the view must follow the parent."
    }
  ]
});

GUIDE.add({
  id: "shared-state",
  section: "state",
  order: 2,
  title: "Context & stores → @Observable",
  navTitle: "Context & stores → @Observable",
  rn: ["Context", "useContext", "useReducer", "zustand", "selectors", "useColorScheme"],
  swift: ["@Observable", "@Environment", ".environment()", "@Bindable", "@Entry"],
  summary: "Shared app data lives in an `@Observable` class. You own it with `@State`, share it through the environment instead of Context, and get bindings to it with `@Bindable`. SwiftUI redraws only the views that read a changed property, so you never write selectors.",
  minutes: 25,
  blocks: [
    { t: "h", text: "A store is an @Observable class" },
    { t: "p", text: "In React Native you share data between screens with Context, often together with `useReducer`, or with a store library like zustand.\n\nIn SwiftUI you write a **class** and put `@Observable` in front of it. `@Observable` is a *macro*: code that writes more code for you when the app builds. The extra code lets SwiftUI watch every stored property of the class. When a property changes, the views that use it redraw.\n\nIt must be a class, not a struct. A class is a *reference type*: every screen that holds it points to the same object, so they all see the same cart. A struct would be copied. Read [Structs, classes & extensions](#swift-structs) for the details." },
    {
      t: "compare",
      title: "A cart store",
      rnFile: "cartStore.ts",
      swiftFile: "CartStore.swift",
      rnLang: "ts",
      rn: `import { create } from "zustand";
import * as Crypto from "expo-crypto";

type Product = { id: number; name: string; price: number };
type CartLine = { id: string; product: Product };

type CartState = {
  lines: CartLine[];
  add: (product: Product) => void;
  remove: (lineId: string) => void;
};

export const useCart = create<CartState>((set) => ({
  lines: [],
  add: (product) =>
    set((s) => ({ lines: [...s.lines, { id: Crypto.randomUUID(), product }] })),
  remove: (lineId) =>
    set((s) => ({ lines: s.lines.filter((l) => l.id !== lineId) })),
}));

// Derived values
export const selectCount = (s: CartState) => s.lines.length;
export const selectTotal = (s: CartState) =>
  s.lines.reduce((sum, l) => sum + l.product.price, 0);`,
      swift: `import SwiftUI

struct Product: Identifiable {
    let id: Int
    let name: String
    let price: Double
}

struct CartLine: Identifiable {
    let id = UUID()
    let product: Product
}

@Observable
final class CartStore {
    var lines: [CartLine] = []

    // Derived values are computed properties
    var count: Int { lines.count }
    var total: Double { lines.reduce(0) { $0 + $1.product.price } }

    func add(_ product: Product) {
        lines.append(CartLine(product: product))
    }

    func remove(_ line: CartLine) {
        lines.removeAll { $0.id == line.id }
    }
}`,
      check: "ios",
      note: "`final` means no other class can inherit from `CartStore`. Most stores are `final`."
    },
    { t: "rn", title: "Change the data directly", text: "There is no `set`, no copy with `...spread`, and no reducer. You write `lines.append(...)` and the macro tells SwiftUI that `lines` changed. The methods `add` and `remove` do the job of zustand actions, or of the actions you `dispatch` to a reducer.\n\nIn a new Xcode 27 project, your types run on the *main actor* by default. The main actor is the main thread. So views can call `cart.add(product)` directly, with no extra code." },

    { t: "h", text: "Owning the store with @State" },
    { t: "p", text: "Someone must create the store once and keep it alive. In SwiftUI, the view that creates it uses `@State`, exactly as for a number. Usually this is the `App` struct or the root view, so the store lives as long as the app.\n\nOther views receive the store as a normal property: `let cart: CartStore`. They can read its properties and call its methods. They do not need `@Binding`, because they all hold a reference to the same object." },
    {
      t: "compare",
      title: "Create once, pass it down",
      rnFile: "App.tsx",
      swiftFile: "ShopApp.swift",
      rn: `import { createStore, useStore, type StoreApi } from "zustand";

const createCartStore = () =>
  createStore<CartState>((set) => ({ /* same as above */ }));

export default function App() {
  const [cart] = useState(createCartStore); // created once
  return <ShopScreen cart={cart} />;
}

function ShopScreen({ cart }: { cart: StoreApi<CartState> }) {
  const count = useStore(cart, (s) => s.lines.length);
  const add = useStore(cart, (s) => s.add);

  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.header}>Shop · {count} in cart</Text>
      <FlatList
        data={PRODUCTS}
        renderItem={({ item }) => (
          <ProductRow product={item} onAdd={() => add(item)} />
        )}
      />
    </View>
  );
}`,
      swift: `struct Product: Identifiable {
    let id: Int
    let name: String
    let price: Double
}

@Observable
final class CartStore {
    var lines: [Product] = []
    var count: Int { lines.count }

    func add(_ product: Product) {
        lines.append(product)
    }
}

@main
struct ShopApp: App {
    @State private var cart = CartStore()   // created once, owned here

    var body: some Scene {
        WindowGroup {
            ShopView(cart: cart)
        }
    }
}

struct ShopView: View {
    let cart: CartStore   // a reference to the same object

    private let products = [
        Product(id: 1, name: "Green tea", price: 4.5),
        Product(id: 2, name: "Oat milk", price: 2.99),
        Product(id: 3, name: "Honey", price: 6)
    ]

    var body: some View {
        NavigationStack {
            List(products) { product in
                HStack {
                    Text(product.name)
                    Spacer()
                    Button("Add") {
                        cart.add(product)
                    }
                    .buttonStyle(.bordered)
                }
            }
            .navigationTitle("Shop")
            .toolbar {
                Label("\\(cart.count)", systemImage: "cart")
                    .labelStyle(.titleAndIcon)
            }
        }
    }
}

#Preview {
    ShopView(cart: CartStore())
}`,
      check: "ios",
      note: "`@main` marks the app's starting point, like the root `_layout.tsx` in expo-router. A project has exactly one."
    },
    {
      t: "preview",
      height: 460,
      html: `<div class="ios-nav"><div class="bar"><div class="lead"></div><div class="title"></div><div class="trail"><span class="ios-label"><i class="sym" data-s="cart"></i><span data-out="shop">0</span></span></div></div><div class="large">Shop</div></div>
<div class="ios-list">
  <div class="ios-group">
    <div class="ios-row"><span class="label">Green tea</span><button class="ios-btn bordered small" data-inc="shop">Add</button></div>
    <div class="ios-row"><span class="label">Oat milk</span><button class="ios-btn bordered small" data-inc="shop">Add</button></div>
    <div class="ios-row"><span class="label">Honey</span><button class="ios-btn bordered small" data-inc="shop">Add</button></div>
  </div>
</div>`,
      caption: "Tap **Add**. The button calls `cart.add`, and the toolbar redraws because it reads `cart.count`."
    },
    { t: "warn", title: "Keep the store's init light", text: "`@State private var cart = CartStore()` runs `CartStore()` each time SwiftUI creates the owning view struct. SwiftUI keeps only the first object, but the `init` still runs every time. So do not read files or start network calls inside `init`. Create the store high up, in the `App`, and load its data in `.task`. See [useEffect → .task & .onChange](#effects)." },

    { t: "h", text: "Sharing through the environment" },
    { t: "p", text: "Passing the store through every level of views is called *prop drilling*. React solves it with Context. SwiftUI has the **environment**: a set of values that flows down from a view to every view inside it.\n\nYou put a store into the environment with `.environment(cart)`. This does the job of `<CartContext.Provider value={cart}>`. Any view below reads it with `@Environment(CartStore.self)`, which does the job of `useContext`. `CartStore.self` means \"the type `CartStore`\": SwiftUI finds the object by its type, so you do not create a context object first." },
    {
      t: "compare",
      title: "One cart for two tabs",
      rnFile: "app/_layout.tsx",
      swiftFile: "ShopApp.swift",
      rn: `// CartProvider and useCart: createContext + useReducer, about 25 lines

export default function RootLayout() {
  return (
    <CartProvider>
      <ShopTabs />
    </CartProvider>
  );
}

function ShopTabs() {
  const { state } = useCart(); // useContext(CartContext) inside
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: "Shop" }} />
      <Tabs.Screen
        name="cart"
        options={{ title: "Cart", tabBarBadge: state.lines.length || undefined }}
      />
    </Tabs>
  );
}

// app/index.tsx
export default function ShopScreen() {
  const { dispatch } = useCart();
  return <ProductList onAdd={(product) => dispatch({ type: "add", product })} />;
}

// app/cart.tsx reads the same state with useCart()`,
      swift: `struct Product: Identifiable {
    let id: Int
    let name: String
    let price: Double
}

struct CartLine: Identifiable {
    let id = UUID()
    let product: Product
}

@Observable
final class CartStore {
    var lines: [CartLine] = []
    var count: Int { lines.count }
    var total: Double { lines.reduce(0) { $0 + $1.product.price } }

    func add(_ product: Product) {
        lines.append(CartLine(product: product))
    }
}

@main
struct ShopApp: App {
    @State private var cart = CartStore()

    var body: some Scene {
        WindowGroup {
            ShopTabs()
                .environment(cart)   // the Provider
        }
    }
}

struct ShopTabs: View {
    @Environment(CartStore.self) private var cart   // useContext

    var body: some View {
        TabView {
            Tab("Shop", systemImage: "square.grid.2x2") {
                ShopScreen()
            }
            Tab("Cart", systemImage: "cart") {
                CartScreen()
            }
            .badge(cart.count)
        }
    }
}

struct ShopScreen: View {
    @Environment(CartStore.self) private var cart
    private let products = [
        Product(id: 1, name: "Green tea", price: 4.5),
        Product(id: 2, name: "Oat milk", price: 2.99)
    ]

    var body: some View {
        NavigationStack {
            List(products) { product in
                HStack {
                    Text(product.name)
                    Spacer()
                    Button("Add") { cart.add(product) }
                        .buttonStyle(.bordered)
                }
            }
            .navigationTitle("Shop")
        }
    }
}

struct CartScreen: View {
    @Environment(CartStore.self) private var cart

    var body: some View {
        NavigationStack {
            List {
                ForEach(cart.lines) { line in
                    LabeledContent(line.product.name,
                                   value: line.product.price,
                                   format: .currency(code: "USD"))
                }
                LabeledContent("Total", value: cart.total, format: .currency(code: "USD"))
                    .bold()
            }
            .navigationTitle("Cart")
        }
    }
}

#Preview {
    ShopTabs()
        .environment(CartStore())
}`,
      check: "ios",
      note: "`ShopScreen` and `CartScreen` never receive the cart as a parameter. They find it in the environment, because `ShopTabs` is inside the view that called `.environment(cart)`."
    },
    {
      t: "preview",
      height: 520,
      html: `<div class="with-tabbar">
  <div class="ios-nav"><div class="large">Shop</div></div>
  <div class="ios-list">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Green tea</span><button class="ios-btn bordered small" data-inc="tabcart">Add</button></div>
      <div class="ios-row"><span class="label">Oat milk</span><button class="ios-btn bordered small" data-inc="tabcart">Add</button></div>
    </div>
  </div>
</div>
<div class="ios-tabbar">
  <button aria-selected="true"><i class="sym" data-s="square.grid.2x2"></i>Shop</button>
  <button aria-selected="false"><i class="sym" data-s="cart"></i>Cart<span class="ios-badge" data-out="tabcart">0</span></button>
</div>`,
      caption: "Tap **Add** on the Shop screen. The badge on the Cart tab counts the lines, because `ShopTabs` reads the same store. (In the app the badge is hidden while the count is 0.)"
    },
    { t: "rn", title: "No context object, no Provider component", text: "In React you create a context, write a Provider component and a `useCart` hook that throws when the Provider is missing. In SwiftUI the type of the store is the key. `.environment(cart)` provides it and `@Environment(CartStore.self)` reads it. That is all the setup." },

    { t: "h", text: "@Bindable: bindings to a store's properties" },
    { t: "p", text: "A `TextField` or a `Toggle` needs a binding. With `@State` you write `$name`. With a store that comes from `@Environment` or from a `let`, the `$` does not work yet. You first wrap the store with `@Bindable`.\n\nThere are two ways to do it. If the view reads the store from the environment, write `@Bindable var cart = cart` as the first line of `body`. If the view receives the store as a property, declare that property as `@Bindable var cart: CartStore`." },
    {
      t: "compare",
      title: "A checkout form that edits the store",
      rnFile: "CheckoutScreen.tsx",
      swiftFile: "CheckoutView.swift",
      rn: `export default function CheckoutScreen() {
  const promoCode = useCart((s) => s.promoCode);
  const setPromoCode = useCart((s) => s.setPromoCode);
  const giftWrap = useCart((s) => s.giftWrap);
  const setGiftWrap = useCart((s) => s.setGiftWrap);

  return (
    <ScrollView style={styles.screen}>
      <TextInput
        value={promoCode}
        onChangeText={setPromoCode}
        placeholder="Promo code"
        autoCapitalize="characters"
      />
      <View style={styles.row}>
        <Text>Gift wrap</Text>
        <Switch value={giftWrap} onValueChange={setGiftWrap} />
      </View>
      {giftWrap && <Text style={styles.note}>We add a card with your message.</Text>}
      <Text>Code: {promoCode || "None"}</Text>
    </ScrollView>
  );
}`,
      swift: `@Observable
final class CartStore {
    var promoCode = ""
    var giftWrap = false
}

struct CheckoutView: View {
    @Environment(CartStore.self) private var cart

    var body: some View {
        @Bindable var cart = cart   // now $cart.promoCode works

        NavigationStack {
            Form {
                Section("Promo") {
                    TextField("Promo code", text: $cart.promoCode)
                        .textInputAutocapitalization(.characters)
                }
                Section {
                    Toggle("Gift wrap", isOn: $cart.giftWrap)
                    if cart.giftWrap {
                        Text("We add a card with your message.")
                            .foregroundStyle(.secondary)
                    }
                }
                Section {
                    LabeledContent("Code", value: cart.promoCode.isEmpty ? "None" : cart.promoCode)
                }
            }
            .navigationTitle("Checkout")
        }
    }
}

// The other way: the store arrives as a property
struct GiftWrapRow: View {
    @Bindable var cart: CartStore

    var body: some View {
        Toggle("Gift wrap", isOn: $cart.giftWrap)
    }
}

#Preview {
    CheckoutView()
        .environment(CartStore())
}`,
      check: "ios"
    },
    {
      t: "preview",
      height: 520,
      html: `<div class="ios-nav"><div class="large">Checkout</div></div>
<div class="ios-list">
  <div class="ios-header">Promo</div>
  <div class="ios-group"><div class="ios-row"><input class="ios-field" placeholder="Promo code" aria-label="Promo code" data-bind="promo"></div></div>
  <div class="ios-group" style="margin-top:24px">
    <div class="ios-row"><span class="label">Gift wrap</span><button class="ios-toggle" role="switch" aria-checked="false" aria-label="Gift wrap" data-bind="wrap"></button></div>
    <div data-show="wrap" hidden><div class="ios-row"><span class="label secondary">We add a card with your message.</span></div></div>
  </div>
  <div class="ios-group" style="margin-top:24px"><div class="ios-row"><span class="label">Code</span><span class="value" data-out="promo" data-empty="None">None</span></div></div>
</div>`,
      caption: "Type a code and flip **Gift wrap**. Both controls write into the store through `$cart`, and the rows that read the store update."
    },
    { t: "rn", title: "No setter actions", text: "With zustand you write a setter action for each field, like `setPromoCode`, and read the value and the setter separately. A binding from `@Bindable` writes the property directly, so the store only needs the property itself." },

    { t: "h", text: "What makes a view redraw" },
    { t: "p", text: "With Context, every component that calls `useContext` re-renders when the context value changes. With zustand you pass a *selector*, so that a component re-renders only when its part of the state changes.\n\nSwiftUI does this for you, one property at a time. While `body` runs, SwiftUI records which properties of which `@Observable` objects it reads. Later, when one of those properties changes, only the views that read it run `body` again. You do not write selectors, and you do not need `React.memo` or `useCallback` to stop extra redraws." },
    {
      t: "compare",
      title: "Each view redraws for its own data",
      rn: `// Selector: re-renders only when the number of lines changes
function CartBadge() {
  const count = useCart((s) => s.lines.length);
  return <Badge value={count} />;
}

// Selector: re-renders only when the promo code changes
function PromoLabel() {
  const promoCode = useCart((s) => s.promoCode);
  return <Text>Code: {promoCode || "none"}</Text>;
}`,
      swift: `@Observable
final class CartStore {
    var lines: [String] = []
    var promoCode = ""
}

// Reads lines, so it redraws when lines change
struct CartBadge: View {
    @Environment(CartStore.self) private var cart

    var body: some View {
        Text("\\(cart.lines.count)")
            .font(.caption.bold())
            .padding(6)
            .background(.red, in: .circle)
            .foregroundStyle(.white)
    }
}

// Reads only promoCode, so adding a line does not redraw it
struct PromoLabel: View {
    @Environment(CartStore.self) private var cart

    var body: some View {
        Text("Code: \\(cart.promoCode.isEmpty ? "none" : cart.promoCode)")
    }
}`,
      check: "ios"
    },
    {
      t: "list",
      items: [
        "A view depends on a property only if its `body` reads it. Reading a property inside a button action does not count, because the action runs later, not while `body` runs.",
        "Computed properties work. `count` reads `lines`, so a view that reads `count` redraws when `lines` changes.",
        "Changing one element of an array changes the whole array property. Every view that reads that array redraws.",
        "A stored property marked `@ObservationIgnored` is not tracked at all. Use it for caches or helpers that no view shows."
      ]
    },
    { t: "tip", title: "Find out why a view redrew", text: "Put `let _ = Self._printChanges()` as the first line of `body`. Each time the view redraws, Xcode's console prints a short line that says what changed. The underscore means it is not an official API, so use it only while debugging and remove it afterwards. Read more in [Debugging & testing](#debugging)." },

    { t: "h", text: "Built-in environment values" },
    { t: "p", text: "The environment also carries values from the system. You read them with a *key path*: a reference to a property, written with a backslash, like `\\.colorScheme`. Many React Native hooks have an environment value as their SwiftUI version." },
    {
      t: "compare",
      title: "An About screen that uses four system values",
      rnFile: "AboutScreen.tsx",
      swiftFile: "AboutView.swift",
      rn: `import { Button, Linking, Text, useColorScheme, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";

export default function AboutScreen() {
  const scheme = useColorScheme(); // "light" | "dark"
  const { width } = useWindowDimensions();
  const isWide = width >= 700;

  return (
    <View style={[styles.screen, isWide && { flexDirection: "row" }]}>
      <Text style={styles.icon}>{scheme === "dark" ? "🌙" : "☀️"}</Text>
      <Button title="Help center" onPress={() => Linking.openURL("https://example.com/help")} />
      <Button title="Close" onPress={() => router.back()} />
    </View>
  );
}`,
      swift: `struct AboutView: View {
    @Environment(\\.colorScheme) private var colorScheme
    @Environment(\\.horizontalSizeClass) private var sizeClass
    @Environment(\\.openURL) private var openURL
    @Environment(\\.dismiss) private var dismiss

    var body: some View {
        let layout = sizeClass == .regular
            ? AnyLayout(HStackLayout(spacing: 24))
            : AnyLayout(VStackLayout(spacing: 16))

        layout {
            Image(systemName: colorScheme == .dark ? "moon.fill" : "sun.max.fill")
                .font(.system(size: 60))
            Button("Help center") {
                openURL(URL(string: "https://example.com/help")!)
            }
            Button("Close") {
                dismiss()
            }
        }
        .padding()
    }
}

#Preview {
    AboutView()
}`,
      check: "ios",
      note: "`AnyLayout` switches between a horizontal and a vertical stack. Because it is one view, the views inside keep their state when the layout changes."
    },
    {
      t: "table",
      head: ["Environment value", "What it gives you", "React Native"],
      rows: [
        ["`\\.colorScheme`", "`.light` or `.dark`", "`useColorScheme()`"],
        ["`\\.dismiss`", "An action that closes the current sheet or goes back one screen", "`router.back()`"],
        ["`\\.openURL`", "An action that opens a link in Safari or in the app that handles it", "`Linking.openURL(url)`"],
        ["`\\.horizontalSizeClass`", "`.compact` on an iPhone in portrait, `.regular` on a full-screen iPad", "breakpoints with `useWindowDimensions()`"],
        ["`\\.scenePhase`", "`.active`, `.inactive` or `.background`", "`AppState`. See [useEffect → .task & .onChange](#effects)."],
        ["`\\.dynamicTypeSize`", "The text size the user chose in Settings", "`PixelRatio.getFontScale()`"]
      ]
    },
    { t: "tip", title: "Set a value for part of the screen", text: "You can also change a built-in value for one part of the screen. For example, `.environment(\\.dynamicTypeSize, .accessibility1)` in a `#Preview` shows how your view looks with very large text." },

    { t: "h", text: "Your own environment values with @Entry" },
    { t: "p", text: "For a small value that many views need, like a corner radius or a feature flag, a whole store is too much. React uses `createContext(defaultValue)` for this.\n\nSwiftUI uses `@Entry`. You add a property to `EnvironmentValues` in an *extension* (extra code added to an existing type) and give it a default value. You set it with `.environment(\\.name, value)` and read it with `@Environment(\\.name)`. The default is used when no parent sets the value." },
    {
      t: "compare",
      title: "A corner radius for all cards",
      rnFile: "ProfileScreen.tsx",
      swiftFile: "ProfileScreen.swift",
      rn: `const CardRadiusContext = createContext(16);

function ProfileCard({ name }: { name: string }) {
  const radius = useContext(CardRadiusContext);
  return (
    <View style={[styles.card, { borderRadius: radius }]}>
      <Text style={styles.name}>{name}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  return (
    <View style={{ padding: 16, gap: 16 }}>
      <ProfileCard name="Ada" />
      <CardRadiusContext.Provider value={0}>
        <ProfileCard name="Grace" />
      </CardRadiusContext.Provider>
    </View>
  );
}`,
      swift: `extension EnvironmentValues {
    @Entry var cardCornerRadius: CGFloat = 16
}

struct ProfileCard: View {
    let name: String
    @Environment(\\.cardCornerRadius) private var cornerRadius

    var body: some View {
        Text(name)
            .font(.headline)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding()
            .background(.background.secondary, in: .rect(cornerRadius: cornerRadius))
    }
}

struct ProfileScreen: View {
    var body: some View {
        VStack(spacing: 16) {
            ProfileCard(name: "Ada")                    // the default: 16
            ProfileCard(name: "Grace")
                .environment(\\.cardCornerRadius, 0)     // only this card
        }
        .padding()
    }
}

#Preview {
    ProfileScreen()
}`,
      check: "ios"
    },
    { t: "tip", title: "Which one to use", text: "Use `@Entry` for simple values: numbers, colours, flags, small structs. Use `.environment(model)` with `@Environment(Model.self)` for `@Observable` stores that hold app data and methods." },

    { t: "h", text: "API by API" },
    {
      t: "map",
      rows: [
        ["zustand `create(...)`, or Context + `useReducer`", "`@Observable final class Store`", "Stored properties are the state. Methods are the actions."],
        ["`set({ x: newValue })`", "`x = newValue` inside a method", "Change the property directly."],
        ["create the store once", "`@State private var store = Store()`", "In the `App` or the root view."],
        ["pass the store as a prop", "`let store: Store`", "No `@Binding` needed. A class is a reference."],
        ["`<Ctx.Provider value={store}>`", "`.environment(store)`", "Every view inside can read it."],
        ["`useContext(Ctx)`", "`@Environment(Store.self) private var store`", "Found by type. Crashes if missing."],
        ["`value` + setter action for a field", "`@Bindable`, then `$store.field`", "Works with `TextField`, `Toggle` and every control."],
        ["selectors `useStore((s) => s.x)`", "nothing", "SwiftUI tracks each property that `body` reads."],
        ["`React.memo` against store updates", "nothing", "Views that do not read a property do not redraw."],
        ["`createContext(defaultValue)`", "`@Entry var name = defaultValue`", "Inside `extension EnvironmentValues`."],
        ["`useColorScheme()`", "`@Environment(\\.colorScheme)`", "`.light` or `.dark`."],
        ["`router.back()`", "`@Environment(\\.dismiss)`", "Call it: `dismiss()`."],
        ["`Linking.openURL(url)`", "`@Environment(\\.openURL)`", "Call it: `openURL(url)`."],
        ["`useWindowDimensions()` breakpoints", "`@Environment(\\.horizontalSizeClass)`", "`.compact` or `.regular`."]
      ]
    },
    { t: "h3", text: "Old code you will see: ObservableObject" },
    { t: "p", text: "Before iOS 17, SwiftUI used `ObservableObject`. Many tutorials and existing apps still use it, so you should be able to read it. Write `@Observable` in new code." },
    {
      t: "code",
      file: "OldCartStore.swift",
      check: "ios",
      legacy: true,
      code: `import SwiftUI
import Combine

// Old style. Do not write this in new code.
final class OldCartStore: ObservableObject {
    @Published var lines: [String] = []
}

struct OldShopView: View {
    @StateObject private var cart = OldCartStore()

    var body: some View {
        OldCartBadge()
            .environmentObject(cart)
    }
}

struct OldCartBadge: View {
    @EnvironmentObject var cart: OldCartStore

    var body: some View {
        Text("\\(cart.lines.count)")
    }
}`,
      note: "The old style also needs `import Combine`, and every `@Published` change redraws every view that watches the object, even views that do not read that property."
    },
    {
      t: "table",
      head: ["Old code", "New code"],
      rows: [
        ["`class Store: ObservableObject`", "`@Observable class Store`"],
        ["`@Published var x`", "`var x`"],
        ["`@StateObject private var store = Store()`", "`@State private var store = Store()`"],
        ["`@ObservedObject var store: Store`", "`let store: Store`, or `@Bindable var store: Store` if you need `$`"],
        ["`@EnvironmentObject var store: Store`", "`@Environment(Store.self) private var store`"],
        ["`.environmentObject(store)`", "`.environment(store)`"]
      ]
    },
    { t: "warn", title: "A missing .environment crashes the app", text: "If a view reads `@Environment(CartStore.self)` and no view above it called `.environment(cart)`, the app stops with a fatal error when that view appears. This happens most often in `#Preview`. Add `.environment(CartStore())` to every preview that needs the store.\n\nIf a store is truly optional, declare it as optional: `@Environment(CartStore.self) private var cart: CartStore?`. Then it is `nil` when it is missing." },
    { t: "warn", title: "One store, not one per screen", text: "If two screens each write `@State private var cart = CartStore()`, they get two different carts. Items added on one screen never appear on the other. Create the store once, high in the tree, and share it." },

    {
      t: "exercise",
      title: "A favourites store",
      prompt: "Make an `@Observable` class `Favorites` with a `Set<String>` of recipe names and a method `toggle(_ name: String)`.\n\nMake a `RecipesView` that owns a `Favorites` with `@State` and puts it in the environment. It lists three recipes. Each row is a `RecipeRow` that reads `Favorites` from the environment and has a heart button. The heart is filled (`heart.fill`) when the recipe is a favourite. The navigation title shows the number of favourites, for example *Recipes (2)*.",
      hint: "`Set` has `contains`, `insert` and `remove`. The rows do not take the store as a parameter: use `@Environment(Favorites.self)`.",
      solution: `@Observable
final class Favorites {
    var names: Set<String> = []

    func toggle(_ name: String) {
        if names.contains(name) {
            names.remove(name)
        } else {
            names.insert(name)
        }
    }
}

struct RecipeRow: View {
    let name: String
    @Environment(Favorites.self) private var favorites

    var body: some View {
        HStack {
            Text(name)
            Spacer()
            Button {
                favorites.toggle(name)
            } label: {
                Image(systemName: favorites.names.contains(name) ? "heart.fill" : "heart")
                    .foregroundStyle(.pink)
            }
            .buttonStyle(.plain)
        }
    }
}

struct RecipesView: View {
    @State private var favorites = Favorites()
    private let recipes = ["Pancakes", "Tomato soup", "Lemon cake"]

    var body: some View {
        NavigationStack {
            List(recipes, id: \\.self) { recipe in
                RecipeRow(name: recipe)
            }
            .navigationTitle("Recipes (\\(favorites.names.count))")
        }
        .environment(favorites)
    }
}

#Preview {
    RecipesView()
}`,
      check: "ios",
      explain: "`RecipesView` owns the store and provides it. Each `RecipeRow` reads `names`, so all rows and the title redraw when a heart is tapped. `toggle` is the only place that changes the data."
    },
    {
      t: "quiz",
      q: "A `CartStore` has `lines` and `promoCode`. `CartBadge` reads only `cart.count`, which reads `lines`. The user types in the promo code field. Does `CartBadge` redraw?",
      options: ["Yes, every view that uses the store redraws", "No, because its `body` never reads `promoCode`", "Only if you add a selector", "Only if `CartBadge` uses `@Bindable`"],
      answer: 1,
      why: "SwiftUI tracks the properties each `body` reads. `CartBadge` reads `lines` (through `count`), not `promoCode`, so typing a code does not redraw it."
    },
    {
      t: "quiz",
      q: "A view has `@Environment(CartStore.self) private var cart`. You need `$cart.promoCode` for a `TextField`. What do you add?",
      options: ["`@Binding var cart: CartStore`", "`@Bindable var cart = cart` as the first line of `body`", "`@State private var cart = CartStore()`", "`.environment(cart)` on the `TextField`"],
      answer: 1,
      why: "`@Bindable` turns an `@Observable` object into something that can make bindings with `$`. `@State` would create a second, separate store."
    }
  ]
});

GUIDE.add({
  id: "effects",
  section: "state",
  order: 3,
  title: "useEffect → .task & .onChange",
  navTitle: "useEffect → .task & .onChange",
  rn: ["useEffect", "cleanup function", "dependency array", "setTimeout", "setInterval", "AppState", "useFocusEffect"],
  swift: [".task", ".task(id:)", ".onAppear", ".onDisappear", ".onChange(of:)", "Task.sleep", "TimelineView", "scenePhase"],
  summary: "SwiftUI has no single `useEffect`. You run async work with `.task`, react to a changed value with `.task(id:)` or `.onChange(of:)`, and clean up with automatic task cancellation or `.onDisappear`. This page also covers debouncing, timers and the app going to the background.",
  minutes: 24,
  blocks: [
    { t: "h", text: "Effects become modifiers" },
    { t: "p", text: "In React, `useEffect` runs code after a render: to load data, start a timer or subscribe to something. One hook does all of these jobs, and the dependency array decides when it runs again.\n\nSwiftUI splits this job into a few **modifiers** that you attach to a view. The most common one is `.task`. It runs async code when the view appears, so you can use `await` directly inside it. When the view disappears, SwiftUI cancels the task for you." },
    {
      t: "compare",
      title: "Load data when the screen opens",
      rnFile: "ForecastScreen.tsx",
      swiftFile: "ForecastView.swift",
      rn: `type Day = { name: string; high: number };

export default function ForecastScreen() {
  const [days, setDays] = useState<Day[]>([]);

  useEffect(() => {
    loadForecast().then(setDays);
  }, []);

  return (
    <FlatList
      data={days}
      keyExtractor={(d) => d.name}
      renderItem={({ item }) => <Row label={item.name} value={\`\${item.high}°\`} />}
    />
  );
}`,
      swift: `struct Day: Identifiable {
    let id = UUID()
    let name: String
    let high: Int
}

enum WeatherService {
    // Stands in for a real network call
    static func forecast() async -> [Day] {
        try? await Task.sleep(for: .seconds(1))
        return [
            Day(name: "Monday", high: 21),
            Day(name: "Tuesday", high: 18),
            Day(name: "Wednesday", high: 15)
        ]
    }
}

struct ForecastView: View {
    @State private var days: [Day] = []

    var body: some View {
        List(days) { day in
            LabeledContent(day.name, value: "\\(day.high)°")
        }
        .task {
            days = await WeatherService.forecast()
        }
    }
}

#Preview {
    ForecastView()
}`,
      check: "ios",
      note: "SwiftUI starts `.task` on the main actor (the main thread), so you can set `@State` right after the `await`. For real network code, see [fetch → URLSession](#networking)."
    },
    {
      t: "preview",
      height: 360,
      html: `<div class="ios-list" style="padding-top:12px">
  <div class="ios-group">
    <div class="ios-row"><span class="label">Monday</span><span class="value">21°</span></div>
    <div class="ios-row"><span class="label">Tuesday</span><span class="value">18°</span></div>
    <div class="ios-row"><span class="label">Wednesday</span><span class="value">15°</span></div>
  </div>
</div>`,
      caption: "The list after the task has finished. Before that, `days` is empty and the list has no rows."
    },
    { t: "rn", title: ".task follows the screen, not the mount", text: "`useEffect(..., [])` runs once, when the component mounts. `.task` and `.onAppear` run each time the view *appears*. Most of the time that is the same moment. But a screen can appear more than once while it stays alive: when the user goes back to it in a navigation stack, or switches back to its tab. Then SwiftUI starts the task again. In this way it is closer to `useFocusEffect` from expo-router.\n\nIf the data should load only once, check first, for example `if days.isEmpty { ... }`, or load it in a store that lives longer than the screen. See [Context & stores → @Observable](#shared-state)." },
    {
      t: "table",
      head: ["", "`.task { }`", "`.onAppear { }`"],
      rows: [
        ["The code inside", "async: you can use `await`", "synchronous only"],
        ["When the view disappears", "SwiftUI cancels the task", "nothing happens"],
        ["Good for", "loading data, loops, waiting", "quick work, like logging a screen view"]
      ]
    },

    { t: "h", text: "Cleanup and cancellation" },
    { t: "p", text: "In React, the function you return from `useEffect` is the cleanup. It runs when the component unmounts, and before the effect runs again.\n\nIn SwiftUI, a `.task` often needs no cleanup at all. When the view disappears, SwiftUI **cancels** the task. Cancelling asks the task to stop. Swift's own async functions listen for that request: `Task.sleep` stops waiting early and throws an error, and `URLSession` stops the download. Your own loops check `Task.isCancelled`.\n\nFor cleanup that is not about a task, like saving which screen the user saw last, use `.onDisappear`." },
    {
      t: "compare",
      title: "Poll an order every 10 seconds",
      rnFile: "OrderStatusScreen.tsx",
      swiftFile: "OrderStatusView.swift",
      rn: `export function OrderStatusScreen({ orderId }: { orderId: string }) {
  const [status, setStatus] = useState("Checking...");

  useEffect(() => {
    const refresh = async () => setStatus(await fetchStatus(orderId));
    refresh();
    const timer = setInterval(refresh, 10_000);

    return () => {
      clearInterval(timer); // cleanup
      AsyncStorage.setItem("lastViewedOrder", orderId);
    };
  }, [orderId]);

  return <Text style={styles.status}>{status}</Text>;
}`,
      swift: `enum OrderService {
    // Stands in for a real network call
    static func status(for orderID: String) async -> String {
        try? await Task.sleep(for: .milliseconds(300))
        return "On the way"
    }
}

struct OrderStatusView: View {
    let orderID: String
    @State private var status = "Checking..."

    var body: some View {
        Text(status)
            .font(.title2)
            .task(id: orderID) {
                // No cleanup code. When the view disappears, SwiftUI
                // cancels the task, the sleep ends early, and the loop stops.
                while !Task.isCancelled {
                    status = await OrderService.status(for: orderID)
                    try? await Task.sleep(for: .seconds(10))
                }
            }
            .onDisappear {
                UserDefaults.standard.set(orderID, forKey: "lastViewedOrder")
            }
    }
}

#Preview {
    OrderStatusView(orderID: "A-1042")
}`,
      check: "ios",
      note: "`.task(id: orderID)` does the job of the `[orderId]` dependency array. The next section explains it."
    },
    { t: "warn", title: "Cancellation is a request, not a stop", text: "SwiftUI cannot force your code to stop. A loop that never awaits anything that checks for cancellation, and never checks `Task.isCancelled` itself, keeps running after the view is gone. Give every long loop a way to notice that it was cancelled." },

    { t: "h", text: "Dependency arrays: .task(id:) and .onChange(of:)" },
    { t: "p", text: "A dependency array tells React to run the effect again when a value changes. SwiftUI has two tools for this job.\n\n`.task(id: value)` is for **async work**. It starts when the view appears. When `value` changes, SwiftUI cancels the running task and starts a new one. This is `useEffect(..., [value])` with the cleanup already done for you.\n\n`.onChange(of: value)` is for **quick, synchronous reactions**. Its closure receives the old value and the new value. It does not run when the view first appears, unless you add `initial: true`." },
    {
      t: "compare",
      title: "Reload when the user changes",
      rnFile: "OrdersList.tsx",
      swiftFile: "OrdersList.swift",
      rn: `export function OrdersList({ userId }: { userId: string }) {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    let ignore = false;
    loadOrders(userId).then((result) => {
      if (!ignore) setOrders(result); // skip a late answer for the old user
    });
    return () => {
      ignore = true;
    };
  }, [userId]);

  return <FlatList data={orders} renderItem={({ item }) => <OrderRow order={item} />} />;
}`,
      swift: `struct Order: Identifiable {
    let id: Int
    let title: String
}

enum OrderService {
    // Stands in for a real network call
    static func orders(for userID: String) async -> [Order] {
        try? await Task.sleep(for: .milliseconds(500))
        return [Order(id: 1, title: "First order of \\(userID)")]
    }
}

struct OrdersList: View {
    let userID: String
    @State private var orders: [Order] = []

    var body: some View {
        List(orders) { order in
            Text(order.title)
        }
        .task(id: userID) {
            let result = await OrderService.orders(for: userID)
            guard !Task.isCancelled else { return }   // skip a late answer
            orders = result
        }
    }
}

#Preview {
    OrdersList(userID: "ada")
}`,
      check: "ios",
      note: "`guard !Task.isCancelled` replaces the `ignore` flag. If `userID` changes while the old request runs, the old task is cancelled, and its result is thrown away instead of replacing the new list. The `id` value must be `Equatable`, which means Swift can compare it with `==`."
    },
    { t: "p", text: "For synchronous reactions, use `.onChange(of:)`. Because it gives you the old value too, you do not need a `useRef` to remember the previous value." },
    {
      t: "compare",
      title: "React to a new sort order",
      rnFile: "SortPicker.tsx",
      swiftFile: "SortPicker.swift",
      rn: `export function SortPicker() {
  const [sort, setSort] = useState<Sort>("Newest");
  const previous = useRef(sort);

  useEffect(() => {
    if (previous.current !== sort) {
      console.log(\`Sort changed from \${previous.current} to \${sort}\`);
      Haptics.selectionAsync();
    }
    previous.current = sort;
  }, [sort]);

  return <SegmentedControl values={SORTS} /* ... */ />;
}`,
      swift: `enum SortOrder: String, CaseIterable {
    case newest = "Newest"
    case price = "Price"
}

struct SortPicker: View {
    @State private var sort = SortOrder.newest

    var body: some View {
        Picker("Sort", selection: $sort) {
            ForEach(SortOrder.allCases, id: \\.self) { option in
                Text(option.rawValue).tag(option)
            }
        }
        .pickerStyle(.segmented)
        .onChange(of: sort) { oldValue, newValue in
            print("Sort changed from \\(oldValue.rawValue) to \\(newValue.rawValue)")
        }
        .sensoryFeedback(.selection, trigger: sort)
    }
}

#Preview {
    SortPicker()
}`,
      check: "ios",
      note: "`.sensoryFeedback` plays a haptic each time its `trigger` value changes, so it replaces `Haptics.selectionAsync()`. See [Camera, photos, location & haptics](#device-apis)."
    },
    { t: "p", text: "A React effect always runs once after the first render too. When you need that behaviour, add `initial: true`. A good example is keeping the screen awake on a recipe screen: the setting must apply when the screen opens and each time the toggle changes." },
    {
      t: "compare",
      title: "Run on appear and on every change",
      rnFile: "RecipeSteps.tsx",
      swiftFile: "RecipeStepsView.swift",
      rn: `import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";

export function RecipeSteps() {
  const [keepScreenOn, setKeepScreenOn] = useState(true);

  useEffect(() => {
    if (keepScreenOn) activateKeepAwakeAsync();
    else deactivateKeepAwake();
    return () => deactivateKeepAwake();
  }, [keepScreenOn]); // also runs after the first render

  return <Switch value={keepScreenOn} onValueChange={setKeepScreenOn} />;
}`,
      swift: `struct RecipeStepsView: View {
    @State private var keepScreenOn = true

    var body: some View {
        Form {
            Toggle("Keep screen on", isOn: $keepScreenOn)
        }
        .onChange(of: keepScreenOn, initial: true) { _, newValue in
            UIApplication.shared.isIdleTimerDisabled = newValue
        }
        .onDisappear {
            UIApplication.shared.isIdleTimerDisabled = false
        }
    }
}

#Preview {
    RecipeStepsView()
}`,
      check: "ios",
      note: "`_` means \"I do not need this parameter\". Here it is the old value."
    },

    { t: "h", text: "A real screen: loading, loaded, failed" },
    { t: "p", text: "Real data can fail to load. A clear way to model this is one `enum` with a case for each phase of the screen. `.task` calls a `load()` function, and `body` uses `switch` to draw the right view for the current phase." },
    {
      t: "code",
      file: "ForecastScreen.swift",
      check: "ios",
      code: `struct Day: Identifiable {
    let id = UUID()
    let name: String
    let high: Int
    let symbol: String
}

enum WeatherService {
    // Stands in for a real network call that can fail
    static func forecast() async throws -> [Day] {
        try await Task.sleep(for: .seconds(1))
        return [
            Day(name: "Today", high: 21, symbol: "sun.max"),
            Day(name: "Tuesday", high: 18, symbol: "cloud"),
            Day(name: "Wednesday", high: 15, symbol: "drop")
        ]
    }
}

struct ForecastScreen: View {
    enum Phase {
        case loading
        case loaded([Day])
        case failed
    }

    @State private var phase = Phase.loading

    var body: some View {
        NavigationStack {
            Group {
                switch phase {
                case .loading:
                    ProgressView("Loading forecast")
                case .loaded(let days):
                    List(days) { day in
                        LabeledContent {
                            Text("\\(day.high)°")
                        } label: {
                            Label(day.name, systemImage: day.symbol)
                        }
                    }
                case .failed:
                    ContentUnavailableView {
                        Label("No forecast", systemImage: "exclamationmark.triangle")
                    } description: {
                        Text("Check your connection and try again.")
                    } actions: {
                        Button("Try again") {
                            Task { await load() }
                        }
                    }
                }
            }
            .navigationTitle("Forecast")
        }
        .task {
            await load()
        }
    }

    private func load() async {
        phase = .loading
        do {
            phase = .loaded(try await WeatherService.forecast())
        } catch is CancellationError {
            // The screen went away while loading. Show nothing new.
        } catch {
            phase = .failed
        }
    }
}

#Preview {
    ForecastScreen()
}`,
      note: "`Task { await load() }` starts async work from a button, which cannot `await` by itself. `URLSession` reports cancellation as `URLError.cancelled` instead of `CancellationError`, so real network code checks for that too."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-seg" data-bind="phase"><button aria-pressed="true" data-value="loading">.loading</button><button data-value="loaded">.loaded</button><button data-value="failed">.failed</button></div>
<div data-case="phase:loading"><div class="vstack" style="--gap:10px;padding:48px 0"><span class="ios-progress"></span><span class="secondary">Loading forecast</span></div></div>
<div data-case="phase:loaded" hidden><div class="ios-group">
  <div class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="sun.max"></i>Today</span></span><span class="value">21°</span></div>
  <div class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="cloud"></i>Tuesday</span></span><span class="value">18°</span></div>
  <div class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="drop"></i>Wednesday</span></span><span class="value">15°</span></div>
</div></div>
<div data-case="phase:failed" hidden><div class="ios-empty"><i class="sym" data-s="exclamationmark.triangle"></i><b>No forecast</b><span>Check your connection and try again.</span><button class="ios-btn bordered">Try again</button></div></div>`,
      caption: "Pick a phase to see what `body` draws for it. In the app, `load()` moves from `.loading` to `.loaded` or `.failed`."
    },
    { t: "rn", title: "One state value instead of three", text: "In React you often keep `isLoading`, `error` and `data` in three `useState` calls, and they can disagree, for example loading and failed at the same time. A Swift `enum` with *associated values* (values stored inside a case, like the days in `.loaded`) holds exactly one phase at a time. See [Enums & pattern matching](#swift-enums) and [Loading, empty & error states](#loading)." },

    { t: "h", text: "A debounced search" },
    { t: "p", text: "A search field should not send a request for every key press. You wait until the user stops typing for a moment. This is called *debouncing*. In React you start a `setTimeout` in an effect and clear it in the cleanup.\n\nIn SwiftUI, `.task(id: query)` already cancels the old task when `query` changes. So you only need to sleep first. If the user types again during the sleep, the sleep ends early, and the task returns without searching." },
    {
      t: "compare",
      title: "Search 300 ms after the last key press",
      rnFile: "CitySearch.tsx",
      swiftFile: "CitySearchView.swift",
      rn: `export default function CitySearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<string[]>([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    let ignore = false;
    const timer = setTimeout(async () => {
      const found = await searchCities(query);
      if (!ignore) setResults(found);
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <View style={{ flex: 1 }}>
      <TextInput value={query} onChangeText={setQuery} placeholder="City" />
      <FlatList data={results} renderItem={({ item }) => <Text>{item}</Text>} />
    </View>
  );
}`,
      swift: `enum CityService {
    static let all = ["Lagos", "Lima", "Lisbon", "London", "Lyon", "Madrid"]

    // Stands in for a real network call
    static func search(_ text: String) async -> [String] {
        try? await Task.sleep(for: .milliseconds(200))
        return all.filter { $0.localizedStandardContains(text) }
    }
}

struct CitySearchView: View {
    @State private var query = ""
    @State private var results: [String] = []

    var body: some View {
        NavigationStack {
            List(results, id: \\.self) { city in
                Text(city)
            }
            .navigationTitle("Cities")
            .searchable(text: $query, prompt: "City")
            .task(id: query) {
                guard !query.isEmpty else {
                    results = []
                    return
                }
                // If the user types again, this task is cancelled
                // and the sleep ends early.
                try? await Task.sleep(for: .milliseconds(300))
                guard !Task.isCancelled else { return }

                let found = await CityService.search(query)
                guard !Task.isCancelled else { return }
                results = found
            }
        }
    }
}

#Preview {
    CitySearchView()
}`,
      check: "ios",
      note: "`.searchable` adds the standard iOS search field to the navigation bar. For other text fields, see [TextInput → TextField](#text-input)."
    },
    {
      t: "table",
      head: ["Time", "The user types", "What happens"],
      rows: [
        ["0 ms", "`L`", "`query` changes. A new task starts and sleeps for 300 ms."],
        ["150 ms", "`Li`", "`query` changes again. SwiftUI cancels the first task: its sleep ends early and it returns. A second task starts sleeping."],
        ["280 ms", "`Lis`", "The same happens again. A third task starts sleeping."],
        ["580 ms", "nothing", "The third task wakes up and searches for `Lis`. Only one search was sent."]
      ]
    },
    { t: "rn", title: "No timer to clear", text: "`Task.sleep` does the job of `setTimeout`, and cancellation does the job of `clearTimeout`. Because `.task(id:)` cancels the old task for you, the debounce needs no cleanup code. The two `guard` lines replace the `ignore` flag." },

    { t: "h", text: "Timers" },
    { t: "p", text: "In React Native you use `setInterval` for anything that repeats. In SwiftUI you choose between two tools.\n\nIf your **logic** must run on a schedule, write a loop with `Task.sleep` inside `.task`. Cancellation stops it, so you never call `clearInterval`. If only the **screen** must change over time, like a clock, use `TimelineView`. It redraws its content on a schedule and needs no state at all." },
    {
      t: "compare",
      title: "A \"Resend code\" countdown",
      rnFile: "ResendCodeButton.tsx",
      swiftFile: "ResendCodeButton.swift",
      rn: `export function ResendCodeButton() {
  const [seconds, setSeconds] = useState(30);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setSeconds(30);
    const timer = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(timer);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [attempt]);

  return (
    <Button
      title={seconds > 0 ? \`Resend code in \${seconds} s\` : "Resend code"}
      disabled={seconds > 0}
      onPress={() => setAttempt((a) => a + 1)}
    />
  );
}`,
      swift: `struct ResendCodeButton: View {
    @State private var seconds = 30
    @State private var attempt = 0

    var body: some View {
        Button(seconds > 0 ? "Resend code in \\(seconds) s" : "Resend code") {
            attempt += 1   // sends again and restarts the countdown below
        }
        .disabled(seconds > 0)
        .task(id: attempt) {
            seconds = 30
            while seconds > 0 {
                try? await Task.sleep(for: .seconds(1))
                guard !Task.isCancelled else { return }
                seconds -= 1
            }
        }
    }
}

#Preview {
    ResendCodeButton()
}`,
      check: "ios"
    },
    {
      t: "code",
      file: "ClockView.swift",
      check: "view",
      ctx: "    @State private var deadline = Date.now.addingTimeInterval(5 * 60)",
      code: `        VStack(spacing: 12) {
            // Redraws this part once per second. No state, no task.
            TimelineView(.periodic(from: .now, by: 1)) { context in
                Text(context.date, format: .dateTime.hour().minute().second())
                    .font(.largeTitle.monospacedDigit())
            }

            // Text can count by itself: it shows the time left until deadline
            Text(deadline, style: .timer)
                .font(.title)
        }`,
      note: "`deadline` is `@State` so that it is created once. A plain `let deadline = Date.now...` would get a new value each time SwiftUI re-creates the view struct."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="vstack" style="--gap:12px">
  <span class="t-large-title" style="font-variant-numeric:tabular-nums">9:41:07</span>
  <span class="t-title" style="font-variant-numeric:tabular-nums">4:53</span>
</div>
<div class="divider"></div>
<div class="hstack" style="justify-content:center"><button class="ios-btn disabled">Resend code in 27 s</button></div>`,
      caption: "A still picture of the clock, the timer and the countdown button. In the app, all three change every second."
    },
    { t: "tip", title: "Old code: Timer.publish", text: "Older code often uses `Timer.publish(every: 1, on: .main, in: .common).autoconnect()` with `.onReceive`. It still works, but it needs Combine. A `.task` loop or a `TimelineView` is shorter and stops by itself." },

    { t: "h", text: "Foreground and background: scenePhase" },
    { t: "p", text: "In React Native you listen to `AppState` to know when the app goes to the background or comes back. In SwiftUI you read `\\.scenePhase` from the environment and watch it with `.onChange(of:)`." },
    {
      t: "compare",
      title: "Save a draft when the app goes to the background",
      rnFile: "NotesScreen.tsx",
      swiftFile: "NotesView.swift",
      rn: `export default function NotesScreen() {
  const [draft, setDraft] = useState("");
  const draftRef = useRef(draft);
  draftRef.current = draft; // the listener below would see an old draft otherwise

  useEffect(() => {
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "background") AsyncStorage.setItem("draft", draftRef.current);
      if (next === "active") console.log("Back in the app: refresh here");
    });
    return () => sub.remove();
  }, []);

  return <TextInput multiline value={draft} onChangeText={setDraft} style={styles.editor} />;
}`,
      swift: `struct NotesView: View {
    @Environment(\\.scenePhase) private var scenePhase
    @State private var draft = ""

    var body: some View {
        TextEditor(text: $draft)
            .padding()
            .onChange(of: scenePhase) { _, newPhase in
                if newPhase == .background {
                    UserDefaults.standard.set(draft, forKey: "draft")
                }
                if newPhase == .active {
                    print("Back in the app: refresh here")
                }
            }
    }
}

#Preview {
    NotesView()
}`,
      check: "ios",
      note: "There is no listener to remove and no ref. The closure always reads the current `draft`."
    },
    {
      t: "table",
      head: ["`scenePhase`", "Meaning", "`AppState`"],
      rows: [
        ["`.active`", "On screen and receiving touches.", "`\"active\"`"],
        ["`.inactive`", "Visible but not receiving touches, for example while the app switcher is open.", "`\"inactive\"`"],
        ["`.background`", "Not visible. Save work here, because iOS can suspend or close the app soon after.", "`\"background\"`"]
      ]
    },
    { t: "tip", title: "Where to watch it", text: "In a view, `scenePhase` tells you about the scene (the app window) that contains the view. Read it in your `App` struct to react for the whole app, for example to save all data when the app goes to the background." },

    { t: "h", text: "Hook by hook" },
    {
      t: "map",
      rows: [
        ["`useEffect(fn, [])` with async work", "`.task { }`", "Can run again when the view appears again."],
        ["`useEffect(fn, [])` with quick sync work", "`.onAppear { }`", "No `await` inside."],
        ["`useFocusEffect` (expo-router)", "`.onAppear { }` or `.task { }`", "Both run each time the screen appears."],
        ["the cleanup function", "automatic cancellation, or `.onDisappear { }`", "Loops must check `Task.isCancelled`."],
        ["`useEffect(fn, [id])` with async work", "`.task(id: id) { }`", "Cancels the old task, starts a new one."],
        ["`useEffect(fn, [value])` with sync work", "`.onChange(of: value) { old, new in }`", "Does not run on appear."],
        ["the same, and also after the first render", "`.onChange(of: value, initial: true)`", "Runs on appear and on every change."],
        ["`usePrevious` / a ref with the old value", "the `oldValue` parameter", "`.onChange` gives you both values."],
        ["the `ignore` flag for late results", "`guard !Task.isCancelled else { return }`", "Put it after each `await`."],
        ["`setTimeout(fn, 300)`", "`try await Task.sleep(for: .milliseconds(300))`", "Inside a task."],
        ["`setInterval` for logic", "a `while` loop with `Task.sleep` in `.task`", "Stops when the view disappears."],
        ["`setInterval` for a clock", "`TimelineView(.periodic(from: .now, by: 1))`", "Or `Text(date, style: .timer)`."],
        ["`AppState.addEventListener`", "`@Environment(\\.scenePhase)` + `.onChange`", "No listener to remove."]
      ]
    },
    { t: "h3", text: "Common mistakes" },
    { t: "warn", title: "Do not do work in body", text: "`body` can run many times per second: after each state change, on rotation, during animations. Never start a network call, write a file or change state inside `body`. If you change `@State` while `body` runs, Xcode shows a runtime warning: *Modifying state during view update, this will cause undefined behavior.*\n\nPut work in `.task`, `.onChange` or a button action. `body` should only describe the screen." },
    { t: "warn", title: "Infinite update loops", text: "A loop happens when a reaction changes the value that triggers it. For example, `.task(id: page) { page += 1 }` starts again after every run, forever. Two `.onChange` modifiers that each change the other's value do the same. React has the same problem when an effect sets a value that is in its own dependency array.\n\nA reaction may change its own trigger only if the second run changes nothing. Cutting a text to 20 characters inside `.onChange(of: text)` is safe: the second time, the text is already short enough, so nothing changes and the loop ends." },

    {
      t: "exercise",
      title: "Save a draft after a pause",
      prompt: "Make a `DraftEditor` with a `TextEditor`. One second after the user stops typing, save the text to `UserDefaults` under the key `draft`, and show *Saved at* with the time under the editor. Do not save an empty text.",
      hint: "This is a debounce. Use `.task(id: draft)`, sleep for one second, then check `Task.isCancelled`. Keep the save time in `@State private var savedAt: Date?`.",
      solution: `struct DraftEditor: View {
    @State private var draft = ""
    @State private var savedAt: Date?

    var body: some View {
        VStack(alignment: .leading) {
            TextEditor(text: $draft)
                .frame(height: 200)
            if let savedAt {
                Text("Saved at \\(savedAt, format: .dateTime.hour().minute().second())")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
        }
        .padding()
        .task(id: draft) {
            guard !draft.isEmpty else { return }
            try? await Task.sleep(for: .seconds(1))
            guard !Task.isCancelled else { return }
            UserDefaults.standard.set(draft, forKey: "draft")
            savedAt = .now
        }
    }
}

#Preview {
    DraftEditor()
}`,
      check: "ios",
      explain: "Every key press changes `draft`, so SwiftUI cancels the waiting task and starts a new one. Only the task that sleeps a full second without a new key press reaches the save."
    },
    {
      t: "exercise",
      title: "Load posts for the chosen user",
      prompt: "Make a `PostsView` with a picker of three user names in the toolbar and a list of posts. Each time the user changes, load that user's posts with a fake `PostService.posts(for:)` that sleeps for 400 ms. Show a `ProgressView` over the list while it loads. A late answer for an old user must never replace the list.",
      hint: "Use `.task(id: user)`. Set `isLoading` before the `await`, and check `Task.isCancelled` after it.",
      solution: `struct Post: Identifiable {
    let id: Int
    let title: String
}

enum PostService {
    static func posts(for user: String) async -> [Post] {
        try? await Task.sleep(for: .milliseconds(400))
        return (1...3).map { Post(id: $0, title: "Post \\($0) by \\(user)") }
    }
}

struct PostsView: View {
    private let users = ["Ada", "Grace", "Sam"]
    @State private var user = "Ada"
    @State private var posts: [Post] = []
    @State private var isLoading = false

    var body: some View {
        NavigationStack {
            List(posts) { post in
                Text(post.title)
            }
            .overlay {
                if isLoading {
                    ProgressView()
                }
            }
            .navigationTitle(user)
            .toolbar {
                Picker("User", selection: $user) {
                    ForEach(users, id: \\.self) { name in
                        Text(name)
                    }
                }
            }
            .task(id: user) {
                isLoading = true
                let result = await PostService.posts(for: user)
                guard !Task.isCancelled else { return }
                posts = result
                isLoading = false
            }
        }
    }
}

#Preview {
    PostsView()
}`,
      check: "ios",
      explain: "When the user changes, SwiftUI cancels the old task. Its `guard` stops it before it can write old posts. The new task sets `isLoading` again and finishes the job."
    },
    {
      t: "quiz",
      q: "Which modifier cancels the old async work and starts again each time `userID` changes?",
      options: ["`.onAppear { }`", "`.task(id: userID) { }`", "`.onChange(of: userID) { old, new in }`", "`.task { }`"],
      answer: 1,
      why: "`.task(id:)` restarts when its `id` changes and cancels the task that was running. `.onChange` runs synchronous code and does not cancel anything."
    },
    {
      t: "quiz",
      q: "A `.task` refreshes data in a `while !Task.isCancelled` loop with `try? await Task.sleep(for: .seconds(10))`. The user leaves the screen. What happens?",
      options: ["The loop runs until the app closes", "SwiftUI cancels the task, the sleep ends early, and the loop stops", "You must stop it yourself in `.onDisappear`", "The app crashes"],
      answer: 1,
      why: "SwiftUI cancels a view's task when the view disappears. `Task.sleep` notices the cancellation and ends at once, then the loop condition is false."
    }
  ]
});

GUIDE.add({
  id: "text-input",
  section: "inputs",
  order: 1,
  title: "TextInput → TextField",
  navTitle: "TextInput → TextField",
  rn: ["TextInput", "secureTextEntry", "multiline", "keyboardType", "returnKeyType", "ref.focus()", "KeyboardAvoidingView"],
  swift: ["TextField", "SecureField", "TextEditor", "@FocusState", ".onSubmit", ".submitLabel", ".keyboardType"],
  summary: "React Native's `TextInput` becomes `TextField`, `SecureField` or `TextEditor`. You bind the text with `$`, set the keyboard and autofill with modifiers, move focus with `@FocusState` instead of refs, and you never need a `KeyboardAvoidingView`.",
  minutes: 22,
  blocks: [
    { t: "h", text: "The basic text field" },
    { t: "p", text: "In React Native, a `TextInput` needs `value` to show the text and `onChangeText` to store each change. The `placeholder` prop sets the grey hint text.\n\nIn SwiftUI, `TextField` takes a title and a **binding** to a `String`: `text: $name`. A binding is a two-way connection to a piece of state. The title is shown as the placeholder, and VoiceOver reads it as the name of the field." },
    {
      t: "compare",
      title: "A name field",
      rnFile: "NameField.tsx",
      swiftFile: "NameField.swift",
      rn: `import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

export default function NameField() {
  const [name, setName] = useState("");

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        style={styles.input}
      />
      <Text>Hello, {name || "stranger"}!</Text>
    </View>
  );
}
// ...styles`,
      swift: `import SwiftUI

struct NameField: View {
    @State private var name = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            TextField("Your name", text: $name)
                .textFieldStyle(.roundedBorder)
            Text("Hello, \\(name.isEmpty ? "stranger" : name)!")
        }
        .padding()
    }
}

#Preview {
    NameField()
}`,
      check: "ios"
    },
    {
      t: "preview",
      frame: "bare",
      html: `<input class="ios-field rounded" placeholder="Your name" aria-label="Your name" data-bind="name">
<div>Hello, <span data-out="name" data-empty="stranger">stranger</span>!</div>`,
      caption: "Type your name. Each key press writes into `name` through the binding, and the `Text` below redraws."
    },
    { t: "rn", title: "One binding replaces value and onChangeText", text: "`$name` gives the field the current text and a way to write new text. You never write an `onChangeText` handler that calls a setter. If you need to run extra code when the text changes, watch it with `.onChange(of: name)`. See [useEffect → .task & .onChange](#effects)." },
    { t: "p", text: "If the hint text should be different from the field's name, add a `prompt`. iOS shows the prompt as the placeholder, and VoiceOver still uses the title." },
    {
      t: "code",
      check: "view",
      ctx: "    @State private var email = \"\"",
      code: `        Form {
            TextField("Email", text: $email, prompt: Text("name@example.com"))
        }`
    },

    { t: "h", text: "Styles: rounded, filled, or plain in a Form" },
    { t: "p", text: "A `TextField` has no border by default. Inside a `Form` or a `List` that is the correct iOS look, because the row already draws the background. Outside a form, a plain field looks like normal text, so give it a style. `.textFieldStyle(.roundedBorder)` draws the thin system border. For your own look, add padding and a background, as you would with `StyleSheet`." },
    {
      t: "compare",
      title: "Two field styles",
      rnFile: "FieldStyles.tsx",
      swiftFile: "FieldStyles.swift",
      rn: `export function FieldStyles() {
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");

  return (
    <View style={{ padding: 16, gap: 16 }}>
      <TextInput value={first} onChangeText={setFirst} placeholder="Rounded border" style={styles.bordered} />
      <TextInput value={second} onChangeText={setSecond} placeholder="Filled" style={styles.filled} />
    </View>
  );
}

const styles = StyleSheet.create({
  bordered: { borderWidth: StyleSheet.hairlineWidth, borderColor: "#c6c6c8", borderRadius: 8, padding: 10, fontSize: 17 },
  filled: { backgroundColor: "rgba(120,120,128,0.12)", borderRadius: 12, padding: 14, fontSize: 17 },
});`,
      swift: `struct FieldStyles: View {
    @State private var first = ""
    @State private var second = ""

    var body: some View {
        VStack(spacing: 16) {
            TextField("Rounded border", text: $first)
                .textFieldStyle(.roundedBorder)

            TextField("Filled", text: $second)
                .padding(14)
                .background(.fill.tertiary, in: .rect(cornerRadius: 12))
        }
        .padding()
    }
}

#Preview {
    FieldStyles()
}`,
      check: "ios",
      note: "`.fill.tertiary` is a light grey system fill. It changes for dark mode by itself."
    },
    { t: "p", text: "Inside a `Form`, leave the default plain style. To show a label next to a field, wrap the field in `LabeledContent`." },
    {
      t: "code",
      file: "AddressForm.swift",
      check: "view",
      ctx: "    @State private var street = \"\"\n    @State private var city = \"\"\n    @State private var postcode = \"\"",
      code: `        Form {
            Section("Delivery address") {
                TextField("Street", text: $street)
                TextField("City", text: $city)
                LabeledContent("Postcode") {
                    TextField("Required", text: $postcode)
                        .multilineTextAlignment(.trailing)
                }
            }
        }`
    },
    {
      t: "preview",
      frame: "bare",
      html: `<input class="ios-field rounded" placeholder="Rounded border" aria-label="Rounded border">
<input class="ios-field filled" placeholder="Filled" aria-label="Filled">
<div>
  <div class="ios-header" style="padding-top:4px">Delivery address</div>
  <div class="ios-group r10">
    <div class="ios-row"><input class="ios-field" placeholder="Street" aria-label="Street"></div>
    <div class="ios-row"><input class="ios-field" placeholder="City" aria-label="City"></div>
    <div class="ios-row"><span class="label">Postcode</span><input class="ios-field" placeholder="Required" aria-label="Postcode" style="flex:1;text-align:right"></div>
  </div>
</div>`,
      caption: "Top: `.roundedBorder` and the filled style. Bottom: plain fields inside a `Form`, and a `LabeledContent` row."
    },

    { t: "h", text: "Passwords and multi-line text" },
    { t: "p", text: "React Native uses one `TextInput` with props for every case. SwiftUI has a separate view for each job:" },
    {
      t: "list",
      items: [
        "`SecureField` hides the text with dots, like `secureTextEntry`.",
        "`TextField(..., axis: .vertical)` grows to more lines as the user types. `.lineLimit(2...5)` sets the smallest and the largest height in lines. After 5 lines, the field scrolls.",
        "`TextEditor` is a fixed-size area for long text, like a notes field. It has no placeholder."
      ]
    },
    {
      t: "compare",
      title: "Password, bio and notes",
      rnFile: "ProfileForm.tsx",
      swiftFile: "ProfileForm.swift",
      rn: `export function ProfileForm() {
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <ScrollView contentContainerStyle={styles.form}>
      <TextInput value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry />
      <TextInput value={bio} onChangeText={setBio} placeholder="Short bio" multiline style={{ maxHeight: 110 }} />
      <TextInput value={notes} onChangeText={setNotes} multiline style={{ minHeight: 140 }} />
    </ScrollView>
  );
}`,
      swift: `struct ProfileForm: View {
    @State private var password = ""
    @State private var bio = ""
    @State private var notes = ""

    var body: some View {
        Form {
            SecureField("Password", text: $password)

            // Grows from 2 to 5 lines, then scrolls
            TextField("Short bio", text: $bio, axis: .vertical)
                .lineLimit(2...5)

            // A fixed-size area for long text
            TextEditor(text: $notes)
                .frame(minHeight: 140)
        }
    }
}

#Preview {
    ProfileForm()
}`,
      check: "ios"
    },
    {
      t: "preview",
      height: 460,
      html: `<div class="ios-list" style="padding-top:12px">
  <div class="ios-group">
    <div class="ios-row"><input type="password" class="ios-field" placeholder="Password" aria-label="Password"></div>
    <div class="ios-row"><textarea class="ios-field" rows="2" placeholder="Short bio" aria-label="Short bio" style="min-height:44px"></textarea></div>
    <div class="ios-row"><textarea class="ios-field" aria-label="Notes" style="min-height:140px"></textarea></div>
  </div>
</div>`,
      caption: "Type in each row. The password shows dots. The last row is the `TextEditor`, which has no placeholder."
    },
    { t: "h3", text: "Show and hide the password" },
    {
      t: "code",
      file: "PasswordField.swift",
      check: "ios",
      code: `struct PasswordField: View {
    @Binding var password: String
    @State private var isVisible = false

    var body: some View {
        HStack {
            Group {
                if isVisible {
                    TextField("Password", text: $password)
                } else {
                    SecureField("Password", text: $password)
                }
            }
            .textContentType(.password)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()

            Button {
                isVisible.toggle()
            } label: {
                Image(systemName: isVisible ? "eye.slash" : "eye")
            }
            .buttonStyle(.plain)
            .foregroundStyle(.secondary)
            .accessibilityLabel(isVisible ? "Hide password" : "Show password")
        }
    }
}

#Preview {
    @Previewable @State var password = "secret"
    Form {
        PasswordField(password: $password)
    }
}`,
      note: "The `if` swaps two different views, so the field loses focus when the user taps the eye. This is the identity rule from [useState → @State](#state)."
    },

    { t: "h", text: "Keyboard, autofill and the return key" },
    { t: "p", text: "Each `TextInput` prop that controls the keyboard has a SwiftUI modifier. `.keyboardType` picks the keys. `.textContentType` tells iOS what the field holds, so it can offer *autofill*: saved emails, passwords or a one-time code from Messages above the keyboard. `.submitLabel` sets the text on the return key, and `.onSubmit` runs when the user presses it." },
    {
      t: "compare",
      title: "An email field",
      rnFile: "EmailField.tsx",
      swiftFile: "EmailField.swift",
      rn: `export function EmailField() {
  const [email, setEmail] = useState("");
  const send = () => console.log(\`Sending a link to \${email}\`);

  return (
    <TextInput
      value={email}
      onChangeText={setEmail}
      placeholder="Email"
      keyboardType="email-address"
      textContentType="emailAddress"
      autoComplete="email"
      autoCapitalize="none"
      autoCorrect={false}
      returnKeyType="send"
      onSubmitEditing={send}
    />
  );
}`,
      swift: `struct EmailField: View {
    @State private var email = ""

    var body: some View {
        Form {
            TextField("Email", text: $email)
                .keyboardType(.emailAddress)
                .textContentType(.emailAddress)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .submitLabel(.send)
                .onSubmit(send)
        }
    }

    private func send() {
        print("Sending a link to \\(email)")
    }
}

#Preview {
    EmailField()
}`,
      check: "ios",
      note: "`.onSubmit(send)` passes the function itself. It is the same as `.onSubmit { send() }`."
    },
    {
      t: "table",
      head: ["React Native", "SwiftUI"],
      rows: [
        ["`keyboardType=\"email-address\"`", "`.keyboardType(.emailAddress)`"],
        ["`keyboardType=\"number-pad\"`", "`.keyboardType(.numberPad)`"],
        ["`keyboardType=\"decimal-pad\"`", "`.keyboardType(.decimalPad)`"],
        ["`keyboardType=\"phone-pad\"`", "`.keyboardType(.phonePad)`"],
        ["`keyboardType=\"url\"`", "`.keyboardType(.URL)`"],
        ["`autoCapitalize=\"none\"`, `\"words\"`, `\"sentences\"`, `\"characters\"`", "`.textInputAutocapitalization(.never)`, `.words`, `.sentences`, `.characters`"],
        ["`textContentType=\"username\"`, `\"password\"`, `\"newPassword\"`", "`.textContentType(.username)`, `.password`, `.newPassword`"],
        ["`textContentType=\"oneTimeCode\"`", "`.textContentType(.oneTimeCode)`"],
        ["`returnKeyType=\"next\"`, `\"done\"`, `\"go\"`, `\"search\"`, `\"send\"`", "`.submitLabel(.next)`, `.done`, `.go`, `.search`, `.send`"]
      ]
    },
    { t: "tip", title: "Set it once for the whole form", text: "Some of these modifiers flow down to every field inside. `.autocorrectionDisabled()` on a `Form` turns autocorrection off for all its fields. `.onSubmit` on a `Form` runs when the user submits any field inside it." },
    { t: "warn", title: "An email keyboard is not enough", text: "`.keyboardType(.emailAddress)` only changes the keys. Add `.textInputAutocapitalization(.never)` and `.autocorrectionDisabled()` too. Without them, iOS can capitalise the first letter or \"correct\" the address into another word." },

    { t: "h", text: "Focus with @FocusState" },
    { t: "p", text: "In React Native you keep a ref for each input and call `ref.current?.focus()` to move the cursor.\n\nIn SwiftUI you keep **one value** for the whole form with `@FocusState`. Its type is usually an optional `enum` with one case per field. The value is the field that has the keyboard, or `nil` when no field has it. `.focused($focusedField, equals: .email)` connects a field to one case.\n\nIt works in both directions. Assign a case and the cursor moves to that field. Assign `nil` and the keyboard closes. When the user taps a field, SwiftUI updates the value for you." },
    {
      t: "compare",
      title: "A sign-in form",
      rnFile: "SignInScreen.tsx",
      swiftFile: "SignInView.swift",
      rn: `export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const passwordRef = useRef<TextInput>(null);

  const signIn = () => {
    Keyboard.dismiss();
    // ...send the form
  };

  return (
    <View style={styles.form}>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        autoFocus
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <TextInput
        ref={passwordRef}
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        secureTextEntry
        returnKeyType="go"
        onSubmitEditing={signIn}
      />
      <Button title="Sign in" onPress={signIn} />
    </View>
  );
}`,
      swift: `struct SignInView: View {
    enum Field {
        case email, password
    }

    @State private var email = ""
    @State private var password = ""
    @FocusState private var focusedField: Field?

    var body: some View {
        Form {
            TextField("Email", text: $email)
                .keyboardType(.emailAddress)
                .textContentType(.username)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .focused($focusedField, equals: .email)
                .submitLabel(.next)
                .onSubmit { focusedField = .password }   // like ref.focus()

            SecureField("Password", text: $password)
                .textContentType(.password)
                .focused($focusedField, equals: .password)
                .submitLabel(.go)
                .onSubmit(signIn)

            Button("Sign in", action: signIn)
        }
        .onAppear {
            focusedField = .email   // like autoFocus
        }
    }

    private func signIn() {
        focusedField = nil   // like Keyboard.dismiss()
        // ...send the form
    }
}

#Preview {
    SignInView()
}`,
      check: "ios",
      note: "`.textContentType(.username)` on the email field and `.password` on the password field tell iOS that this is a sign-in form, so it can offer saved passwords."
    },
    { t: "rn", title: "No refs, and onFocus becomes onChange", text: "You do not create a ref per input. To move focus, you assign a new value. To react when focus changes, like `onFocus` and `onBlur`, watch the focus value with `.onChange`. For a single field, a `Bool` is enough: `@FocusState private var isFocused: Bool` and `.focused($isFocused)`." },
    {
      t: "code",
      check: "view",
      ctx: "    @State private var query = \"\"\n    @FocusState private var isSearchFocused: Bool",
      code: `        TextField("Search", text: $query)
            .textFieldStyle(.roundedBorder)
            .focused($isSearchFocused)
            .onChange(of: isSearchFocused) { _, isFocused in
                print(isFocused ? "onFocus" : "onBlur")
            }`
    },

    { t: "h", text: "The keyboard: avoiding it and closing it" },
    { t: "p", text: "In React Native you wrap a form in `KeyboardAvoidingView`, or add a package, so that the keyboard does not cover the fields.\n\nIn SwiftUI you do not need anything. The keyboard is part of the *safe area*, which is the part of the screen that system UI can cover. SwiftUI keeps your content above it, and `Form`, `List` and `ScrollView` scroll the focused field into view.\n\nYou still decide how the keyboard goes away." },
    {
      t: "compare",
      title: "A form with a Done button above the keyboard",
      rnFile: "AddressScreen.tsx",
      swiftFile: "AddressView.swift",
      rn: `export default function AddressScreen() {
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView keyboardDismissMode="interactive">
        <TextInput placeholder="Street" style={styles.input} />
        <TextInput placeholder="City" style={styles.input} />
        <TextInput
          placeholder="Postcode"
          keyboardType="number-pad"
          inputAccessoryViewID="done-bar"
          style={styles.input}
        />
      </ScrollView>
      <InputAccessoryView nativeID="done-bar">
        <Button title="Done" onPress={() => Keyboard.dismiss()} />
      </InputAccessoryView>
    </KeyboardAvoidingView>
  );
}`,
      swift: `struct AddressView: View {
    enum Field {
        case street, city, postcode
    }

    @State private var street = ""
    @State private var city = ""
    @State private var postcode = ""
    @FocusState private var focusedField: Field?

    var body: some View {
        NavigationStack {
            Form {
                TextField("Street", text: $street)
                    .focused($focusedField, equals: .street)
                TextField("City", text: $city)
                    .focused($focusedField, equals: .city)
                TextField("Postcode", text: $postcode)
                    .keyboardType(.numberPad)
                    .focused($focusedField, equals: .postcode)
            }
            .scrollDismissesKeyboard(.interactively)
            .navigationTitle("Address")
            .toolbar {
                ToolbarItemGroup(placement: .keyboard) {
                    Spacer()
                    Button("Done") {
                        focusedField = nil
                    }
                }
            }
        }
    }
}

#Preview {
    AddressView()
}`,
      check: "ios",
      note: "The number pad has no return key, so a **Done** button in the keyboard toolbar is the usual way to close it."
    },
    {
      t: "list",
      items: [
        "**Set the focus value to `nil`** (or `false` for a `Bool`). This does the job of `Keyboard.dismiss()`.",
        "**`.scrollDismissesKeyboard(.interactively)`**: the keyboard follows the finger when the user drags the form down, like `keyboardDismissMode=\"interactive\"`. `.immediately` closes it as soon as scrolling starts.",
        "**`ToolbarItemGroup(placement: .keyboard)`**: a bar of buttons on top of the keyboard, like `InputAccessoryView`.",
        "**The return key**: in a one-line field, pressing return ends editing and closes the keyboard, unless your `.onSubmit` moves focus to another field."
      ]
    },
    { t: "rn", title: "Opting out", text: "Sometimes a view should stay where it is while the keyboard covers it, for example a full-screen background image. Add `.ignoresSafeArea(.keyboard)` to that view. This is the opposite of what `KeyboardAvoidingView` does, and you rarely need it." },

    { t: "h", text: "Character limits and numbers" },
    { t: "p", text: "SwiftUI has no `maxLength`. Instead, watch the text with `.onChange(of:)` and cut it when it is too long. This does not loop forever: after the cut, the text is short enough, so the second change does nothing." },
    {
      t: "compare",
      title: "A username with at most 20 characters",
      rnFile: "UsernameField.tsx",
      swiftFile: "UsernameField.swift",
      rn: `export function UsernameField() {
  const [username, setUsername] = useState("");

  return (
    <View style={styles.section}>
      <TextInput
        value={username}
        onChangeText={setUsername}
        maxLength={20}
        placeholder="Username"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Text style={styles.footer}>
        Up to 20 characters. Your page: example.com/{username}
      </Text>
    </View>
  );
}`,
      swift: `struct UsernameField: View {
    @State private var username = ""
    private let limit = 20

    var body: some View {
        Form {
            Section {
                TextField("Username", text: $username)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .onChange(of: username) { _, newValue in
                        if newValue.count > limit {
                            username = String(newValue.prefix(limit))
                        }
                    }
            } footer: {
                Text("Up to \\(limit) characters. Your page: example.com/\\(username)")
            }
        }
    }
}

#Preview {
    UsernameField()
}`,
      check: "ios",
      note: "`newValue.prefix(limit)` takes the first 20 characters. For a live counter, show `username.count`."
    },
    {
      t: "preview",
      height: 300,
      html: `<div class="ios-list" style="padding-top:12px">
  <div class="ios-group"><div class="ios-row"><input class="ios-field" placeholder="Username" aria-label="Username" maxlength="20" autocapitalize="none" data-bind="user"></div></div>
  <div class="ios-footer">Up to 20 characters. Your page: example.com/<span data-out="user"></span></div>
</div>`,
      caption: "Type a long username. It stops at 20 characters, and the footer shows the text as you type."
    },
    { t: "h3", text: "Number input" },
    { t: "p", text: "In React Native a `TextInput` always holds a string, and you convert it with `Number(text)`. SwiftUI can do the conversion for you. `TextField(\"Amount\", value: $amount, format: .number)` binds to a number instead of a string. It also reads the user's local number style, for example a comma as the decimal mark. If you bind an optional number (`Double?`), the field starts empty, and the value becomes `nil` when the text is not a number.\n\nThere is one difference from a `String` binding. A text binding changes on every key press. A number binding changes when the user finishes editing, for example by pressing return. This is how Apple documents `TextField` for all non-string values." },
    {
      t: "compare",
      title: "A tip calculator field",
      rnFile: "TipField.tsx",
      swiftFile: "TipField.swift",
      rn: `export function TipField() {
  const [text, setText] = useState("");
  const amount = Number(text.replace(",", ".")) || 0;

  return (
    <View style={styles.card}>
      <TextInput
        value={text}
        onChangeText={setText}
        keyboardType="decimal-pad"
        placeholder="Amount"
      />
      <Text>Tip (15%): \${(amount * 0.15).toFixed(2)}</Text>
    </View>
  );
}`,
      swift: `struct TipField: View {
    @State private var amount: Double?
    @FocusState private var isFocused: Bool

    private var tip: Double { (amount ?? 0) * 0.15 }

    var body: some View {
        NavigationStack {
            Form {
                TextField("Amount", value: $amount, format: .number)
                    .keyboardType(.decimalPad)
                    .focused($isFocused)
                LabeledContent("Tip (15%)", value: tip, format: .currency(code: "USD"))
            }
            .navigationTitle("Tip")
            .toolbar {
                ToolbarItemGroup(placement: .keyboard) {
                    Spacer()
                    Button("Done") { isFocused = false }
                }
            }
        }
    }
}

#Preview {
    TipField()
}`,
      check: "ios",
      note: "The tip updates when editing ends, for example when the user taps **Done**. Other formats work the same way, for example `format: .currency(code: \"EUR\")` or `format: .percent`."
    },
    { t: "warn", title: "The format does not change the keyboard", text: "`format: .number` only converts the text. It does not choose the keys. Add `.keyboardType(.decimalPad)` or `.numberPad` yourself. These keyboards have no return key, so also add a **Done** button in the keyboard toolbar, as above. Without it, the user has no clear way to finish editing, so the number does not update.\n\nIf you need a new number on every key press, bind a `String` instead and convert it yourself with `Double(text)`." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`value` + `onChangeText`", "`TextField(\"Name\", text: $name)`", "One binding reads and writes the text."],
        ["`placeholder`", "the title, or `prompt: Text(\"...\")`", "VoiceOver reads the title."],
        ["a border in `style`", "`.textFieldStyle(.roundedBorder)`", "Or padding and a background. Plain is right in a `Form`."],
        ["`secureTextEntry`", "`SecureField`", "A separate view."],
        ["`multiline`", "`TextField(..., axis: .vertical)` or `TextEditor`", "`TextEditor` has no placeholder."],
        ["`numberOfLines`, `maxHeight`", "`.lineLimit(2...5)`", "With `axis: .vertical`."],
        ["`keyboardType`", "`.keyboardType(...)`", "Only the keys. Not the conversion."],
        ["`autoCapitalize`", "`.textInputAutocapitalization(...)`", "Use `.never` for emails and usernames."],
        ["`autoCorrect={false}`", "`.autocorrectionDisabled()`", "Flows down to every field inside."],
        ["`textContentType`, `autoComplete`", "`.textContentType(...)`", "Turns on autofill."],
        ["`returnKeyType`", "`.submitLabel(...)`", "Only the label on the key."],
        ["`onSubmitEditing`", "`.onSubmit { }`", "Also works on a whole `Form`."],
        ["`ref.current?.focus()`", "`focusedField = .password`", "With `@FocusState` and `.focused(_:equals:)`."],
        ["`autoFocus`", "set the focus value in `.onAppear`", "Runs when the screen appears."],
        ["`onFocus`, `onBlur`", "`.onChange(of: focusedField)`", "You get the old and the new value."],
        ["`Keyboard.dismiss()`", "`focusedField = nil`", "Use `false` for a `Bool` focus value."],
        ["`maxLength`", "`.onChange` and `String(text.prefix(limit))`", "Safe: the second change does nothing."],
        ["`editable={false}`", "`.disabled(true)`", "Works on any view."],
        ["`KeyboardAvoidingView`", "nothing", "SwiftUI keeps content above the keyboard."],
        ["`keyboardDismissMode` on a `ScrollView`", "`.scrollDismissesKeyboard(.interactively)`", "Or `.immediately`."],
        ["`InputAccessoryView`", "`ToolbarItemGroup(placement: .keyboard)`", "Buttons in a bar above the keyboard."],
        ["`Number(text)`", "`TextField(\"Amount\", value: $amount, format: .number)`", "Updates the number when editing ends."]
      ]
    },
    { t: "warn", title: "Do not keep a second copy of the text", text: "Bind the field straight to the state you need, like `$email` or `$cart.promoCode`. Do not keep a local copy of the text and sync it with `.onChange`. Two copies of the same text get out of step. For an edit screen that must not save until the user taps **Save**, see the draft pattern in [useState → @State](#state)." },

    {
      t: "exercise",
      title: "A sign-up form with focus",
      prompt: "Make a `SignUpView` with a `Form` and three fields: **Name**, **Email** and **Password**. The return key says *next* on the first two fields and moves the cursor to the next field. On the password field it says *join* and calls a `signUp()` function that closes the keyboard. Add a **Create account** button that is disabled while any field is empty. Use the right autofill content type for each field.",
      hint: "Use an `enum Field { case name, email, password }` and `@FocusState private var focusedField: Field?`. The content types are `.name`, `.emailAddress` and `.newPassword`. Disable the button with `.disabled(...)`.",
      solution: `struct SignUpView: View {
    enum Field {
        case name, email, password
    }

    @State private var name = ""
    @State private var email = ""
    @State private var password = ""
    @FocusState private var focusedField: Field?

    private var isComplete: Bool {
        !name.isEmpty && !email.isEmpty && !password.isEmpty
    }

    var body: some View {
        Form {
            TextField("Name", text: $name)
                .textContentType(.name)
                .focused($focusedField, equals: .name)
                .submitLabel(.next)
                .onSubmit { focusedField = .email }

            TextField("Email", text: $email)
                .keyboardType(.emailAddress)
                .textContentType(.emailAddress)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .focused($focusedField, equals: .email)
                .submitLabel(.next)
                .onSubmit { focusedField = .password }

            SecureField("Password", text: $password)
                .textContentType(.newPassword)
                .focused($focusedField, equals: .password)
                .submitLabel(.join)
                .onSubmit(signUp)

            Button("Create account", action: signUp)
                .disabled(!isComplete)
        }
    }

    private func signUp() {
        focusedField = nil
        print("Creating an account for \\(email)")
    }
}

#Preview {
    SignUpView()
}`,
      check: "ios",
      explain: "One `@FocusState` value drives the whole form. Each `.onSubmit` assigns the next case, and `signUp()` assigns `nil` to close the keyboard. `isComplete` is a computed property, so the button updates as the user types."
    },
    {
      t: "exercise",
      title: "A bio with a limit",
      prompt: "Make a `BioEditor` with a multi-line `TextField` for a short bio. It shows 3 lines at first and grows up to 6 lines. Limit the bio to 120 characters. Show a counter like *87/120* in the section footer, and make the counter red when the bio reaches the limit.",
      hint: "Use `TextField(\"Bio\", text: $bio, axis: .vertical)` with `.lineLimit(3...6)`. Cut the text in `.onChange(of: bio)`. In the footer, pick the colour with `bio.count >= limit ? Color.red : Color.secondary`.",
      solution: `struct BioEditor: View {
    @State private var bio = ""
    private let limit = 120

    var body: some View {
        Form {
            Section {
                TextField("Bio", text: $bio, axis: .vertical)
                    .lineLimit(3...6)
                    .onChange(of: bio) { _, newValue in
                        if newValue.count > limit {
                            bio = String(newValue.prefix(limit))
                        }
                    }
            } footer: {
                Text("\\(bio.count)/\\(limit)")
                    .foregroundStyle(bio.count >= limit ? Color.red : Color.secondary)
            }
        }
    }
}

#Preview {
    BioEditor()
}`,
      check: "ios",
      explain: "The counter is not separate state. It reads `bio.count` each time `body` runs, so it is always correct."
    },
    {
      t: "quiz",
      q: "The user presses return in the email field. How do you move the cursor to the password field?",
      options: ["Keep a ref to the password field and call `.focus()`", "In `.onSubmit`, set `focusedField = .password`", "Add `.submitLabel(.next)` to the email field", "Wrap both fields in a `KeyboardAvoidingView`"],
      answer: 1,
      why: "`@FocusState` holds which field has the keyboard, and assigning a case moves the cursor there. `.submitLabel(.next)` only changes the text on the return key."
    },
    {
      t: "quiz",
      q: "What do you add so that the keyboard does not cover the fields of a `Form`?",
      options: ["A `KeyboardAvoidingView`", "Bottom padding equal to the keyboard height", "Nothing. SwiftUI keeps content above the keyboard", "`.ignoresSafeArea(.keyboard)`"],
      answer: 2,
      why: "The keyboard is part of the safe area, and SwiftUI lays out content above it. `.ignoresSafeArea(.keyboard)` does the opposite: it lets the keyboard cover the view."
    }
  ]
});
