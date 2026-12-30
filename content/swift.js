/* Swift language pages 5 to 9: optionals, structs and classes, enums, protocols and generics,
   errors and async/await. The left side of every compare is TypeScript (rnLang: "ts"). */

GUIDE.add({
  id: "swift-optionals",
  section: "swift",
  order: 5,
  title: "Optionals",
  navTitle: "Optionals",
  rn: ["undefined", "null", "?.", "??", "strictNullChecks"],
  swift: ["Optional", "nil", "if let", "guard let", "??", "?.", "map"],
  summary: "An optional is a value that might be missing. You will learn how Swift marks it with `?`, why the compiler makes you check for `nil`, and the safe ways to get the value out: `if let`, `guard let`, `?.` and `??`.",
  minutes: 22,
  blocks: [
    { t: "h", text: "A value that might be missing" },
    { t: "p", text: "In TypeScript, a value that might be missing has a type like `string | undefined`. There is also `null`, and the two are not the same thing.\n\nSwift has one word for \"no value\": `nil`. A type that can hold `nil` has a question mark after it, like `String?`. You read it as \"optional String\". An **optional** is a box. The box holds either a value of that type, or nothing.\n\nThe big difference is this: a normal Swift type can **never** be `nil`. A `String` always holds a string. Only a `String?` can be empty." },
    {
      t: "compare",
      title: "A value that can be missing",
      rnLang: "ts",
      rn: `let nickname: string | undefined = "Ada";
console.log(nickname); // Ada

nickname = undefined;
console.log(nickname); // undefined

let city: string = "Lagos";
console.log(city);     // Lagos`,
      swift: `var nickname: String? = "Ada"
print(nickname as Any)   // Optional("Ada")

nickname = nil
print(nickname as Any)   // nil

var city: String = "Lagos"
print(city)              // Lagos`,
      check: "run",
      note: "`print` shows an optional inside `Optional(...)`, so you can see the box. The `as Any` part tells the compiler you know it is an optional. Without it you get a warning, because printing an optional by accident is a common mistake."
    },
    { t: "rn", title: "No more null vs undefined", text: "In JavaScript you often write `value == null` to catch both `null` and `undefined`. Swift has only `nil`, so there is one thing to check.\n\nAn optional property in TypeScript, `email?: string`, becomes `var email: String?` in Swift. It starts as `nil` when you do not give it a value." },
    {
      t: "table",
      head: ["TypeScript", "Swift", "Meaning"],
      rows: [
        ["`undefined`", "`nil`", "No value."],
        ["`null`", "`nil`", "Swift has no second kind of \"empty\"."],
        ["`string | undefined`", "`String?`", "A string, or nothing. Same as `Optional<String>`."],
        ["`email?: string` (optional property)", "`var email: String?`", "Starts as `nil`."],
        ["`string` (with `strictNullChecks`)", "`String`", "Always holds a string. Can never be `nil`."]
      ]
    },

    { t: "h", text: "The compiler makes you handle nil" },
    { t: "p", text: "TypeScript with `strictNullChecks` stops you from using a value that might be `undefined`. Swift does the same thing, always. There is no setting to turn it off.\n\nAn optional is a different type from the value inside it. A `String?` is not a `String`, in the same way that a wrapped gift is not the gift. You must open the box first. Opening it is called **unwrapping**." },
    {
      t: "compare",
      title: "Using an optional before you check it",
      rnLang: "ts",
      rn: `function shout(name: string | undefined): string {
  return name.toUpperCase();
  // error TS18048: 'name' is possibly 'undefined'.
}`,
      swift: `func shout(_ name: String?) -> String {
    return name.uppercased()
    // error: value of optional type 'String?' must be unwrapped
    // to refer to member 'uppercased' of wrapped base type 'String'
}`,
      check: "error",
      note: "This Swift code does not compile, on purpose. The error message tells you exactly what is wrong: `name` is still in its box."
    },
    { t: "p", text: "The same thing happens when you pass an optional to a function that needs a real value." },
    {
      t: "code",
      check: "error",
      expect: "must be unwrapped to a value of type 'String'",
      code: `func greet(_ name: String) -> String {
    "Hello, \\(name)"
}

func welcome() {
    let input: String? = "Ada"
    print(greet(input))
    // error: value of optional type 'String?' must be unwrapped to a value of type 'String'
}`,
      note: "In TypeScript the message is *Argument of type 'string | undefined' is not assignable to parameter of type 'string'*. Same idea, different words."
    },
    { t: "p", text: "It also works the other way. You cannot put `nil` into a type that is not optional." },
    {
      t: "code",
      check: "error",
      expect: "'nil' cannot initialize specified type 'String'",
      code: `func setUp() {
    var city: String = nil
    // error: 'nil' cannot initialize specified type 'String'
}`
    },
    { t: "rn", title: "No truthy or falsy values", text: "In TypeScript you often write `if (name) { ... }`. Swift has no truthy and falsy values. An `if` needs a real `Bool`, so `if name` does not compile when `name` is a `String?`.\n\nThis also removes a classic bug. In JavaScript, `if (name)` is false for an empty string `\"\"` and `if (count)` is false for `0`. In Swift, `\"\"` and `0` are real values. They are never treated as missing." },
    {
      t: "code",
      check: "error",
      expect: "cannot be used as a boolean",
      code: `func check(name: String?) {
    if name {
        print("Has a name")
    }
    // error: optional type 'String?' cannot be used as a boolean; test for '!= nil' instead
}`,
      note: "`if name != nil` compiles. But you usually want the value too, and `if let` gives you both."
    },

    { t: "h", text: "Unwrap with if let" },
    { t: "p", text: "`if let` checks for a value and unwraps it in one step. Inside the braces, the new constant has the plain type: `String`, not `String?`.\n\nThis is like **narrowing** in TypeScript. Narrowing means the compiler knows a more exact type inside a check. Inside `if (nickname !== undefined)`, TypeScript knows `nickname` is a `string`." },
    {
      t: "compare",
      title: "Use the value only if it exists",
      rnLang: "ts",
      rn: `function greeting(nickname: string | undefined): string {
  if (nickname !== undefined) {
    // here nickname is a string
    return \`Hi, \${nickname}!\`;
  } else {
    return "Hi, friend!";
  }
}

console.log(greeting("Ada"));     // Hi, Ada!
console.log(greeting(undefined)); // Hi, friend!`,
      swift: `func greeting(nickname: String?) -> String {
    if let name = nickname {
        // here name is a String
        return "Hi, \\(name)!"
    } else {
        return "Hi, friend!"
    }
}

print(greeting(nickname: "Ada"))   // Hi, Ada!
print(greeting(nickname: nil))     // Hi, friend!`,
      check: "run",
      note: "`name` only exists inside the `if` braces. Outside them, you still have the optional `nickname`."
    },
    { t: "p", text: "Most of the time you want to keep the same name. Since Swift 5.7 you can write the short form `if let nickname { }`. It means `if let nickname = nickname`. Inside the braces, `nickname` is the unwrapped `String`.\n\nYou can also unwrap several values in one `if`, and add normal conditions. Separate them with commas. A comma here means \"and\"." },
    {
      t: "code",
      check: "run",
      code: `let nickname: String? = "Ada"
let age: Int? = 36

if let nickname {
    print("Nickname: \\(nickname)")
}

// Unwrap two values and test a condition
if let nickname, let age, age >= 18 {
    print("\\(nickname) is an adult")
}

let middleName: String? = nil
if let middleName {
    print("Middle name: \\(middleName)")
} else {
    print("No middle name")
}`,
      output: `Nickname: Ada
Ada is an adult
No middle name`,
      note: "The body runs only if every value exists and every condition is true. The conditions run from left to right, so `age >= 18` can use the unwrapped `age`."
    },
    { t: "tip", title: "Comparing does not need unwrapping", text: "You can compare an optional with `==` directly. `nickname == \"Ada\"` is `true` when the box holds \"Ada\", and `false` when it holds another name or `nil`. You only need to unwrap when you want to *use* the value." },

    { t: "h", text: "Leave early with guard let" },
    { t: "p", text: "`guard let` has the opposite shape. It says: \"I need this value. If it is missing, leave now.\" The `else` block must leave the current scope, with `return`, `throw`, `break` or `continue`. After the guard, the unwrapped value is available for the rest of the function.\n\nThis is the early return you already write in TypeScript: `if (!user) return;`." },
    {
      t: "compare",
      title: "Early return when a value is missing",
      rnLang: "ts",
      rn: `type User = { name: string; email?: string };

function sendReceipt(user: User | undefined): string {
  if (user === undefined) return "No user";
  if (user.email === undefined) {
    return \`\${user.name} has no email\`;
  }
  // user.email is a string from here on
  return \`Receipt sent to \${user.email}\`;
}

console.log(sendReceipt(undefined));
// No user
console.log(sendReceipt({ name: "Ada" }));
// Ada has no email
console.log(sendReceipt({ name: "Ada", email: "ada@example.com" }));
// Receipt sent to ada@example.com`,
      swift: `struct User {
    var name: String
    var email: String?
}

func sendReceipt(to user: User?) -> String {
    guard let user else { return "No user" }
    guard let email = user.email else {
        return "\\(user.name) has no email"
    }
    // email is a String from here on
    return "Receipt sent to \\(email)"
}

print(sendReceipt(to: nil))                                         // No user
print(sendReceipt(to: User(name: "Ada")))                           // Ada has no email
print(sendReceipt(to: User(name: "Ada", email: "ada@example.com"))) // Receipt sent to ada@example.com`,
      check: "run",
      note: "A `struct` groups named values, like a TypeScript object type. The [Structs](#swift-structs) page covers it. Because `email` is an optional `var`, you can leave it out when you create a `User`, and it starts as `nil`."
    },
    { t: "p", text: "Which one should you use? Both are safe. Pick the one that keeps your code flat." },
    {
      t: "table",
      head: ["", "`if let`", "`guard let`"],
      rows: [
        ["Reads as", "\"If there is a value, do this.\"", "\"I need a value. If there is none, stop.\""],
        ["Unwrapped value lives", "Only inside the `if` braces", "In the rest of the function, after the guard"],
        ["The `else` block", "Optional. It can do anything.", "Required. It must leave with `return`, `throw`, `break` or `continue`."],
        ["Good for", "Doing something extra when a value exists", "Checking inputs at the top of a function"]
      ]
    },
    { t: "warn", title: "A guard must leave", text: "If the `else` block of a `guard` does not leave the scope, the build fails with *'guard' body must not fall through, consider using a 'return' or 'throw' to exit the scope*. Printing a message is not enough. Add a `return` after it." },

    { t: "h", text: "Optional chaining with ?." },
    { t: "p", text: "Optional chaining works like it does in TypeScript. `customer.address?.city` stops at the first `nil` and gives `nil`. If every part has a value, you get the value.\n\nThe result is always an optional, even if `city` itself is a plain `String`. One `?` anywhere in the chain makes the whole result optional." },
    {
      t: "compare",
      title: "Reaching into nested values",
      rnLang: "ts",
      rn: `type Address = { city: string };
type Customer = { name: string; address?: Address };

const a: Customer = { name: "Ada", address: { city: "Lagos" } };
const b: Customer = { name: "Grace" };

console.log(a.address?.city);               // Lagos
console.log(b.address?.city);               // undefined
console.log(b.address?.city.toUpperCase()); // undefined`,
      swift: `struct Address {
    var city: String
}

struct Customer {
    var name: String
    var address: Address?
}

let a = Customer(name: "Ada", address: Address(city: "Lagos"))
let b = Customer(name: "Grace")

print(a.address?.city as Any)                // Optional("Lagos")
print(b.address?.city as Any)                // nil
print(b.address?.city.uppercased() as Any)   // nil`,
      check: "run",
      note: "The type of `a.address?.city` is `String?`. To get a plain `String`, add a default with `??` (next section) or unwrap it with `if let`."
    },
    { t: "p", text: "Optional chaining also calls functions that might be missing. A component prop like `onSave?: () => void` is called with `onSave?.()` in TypeScript. In Swift you write `onSave?()`, without the dot." },
    {
      t: "code",
      check: "run",
      code: `var onSave: (() -> Void)? = nil
onSave?()        // onSave is nil, so nothing happens

onSave = { print("Saved") }
onSave?()        // runs the closure`,
      output: `Saved`
    },

    { t: "h", text: "Default values with ??" },
    { t: "p", text: "`??` is called the **nil-coalescing operator**. It gives you the value inside the optional, or a default value if the optional is `nil`. It works like `??` in TypeScript.\n\nThe result is **not** optional. `saved ?? \"light\"` is a plain `String`, so you can use it right away." },
    {
      t: "compare",
      title: "Fall back to a default",
      rnLang: "ts",
      rn: `const saved: string | undefined = undefined;
const theme = saved ?? "light";
console.log(theme);       // light

const count = 0;
console.log(count || 10); // 10 (0 is falsy)
console.log(count ?? 10); // 0

const nickname: string | undefined = undefined;
const firstName: string | undefined = "Ada";
console.log(nickname ?? firstName ?? "Guest"); // Ada`,
      swift: `let saved: String? = nil
let theme = saved ?? "light"
print(theme)                    // light

let count: Int? = 0
print(count ?? 10)              // 0

let nickname: String? = nil
let firstName: String? = "Ada"
print(nickname ?? firstName ?? "Guest")   // Ada

let customer: String? = nil
print(customer?.uppercased() ?? "NO NAME") // NO NAME`,
      check: "run",
      note: "You can chain `??`. Swift tries each value from left to right and stops at the first one that is not `nil`. `?.` and `??` together are the most common pair you will write."
    },
    { t: "rn", title: "There is no || trick", text: "In JavaScript, `value || fallback` is an old habit. In Swift, `||` only works with `Bool` values, so it cannot pick a default. Use `??`. It only replaces `nil`, never `0`, `\"\"` or `false`." },

    { t: "h", text: "Force unwrap with ! (and why it crashes)" },
    { t: "p", text: "You can write `!` after an optional to take the value out without checking. This is called **force unwrapping**. If the value is `nil`, the app crashes at once.\n\nThis is very different from TypeScript. In TypeScript, `name!` is only a note for the compiler. Nothing happens at runtime, so your code keeps running with `undefined` until something else breaks. In Swift, `!` is a real check that runs. A `nil` stops the whole app." },
    {
      t: "code",
      check: "none",
      why: "This code crashes on purpose when it runs, so the checker does not run it.",
      code: `let input: String? = nil
let name = input!   // the app crashes on this line
print(name)

// In the Xcode console you see:
// Fatal error: Unexpectedly found nil while unwrapping an Optional value`,
      note: "On a user's phone, a crash closes your app with no message. Always prefer `if let`, `guard let` or `??`."
    },
    {
      t: "table",
      head: ["", "TypeScript `value!`", "Swift `value!`"],
      rows: [
        ["What it does", "Tells the compiler \"trust me\". Removes `undefined` from the type.", "Opens the box at runtime."],
        ["If the value is missing", "Nothing happens yet. Your code goes on with `undefined`.", "The app crashes on that line."],
        ["When to use it", "Rarely", "Only when `nil` would be a bug in your own code, and you want to find it at once"]
      ]
    },
    { t: "warn", title: "Do not use ! to silence the compiler", text: "If you add `!` because the compiler complained, stop. Use `if let`, `guard let` or `??` instead. Every `!` is a possible crash.\n\nYou will also see types like `String!` in older code. That is an *implicitly unwrapped optional*: an optional that force unwraps itself every time you use it. It crashes in the same way. Do not write it in new code." },

    { t: "h", text: "Functions that return optionals" },
    { t: "p", text: "Many Swift functions return an optional when they can fail. Turning text into a number is the classic example.\n\nIn JavaScript, `Number(\"abc\")` gives `NaN`. `NaN` is still a number, so you can miss it. In Swift, `Int(\"abc\")` gives `nil`. The return type `Int?` reminds you to check." },
    {
      t: "compare",
      title: "Turning text into numbers",
      rnLang: "ts",
      rn: `console.log(Number("42") + 1);  // 43
console.log(Number("abc"));     // NaN
console.log(parseInt("42px"));  // 42

const ages: Record<string, number> = { Ada: 36 };
console.log(ages["Bob"] ?? 0);  // 0

const scores = [90, 75];
console.log(scores.indexOf(60)); // -1`,
      swift: `if let number = Int("42") {
    print(number + 1)            // 43
}
print(Int("abc") == nil)         // true
print(Int("42px") == nil)        // true

let ages = ["Ada": 36]
print(ages["Bob"] ?? 0)          // 0

let scores = [90, 75]
print(scores.firstIndex(of: 60) ?? -1)   // -1`,
      check: "run",
      note: "`Int(\"42px\")` is `nil`. Swift does not read the start of the text like `parseInt`. The whole string must be a number."
    },
    {
      t: "table",
      title: "Common functions that return an optional",
      head: ["Swift", "Type", "Why it can be nil", "TypeScript"],
      rows: [
        ["`Int(\"42\")`, `Double(\"3.5\")`", "`Int?`, `Double?`", "The text is not a number.", "`Number(text)` gives `NaN`"],
        ["`array.first`, `array.last`", "`Element?`", "The array is empty.", "`array[0]` gives `undefined`"],
        ["`array.first(where:)`", "`Element?`", "Nothing matches.", "`array.find(...)`"],
        ["`array.firstIndex(of:)`", "`Int?`", "The item is not there.", "`array.indexOf(...)` gives `-1`"],
        ["`dictionary[\"key\"]`", "`Value?`", "The key is not there.", "`record[\"key\"]` gives `undefined`"],
        ["`array.max()`, `array.randomElement()`", "`Element?`", "The array is empty.", "`Math.max()` gives `-Infinity`"],
        ["`URL(string:)`", "`URL?`", "The text is not a valid URL.", "`new URL(text)` throws"]
      ]
    },
    { t: "warn", title: "array[index] is not optional", text: "In TypeScript, `scores[5]` on a short array gives `undefined`. In Swift, `scores[5]` **crashes** with *Fatal error: Index out of range*. Array subscripts do not return an optional. Use `first`, `last`, or check `index < scores.count` before you read. Dictionary subscripts are different: they do return an optional." },

    { t: "h", text: "Transform with map and flatMap" },
    { t: "p", text: "Sometimes you want to change the value inside an optional, but keep `nil` as `nil`. The `map` method on an optional does this. If there is a value, `map` runs your closure on it and puts the result in a new box. If there is no value, it gives `nil` and does not run the closure.\n\nA **closure** is an inline function, like an arrow function in TypeScript. `$0` is its first argument. See [Functions & closures](#swift-functions)." },
    {
      t: "compare",
      title: "Change the value, keep nil as nil",
      rnLang: "ts",
      rn: `const price: number | undefined = 20;

const withTax = price === undefined ? undefined : price * 1.5;
console.log(withTax ?? 0); // 30

const label = price !== undefined ? \`$\${price}\` : "Free";
console.log(label);        // $20`,
      swift: `let price: Double? = 20

let withTax = price.map { $0 * 1.5 }
print(withTax ?? 0)        // 30.0

let label = price.map { "$\\($0)" } ?? "Free"
print(label)               // $20.0`,
      check: "run",
      note: "`withTax` is a `Double?`. `map` never unwraps for you. It only changes what is inside the box."
    },
    { t: "p", text: "If your closure also returns an optional, `map` gives you a box inside a box: `Int??`. Use `flatMap` instead. It flattens the result into one optional." },
    {
      t: "code",
      check: "run",
      code: `let input: String? = "42"

let twoBoxes = input.map { Int($0) }       // Int??
let oneBox = input.flatMap { Int($0) }     // Int?

print(type(of: twoBoxes))
print(type(of: oneBox))
print(oneBox ?? 0)

// On arrays, compactMap keeps only the values that are not nil
let numbers = ["1", "two", "3"].compactMap { Int($0) }
print(numbers)`,
      output: `Optional<Optional<Int>>
Optional<Int>
42
[1, 3]`,
      note: "`type(of:)` prints the real type of a value. `String?` is a short way to write `Optional<String>`. `compactMap` on arrays is covered in [Arrays, dictionaries & sets](#swift-collections)."
    },

    { t: "h", text: "TypeScript to Swift, side by side" },
    {
      t: "map",
      title: "Optionals cheat sheet",
      rows: [
        ["`string | undefined`", "`String?`", "Same as `Optional<String>`."],
        ["`undefined`, `null`", "`nil`", "Only optional types can hold `nil`."],
        ["`strictNullChecks`", "always on", "You cannot use an optional as if it had a value."],
        ["`if (x !== undefined) { x }`", "`if let x { x }`", "Unwraps for the inside of the braces."],
        ["`if (!x) return;`", "`guard let x else { return }`", "Unwraps for the rest of the function."],
        ["`a?.b?.c`", "`a?.b?.c`", "The result is optional."],
        ["`fn?.()`", "`fn?()`", "Calls a closure only if it exists."],
        ["`x ?? fallback`", "`x ?? fallback`", "The result is not optional."],
        ["`x || fallback`", "no equivalent", "`||` only works on `Bool`. Use `??`."],
        ["`x!`", "`x!`", "In Swift it crashes if `x` is `nil`. Avoid it."],
        ["`Number(text)`, `NaN`", "`Int(text)`, `Double(text)`", "Returns `nil` when the text is not a number."],
        ["`x === undefined ? undefined : f(x)`", "`x.map { f($0) }`", "Changes the value and keeps `nil` as `nil`."],
        ["`array.filter(...).map(...)` to drop missing values", "`array.compactMap { ... }`", "Maps and removes the `nil` results in one step."]
      ]
    },

    {
      t: "exercise",
      title: "Add up the valid scores",
      prompt: "A form gives you scores as text: `let entries = [\"12\", \"x\", \"7\", \"\", \"30\"]`. Loop over the entries. Turn each one into an `Int`. Add the valid numbers to a total, and count the entries that are not numbers.\n\nPrint `Total: 49` and then `Skipped: 2`.",
      hint: "`Int(entry)` returns an `Int?`. Use `if let number = Int(entry) { ... } else { ... }` inside a `for` loop. Keep the total and the count in two `var`s.",
      solution: `let entries = ["12", "x", "7", "", "30"]

var total = 0
var skipped = 0

for entry in entries {
    if let number = Int(entry) {
        total += number
    } else {
        skipped += 1
    }
}

print("Total: \\(total)")
print("Skipped: \\(skipped)")`,
      check: "run",
      output: `Total: 49
Skipped: 2`,
      explain: "The empty string `\"\"` is not a number, so `Int(\"\")` is `nil`. A shorter version of the total is `entries.compactMap { Int($0) }.reduce(0, +)`."
    },
    {
      t: "exercise",
      title: "A profile summary line",
      prompt: "Here is a struct: `struct Profile { var name: String; var city: String?; var age: Int? }`.\n\nWrite `func summary(of profile: Profile?) -> String`. If `profile` is `nil`, return `No profile`. Otherwise, return the name, the word *from* and the city. Use `Unknown city` when the city is missing. If the age exists, add a comma, a space and the age at the end.\n\nCall it three times. The output must be `Ada from Lagos, 36`, then `Grace from Unknown city`, then `No profile`.",
      hint: "Start with `guard let profile else { return \"No profile\" }`. Use `??` for the city. Use `if let age = profile.age` to add the age to a `var` string.",
      solution: `struct Profile {
    var name: String
    var city: String?
    var age: Int?
}

func summary(of profile: Profile?) -> String {
    guard let profile else { return "No profile" }

    var text = "\\(profile.name) from \\(profile.city ?? "Unknown city")"
    if let age = profile.age {
        text += ", \\(age)"
    }
    return text
}

print(summary(of: Profile(name: "Ada", city: "Lagos", age: 36)))
print(summary(of: Profile(name: "Grace")))
print(summary(of: nil))`,
      check: "run",
      output: `Ada from Lagos, 36
Grace from Unknown city
No profile`,
      explain: "`Profile(name: \"Grace\")` compiles because optional `var` properties start as `nil`. `guard let` handles the missing profile at the top, so the rest of the function works with a plain `Profile`."
    },
    {
      t: "quiz",
      q: "What is the type of `Int(\"12\")`?",
      options: ["`Int`", "`Int?`", "`String?`", "`Int!`"],
      answer: 1,
      why: "Turning text into a number can fail, so it returns an optional `Int?`. Here it holds `12`. For `Int(\"abc\")` it holds `nil`."
    },
    {
      t: "quiz",
      q: "What happens when this runs? `let x: String? = nil` and then `print(x!)`",
      options: ["It prints `nil`", "It prints an empty line", "The app crashes", "Nothing, the line is skipped"],
      answer: 2,
      why: "In Swift, `!` checks the value at runtime. Force unwrapping `nil` stops the app with *Unexpectedly found nil while unwrapping an Optional value*. This is not like TypeScript, where `!` only affects the compiler."
    }
  ]
});

GUIDE.add({
  id: "swift-structs",
  section: "swift",
  order: 6,
  title: "Structs, classes & extensions",
  navTitle: "Structs & classes",
  rn: ["type", "interface", "class", "constructor", "get", "static"],
  swift: ["struct", "class", "init", "mutating", "didSet", "static", "extension", "private", "Equatable"],
  summary: "Structs are the main way to build your own types in Swift. You will learn initializers, methods, `mutating`, computed properties and `didSet`, then the big idea of this page: structs are copied, classes are shared.",
  minutes: 25,
  blocks: [
    { t: "h", text: "Structs: your own types" },
    { t: "p", text: "In TypeScript you describe data with a `type` or an `interface`, and you create the data with an object literal `{ ... }`. When you want methods and `new`, you write a `class`.\n\nIn Swift, the main tool is the **struct** (short for structure). A struct groups named values, called **stored properties**, and it can also have methods. You create a value by calling the struct's name like a function. Swift writes this function for you. It is called the **memberwise initializer**, because it has one parameter for each property." },
    {
      t: "compare",
      title: "Describing a product",
      rnLang: "ts",
      rn: `type Product = {
  name: string;
  price: number;
  quantity: number;
};

const shirt: Product = { name: "Shirt", price: 25, quantity: 2 };
console.log(shirt.name); // Shirt
console.log(shirt);
// { name: 'Shirt', price: 25, quantity: 2 }`,
      swift: `struct Product {
    var name: String
    var price: Double
    var quantity: Int
}

let shirt = Product(name: "Shirt", price: 25, quantity: 2)
print(shirt.name)   // Shirt
print(shirt)        // Product(name: "Shirt", price: 25.0, quantity: 2)`,
      check: "run",
      note: "Type names start with a capital letter (`Product`). Property names start with a small letter (`price`). `print` shows every property, which helps when you debug."
    },
    { t: "rn", title: "Swift has no object literals", text: "In TypeScript, any object with the right fields fits the type `Product`. In Swift, a `Product` exists only when you create one with `Product(...)`. There is no `{ name: ..., price: ... }` syntax.\n\nThe labels in the call must come in the same order as the properties. `Product(price: 25, name: \"Shirt\", quantity: 2)` fails with *argument 'name' must precede argument 'price'*." },

    { t: "h", text: "Initializers" },
    { t: "p", text: "An **initializer** is the code that creates a value. It is written `init` and works like a `constructor` in a TypeScript class. You call it without `new`.\n\nWhen you need more than the memberwise initializer, write your own `init`. Before it ends, every stored property must have a value. Inside an `init` or a method, `self` is the current value, like `this`. You only need to write `self.` when a parameter has the same name as a property." },
    {
      t: "compare",
      title: "A custom initializer",
      rnLang: "ts",
      rn: `class Temperature {
  celsius: number;

  constructor(fahrenheit: number) {
    this.celsius = ((fahrenheit - 32) * 5) / 9;
  }
}

const boiling = new Temperature(212);
console.log(boiling.celsius); // 100`,
      swift: `struct Temperature {
    var celsius: Double

    init(fahrenheit: Double) {
        celsius = (fahrenheit - 32) * 5 / 9
    }
}

let boiling = Temperature(fahrenheit: 212)
print(boiling.celsius)   // 100.0`,
      check: "run",
      note: "The parameter label is part of the call: `Temperature(fahrenheit: 212)`. Anyone who reads the call knows what `212` means."
    },
    { t: "p", text: "A property can have a **default value**. Then the memberwise initializer lets you leave it out. A `let` property is set once, when the value is created, and never changes after that." },
    {
      t: "code",
      check: "run",
      code: `struct Order {
    let id: Int               // set once, never changes
    var item: String
    var quantity = 1          // default value
    var note: String?         // optional, starts as nil
}

let a = Order(id: 1, item: "Coffee")
let b = Order(id: 2, item: "Tea", quantity: 3, note: "No sugar")
print(a.quantity, a.note ?? "-")
print(b.quantity, b.note ?? "-")

extension Order {
    // An init in an extension keeps the memberwise init as well
    init(quickItem: String) {
        self.init(id: 0, item: quickItem)
    }
}

let c = Order(quickItem: "Water")
print(c.id, c.item, c.quantity)`,
      output: `1 -
3 No sugar
0 Water 1`,
      note: "If you write an `init` inside the struct braces, Swift stops writing the memberwise initializer for you. Writing your `init` in an `extension` (explained below) keeps both."
    },
    { t: "p", text: "An initializer can also fail. Write `init?` and `return nil` when the input is not valid. The result is an optional, like `Int(\"42\")` on the [Optionals](#swift-optionals) page." },
    {
      t: "code",
      check: "run",
      code: `struct Percentage {
    let value: Int

    init?(_ value: Int) {
        guard (0...100).contains(value) else { return nil }
        self.value = value
    }
}

print(Percentage(50)?.value ?? -1)
print(Percentage(150) == nil)`,
      output: `50
true`,
      note: "The `_` before `value` removes the label, so you call `Percentage(50)` instead of `Percentage(value: 50)`."
    },

    { t: "h", text: "Methods and mutating" },
    { t: "p", text: "A **method** is a function that belongs to a type. Inside a method you can read the properties directly, without `self.`.\n\nThere is one rule that TypeScript does not have. A struct method **cannot change** the struct's properties unless you mark it `mutating`. The word tells the reader, and the compiler, that calling this method changes the value." },
    {
      t: "compare",
      title: "A shopping cart",
      rnLang: "ts",
      rn: `class Cart {
  items: string[] = [];

  add(item: string) {
    this.items.push(item);
  }

  summary(): string {
    return \`\${this.items.length} items: \${this.items.join(", ")}\`;
  }
}

const cart = new Cart();
cart.add("Apple");
cart.add("Bread");
console.log(cart.summary()); // 2 items: Apple, Bread`,
      swift: `struct Cart {
    var items: [String] = []

    mutating func add(_ item: String) {
        items.append(item)
    }

    func summary() -> String {
        "\\(items.count) items: \\(items.joined(separator: ", "))"
    }
}

var cart = Cart()
cart.add("Apple")
cart.add("Bread")
print(cart.summary())   // 2 items: Apple, Bread`,
      check: "run",
      note: "`summary()` only reads, so it does not need `mutating`. A function whose body is one expression can leave out `return`."
    },
    { t: "p", text: "If you forget `mutating`, the compiler stops you." },
    {
      t: "code",
      check: "error",
      expect: "'self' is immutable",
      code: `struct Counter {
    var count = 0

    func increment() {
        count += 1
        // error: left side of mutating operator isn't mutable: 'self' is immutable
    }
}`
    },
    { t: "p", text: "You also cannot call a `mutating` method on a struct stored in a `let`." },
    {
      t: "code",
      check: "error",
      expect: "cannot use mutating member on immutable value",
      code: `struct Counter {
    var count = 0
    mutating func increment() { count += 1 }
}

func demo() {
    let counter = Counter()
    counter.increment()
    // error: cannot use mutating member on immutable value: 'counter' is a 'let' constant
}`
    },
    { t: "rn", title: "let freezes the whole struct", text: "In TypeScript, `const cart = new Cart()` only stops you from pointing `cart` at another object. You can still call `cart.items.push(...)`.\n\nIn Swift, `let` on a struct freezes everything inside it. You cannot change any property, not even a `var` one, and you cannot call `mutating` methods. To change a struct, store it in a `var`. Use `let` everywhere else. The compiler warns you when a `var` is never changed." },

    { t: "h", text: "Computed properties and observers" },
    { t: "p", text: "A **computed property** has no stored value. It runs its code each time you read it. It is the same idea as a `get` accessor in a TypeScript class. A computed property is always a `var`, and you must write its type." },
    {
      t: "compare",
      title: "A getter becomes a computed property",
      rnLang: "ts",
      rn: `class Rectangle {
  constructor(public width: number, public height: number) {}

  get area(): number {
    return this.width * this.height;
  }
}

const r = new Rectangle(4, 5);
console.log(r.area); // 20
r.width = 10;
console.log(r.area); // 50`,
      swift: `struct Rectangle {
    var width: Double
    var height: Double

    var area: Double {
        width * height
    }
}

var r = Rectangle(width: 4, height: 5)
print(r.area)    // 20.0
r.width = 10
print(r.area)    // 50.0`,
      check: "run",
      note: "You read it like a stored property: `r.area`, with no `()`."
    },
    { t: "p", text: "A computed property can also have a setter. Inside `set`, the new value is called `newValue`." },
    {
      t: "code",
      check: "run",
      code: `struct Temperature {
    var celsius: Double

    var fahrenheit: Double {
        get { celsius * 9 / 5 + 32 }
        set { celsius = (newValue - 32) * 5 / 9 }
    }
}

var temp = Temperature(celsius: 20)
print(temp.fahrenheit)

temp.fahrenheit = 212
print(temp.celsius)`,
      output: `68.0
100.0`
    },
    { t: "p", text: "A **property observer** runs code when a stored property changes. `didSet` runs after the change and gives you `oldValue`. `willSet` runs before the change and gives you `newValue`.\n\nTypeScript has no direct equivalent. You would write a private field with a getter and a setter." },
    {
      t: "compare",
      title: "React to a change",
      rnLang: "ts",
      rn: `class Player {
  private _score = 0;

  get score() {
    return this._score;
  }
  set score(value: number) {
    const old = this._score;
    this._score = value;
    console.log(\`Score changed from \${old} to \${value}\`);
  }
}

const p = new Player();
p.score = 10; // Score changed from 0 to 10
p.score += 5; // Score changed from 10 to 15`,
      swift: `struct Player {
    var score = 0 {
        didSet {
            print("Score changed from \\(oldValue) to \\(score)")
        }
    }
}

var p = Player()
p.score = 10    // Score changed from 0 to 10
p.score += 5    // Score changed from 10 to 15`,
      check: "run",
      note: "Observers do not run when the value is first set, for example in `Player(score: 3)`. They only run on later changes."
    },
    { t: "tip", title: "In SwiftUI views, use .onChange", text: "Inside a SwiftUI view you react to state changes with `.onChange(of:)`, not with `didSet`. See [useEffect → .task & .onChange](#effects). `didSet` is still useful in your own model types." },

    { t: "h", text: "Static properties and methods" },
    { t: "p", text: "A `static` property or method belongs to the type itself, not to one value. It works like `static` in a TypeScript class. You use it through the type name: `Theme.defaultColor`.\n\nWhen Swift already knows the type, you can leave the type name out and start with a dot: `.dark` instead of `Theme.dark`. SwiftUI uses this everywhere. `.blue`, `.headline` and `.rect(cornerRadius: 12)` are all static members." },
    {
      t: "compare",
      title: "Values that belong to the type",
      rnLang: "ts",
      rn: `class Theme {
  static readonly defaultColor = "blue";
  static readonly dark = new Theme("black");

  constructor(public background: string) {}

  static make(dark: boolean): Theme {
    return dark ? Theme.dark : new Theme("white");
  }
}

console.log(Theme.defaultColor);           // blue
console.log(Theme.make(true).background);  // black`,
      swift: `struct Theme {
    var background: String

    static let defaultColor = "blue"
    static let dark = Theme(background: "black")

    static func make(dark: Bool) -> Theme {
        dark ? .dark : Theme(background: "white")
    }
}

print(Theme.defaultColor)                  // blue
print(Theme.make(dark: true).background)   // black

let light: Theme = .make(dark: false)      // type is known, so ".make" works
print(light.background)                    // white`,
      check: "run",
      note: "A `static let` is created once, the first time you use it. It is a good place for shared constants and sample data."
    },

    { t: "h", text: "Structs are copied, classes are shared" },
    { t: "p", text: "This is the most important idea on this page.\n\nIn TypeScript, every object and array is a **reference**. When you write `const b = a`, both names point to the same object. A change through `b` is visible through `a`.\n\nA Swift struct is a **value type**. When you assign it to a new variable, pass it to a function, or return it, Swift makes a **copy**. Each copy is independent. In Swift, `Array`, `Dictionary`, `Set`, `String` and `Int` are all structs, so they are copied too." },
    {
      t: "compare",
      title: "Assigning makes a copy",
      rnLang: "ts",
      rn: `const a = { name: "Ada", score: 1 };
const b = a;           // same object
b.score = 99;
console.log(a.score);  // 99
console.log(b.score);  // 99

const list1 = [1, 2];
const list2 = list1;   // same array
list2.push(3);
console.log(list1);    // [1, 2, 3]
console.log(list2);    // [1, 2, 3]`,
      swift: `struct Player {
    var name: String
    var score: Int
}

let a = Player(name: "Ada", score: 1)
var b = a             // a copy
b.score = 99
print(a.score)        // 1
print(b.score)        // 99

let list1 = [1, 2]
var list2 = list1     // arrays are structs, so this is a copy too
list2.append(3)
print(list1)          // [1, 2]
print(list2)          // [1, 2, 3]`,
      check: "run",
      note: "Copies are cheap. Arrays and strings use **copy on write**: two copies share the same memory until one of them changes."
    },
    { t: "p", text: "A **class** is a **reference type**, like a TypeScript object. Assigning a class value does not copy it. Both names point to the same object, so a change through one name is visible through the other. `===` checks if two names point to the same object." },
    {
      t: "compare",
      title: "A class is shared",
      rnLang: "ts",
      rn: `class Account {
  constructor(public owner: string, public balance: number) {}

  deposit(amount: number) {
    this.balance += amount;
  }
}

const mine = new Account("Ada", 100);
const shared = mine;          // same object
shared.deposit(50);
console.log(mine.balance);    // 150
console.log(mine === shared); // true`,
      swift: `class Account {
    var owner: String
    var balance: Double

    init(owner: String, balance: Double) {
        self.owner = owner
        self.balance = balance
    }

    func deposit(_ amount: Double) {
        balance += amount
    }
}

let mine = Account(owner: "Ada", balance: 100)
let shared = mine            // same object, not a copy
shared.deposit(50)
print(mine.balance)          // 150.0
print(mine === shared)       // true`,
      check: "run",
      note: "Classes do not get a memberwise initializer, so you write `init` yourself. Class methods do not need `mutating`. And `let mine` works like TypeScript `const`: you cannot point `mine` at another object, but you can change its properties."
    },
    { t: "p", text: "Here are both in one program, so you can see the difference in the output." },
    {
      t: "code",
      check: "run",
      code: `struct PointValue {
    var x = 0
}

final class PointObject {
    var x = 0
}

let v1 = PointValue()
var v2 = v1        // copy
v2.x = 5

let r1 = PointObject()
let r2 = r1        // same object
r2.x = 5

print("struct: v1.x = \\(v1.x), v2.x = \\(v2.x)")
print("class:  r1.x = \\(r1.x), r2.x = \\(r2.x)")`,
      output: `struct: v1.x = 0, v2.x = 5
class:  r1.x = 5, r2.x = 5`
    },
    { t: "warn", title: "Changing a copy does not change the original", text: "This is the most common struct bug. You take an item out of an array, change it, and nothing happens to the array, because you changed a copy. Change the array element directly instead, with its index." },
    {
      t: "code",
      check: "run",
      code: `struct Todo {
    var title: String
    var done = false
}

var todos = [Todo(title: "Buy milk"), Todo(title: "Call Sam")]

var first = todos[0]   // a copy
first.done = true
print(todos[0].done)   // still false

todos[0].done = true   // changes the element inside the array
print(todos[0].done)`,
      output: `false
true`
    },

    { t: "h", text: "Classes: init, inheritance and final" },
    { t: "p", text: "A class can **inherit** from one other class. The child class gets the parent's properties and methods. To replace a parent method, write `override`. To call the parent version, use `super`, like in TypeScript.\n\nMark a class `final` when nobody should inherit from it. The compiler can then call its methods a little faster, and readers know the class is complete. Most of your classes should be `final`." },
    {
      t: "compare",
      title: "Inheritance",
      rnLang: "ts",
      rn: `class Vehicle {
  constructor(public wheels: number) {}

  describe(): string {
    return \`A vehicle with \${this.wheels} wheels\`;
  }
}

class Bike extends Vehicle {
  constructor() {
    super(2);
  }

  override describe(): string {
    return "A bike. " + super.describe();
  }
}

console.log(new Bike().describe());
// A bike. A vehicle with 2 wheels`,
      swift: `class Vehicle {
    let wheels: Int

    init(wheels: Int) {
        self.wheels = wheels
    }

    func describe() -> String {
        "A vehicle with \\(wheels) wheels"
    }
}

final class Bike: Vehicle {
    init() {
        super.init(wheels: 2)
    }

    override func describe() -> String {
        "A bike. " + super.describe()
    }
}

print(Bike().describe())   // A bike. A vehicle with 2 wheels`,
      check: "run",
      note: "Structs cannot inherit from other structs. To share behavior between structs, Swift uses protocols. See [Protocols & generics](#swift-protocols)."
    },
    {
      t: "code",
      check: "error",
      expect: "inheritance from a final class",
      code: `final class Bike {
    var gears = 1
}

class ElectricBike: Bike {}
// error: inheritance from a final class 'Bike'`
    },
    { t: "p", text: "A class with a property that has no default value must have an `init`. Without one, the build fails." },
    {
      t: "code",
      check: "error",
      expect: "has no initializers",
      code: `class Person {
    var name: String
}
// error: class 'Person' has no initializers`
    },

    { t: "h", text: "When to use a class" },
    { t: "p", text: "Start with a struct. Swift's own types are mostly structs, and SwiftUI views are structs. Copies are safe, because other parts of the app cannot change your copy.\n\nChoose a class when you need **one shared object** that several parts of the app read and change, and everyone must see the same changes." },
    {
      t: "list",
      items: [
        "**Shared app state.** In SwiftUI, a model that many screens share is an `@Observable` class. See [Context & stores → @Observable](#shared-state).",
        "**Identity matters.** Two objects with the same data are still two different things, like two open network connections.",
        "**An Apple API needs a class.** Some older APIs want a subclass of `NSObject`, for example a delegate.",
        "**Inheritance.** You need to subclass an existing class."
      ]
    },
    {
      t: "table",
      head: ["", "struct", "class"],
      rows: [
        ["Kind of type", "Value type: copied", "Reference type: shared"],
        ["Free memberwise `init`", "Yes", "No, write `init` yourself"],
        ["Changing properties in a method", "Needs `mutating`", "Allowed"],
        ["`let` constant", "Nothing inside can change", "Properties can still change"],
        ["Inheritance", "No (use protocols)", "Yes, one parent class"],
        ["Same object check", "Not possible, only `==` on values", "`===`"],
        ["Use it for", "Most data: models, settings, views", "Shared state, identity, Apple APIs that need a class"]
      ]
    },

    { t: "h", text: "Extensions" },
    { t: "p", text: "An **extension** adds code to a type that already exists. It can add methods, computed properties, initializers and protocol conformances. It works on your own types and on Swift's types, like `Int` and `String`.\n\nIn TypeScript, changing `String.prototype` is a bad idea, so you write helper functions instead. In Swift, extensions are normal and safe. The compiler checks them, and they do not change the type for code in other modules. A **module** is one app or one library." },
    {
      t: "compare",
      title: "Helpers become extensions",
      rnLang: "ts",
      rn: `function isEven(n: number): boolean {
  return n % 2 === 0;
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

console.log(isEven(4));                // true
console.log(initials("Ada Lovelace")); // AL`,
      swift: `extension Int {
    var isEven: Bool {
        self % 2 == 0
    }
}

extension String {
    var initials: String {
        split(separator: " ")
            .map { String($0.prefix(1)) }
            .joined()
    }
}

print(4.isEven)                  // true
print("Ada Lovelace".initials)   // AL`,
      check: "run",
      note: "Inside an extension, `self` is the value you call it on: the number `4` or the string `\"Ada Lovelace\"`. Autocomplete in Xcode shows your extensions next to the built-in methods."
    },
    { t: "p", text: "Swift developers also use extensions to organize their own types. One extension holds the formatting code, another holds the sample data. An extension cannot add a **stored** property, only computed ones." },
    {
      t: "code",
      check: "error",
      expect: "extensions must not contain stored properties",
      code: `extension String {
    var nickname = ""
    // error: extensions must not contain stored properties
}`
    },

    { t: "h", text: "Access control" },
    { t: "p", text: "**Access control** decides which code can see a property or method. The default is `internal`, which means \"anywhere in this app\". Most of the time you only add `private` to hide details inside a type." },
    {
      t: "table",
      head: ["Keyword", "Who can use it", "Closest TypeScript idea"],
      rows: [
        ["`private`", "Only this type, and its extensions in the same file", "`private` or a `#field`"],
        ["`fileprivate`", "Any code in the same file", "A value in a file that you do not export"],
        ["`internal` (default)", "Any code in the same module (your app)", "Code inside one package"],
        ["`public`", "Other modules too, for example users of your library", "`export` from a package"],
        ["`private(set)`", "Anyone can read it, only this type can change it", "A `readonly` property with a private setter"]
      ]
    },
    {
      t: "code",
      check: "run",
      code: `struct Wallet {
    private(set) var balance = 0   // read anywhere, write only inside Wallet
    private var history: [Int] = []

    mutating func add(_ amount: Int) {
        balance += amount
        history.append(amount)
    }
}

var wallet = Wallet()
wallet.add(20)
wallet.add(5)
print(wallet.balance)`,
      output: `25`,
      note: "Code outside `Wallet` can read `balance` but not change it. `wallet.balance = 100` fails with *cannot assign to property: 'balance' setter is inaccessible*. So the only way to change the balance is `add(_:)`."
    },

    { t: "h", text: "Equatable without writing code" },
    { t: "p", text: "In TypeScript, `===` on two objects checks if they are the same object. Two objects with the same content are not equal, so you need a deep-equal helper.\n\nIn Swift, add `Equatable` after the struct name. Swift then writes `==` for you. It compares every stored property. `Equatable` is a **protocol**, a list of abilities a type promises to have. You will learn protocols on [Protocols & generics](#swift-protocols)." },
    {
      t: "compare",
      title: "Comparing by content",
      rnLang: "ts",
      rn: `const a = { x: 1, y: 2 };
const b = { x: 1, y: 2 };

console.log(a === b); // false (two objects)
console.log(
  JSON.stringify(a) === JSON.stringify(b)
); // true`,
      swift: `struct Point: Equatable {
    var x: Int
    var y: Int
}

let a = Point(x: 1, y: 2)
let b = Point(x: 1, y: 2)

print(a == b)                   // true
print(a != Point(x: 0, y: 0))   // true`,
      check: "run",
      note: "Add `Hashable` too (`struct Point: Hashable`) and Swift also writes the code that lets you put points in a `Set` or use them as dictionary keys."
    },
    {
      t: "code",
      check: "error",
      expect: "binary operator '==' cannot be applied to two 'Point' operands",
      code: `struct Point {
    var x: Int
    var y: Int
}

func same(_ a: Point, _ b: Point) -> Bool {
    a == b
    // error: binary operator '==' cannot be applied to two 'Point' operands
}`,
      note: "Without `: Equatable`, there is no `==` for your type. The fix is one word."
    },

    { t: "h", text: "TypeScript to Swift, side by side" },
    {
      t: "map",
      title: "Types cheat sheet",
      rows: [
        ["`type Product = { ... }`", "`struct Product { ... }`", "A real type with a free memberwise initializer."],
        ["`{ name: \"Shirt\", price: 25 }`", "`Product(name: \"Shirt\", price: 25)`", "No object literals. Labels follow the property order."],
        ["`constructor(...)`", "`init(...)`", "Called without `new`."],
        ["a constructor that can fail", "`init?(...)`", "Returns an optional."],
        ["a method that changes `this`", "`mutating func`", "Only for structs and enums."],
        ["`get area() { }`", "`var area: Double { ... }`", "A computed property."],
        ["`set area(v) { }`", "`set { ... newValue ... }`", "Inside a computed property."],
        ["a setter that logs changes", "`didSet { ... oldValue ... }`", "A property observer."],
        ["`static`", "`static`", "Use it with a leading dot when the type is known: `.dark`."],
        ["objects are shared", "structs are copied", "Classes are shared, like TypeScript objects."],
        ["`class B extends A`", "`class B: A`", "Only classes can inherit. Use `final` to stop it."],
        ["helper functions for built-in types", "`extension String { ... }`", "No stored properties in extensions."],
        ["`private`, `export`", "`private`, `internal`, `public`", "`internal` is the default."],
        ["deep-equal helper", "`: Equatable`", "Swift writes `==` for you."]
      ]
    },

    {
      t: "exercise",
      title: "A cart with a total",
      prompt: "Make a `CartItem` struct with `name` (String), `price` (Double) and `quantity` (Int, default `1`).\n\nMake a `Cart` struct with an `items` array. Give it a `mutating func add(_ item: CartItem)`, and a computed property `total` that adds up `price * Double(quantity)` for every item.\n\nThen add an extension on `Cart` with a computed property `label` that returns text like `3 items, total 31.0`, where the number of items is the sum of all quantities.\n\nAdd a mug (12.0) and two shirts (9.5 each), then print `cart.label`.",
      hint: "Inside `total`, start with `var sum = 0.0` and loop over `items`. You need `Double(quantity)` because Swift does not mix `Int` and `Double` automatically.",
      solution: `struct CartItem {
    var name: String
    var price: Double
    var quantity = 1
}

struct Cart {
    var items: [CartItem] = []

    mutating func add(_ item: CartItem) {
        items.append(item)
    }

    var total: Double {
        var sum = 0.0
        for item in items {
            sum += item.price * Double(item.quantity)
        }
        return sum
    }
}

extension Cart {
    var label: String {
        var count = 0
        for item in items {
            count += item.quantity
        }
        return "\\(count) items, total \\(total)"
    }
}

var cart = Cart()
cart.add(CartItem(name: "Mug", price: 12))
cart.add(CartItem(name: "Shirt", price: 9.5, quantity: 2))
print(cart.label)`,
      check: "run",
      output: `3 items, total 31.0`,
      explain: "`cart` must be a `var` because `add` is `mutating`. With the tools from [Arrays, dictionaries & sets](#swift-collections), `total` can also be written as `items.reduce(0) { $0 + $1.price * Double($1.quantity) }`."
    },
    {
      t: "exercise",
      title: "Copy or share?",
      prompt: "Write a struct `Score` and a final class `ScoreBox`. Both have one property `value` that starts at `0`.\n\nFor each one: create a first instance, assign it to a second name, set `value` to `10` through the second name, then print the first one's value.\n\nThe output must be `Score: 0` and then `ScoreBox: 10`.",
      hint: "The struct copy must be a `var` so you can change it. The class names can both be `let`, because you change a property, not the reference.",
      solution: `struct Score {
    var value = 0
}

final class ScoreBox {
    var value = 0
}

let first = Score()
var second = first
second.value = 10
print("Score: \\(first.value)")

let box1 = ScoreBox()
let box2 = box1
box2.value = 10
print("ScoreBox: \\(box1.value)")`,
      check: "run",
      output: `Score: 0
ScoreBox: 10`,
      explain: "The struct was copied, so `first` keeps `0`. The class was shared, so `box1` and `box2` are the same object and both show `10`."
    },
    {
      t: "quiz",
      q: "`Point` is a struct. What does this print? `var a = Point(x: 1)` then `var b = a`, `b.x = 5`, `print(a.x)`",
      options: ["`1`", "`5`", "It does not compile", "`nil`"],
      answer: 0,
      why: "Structs are value types. `var b = a` makes a copy, so changing `b` does not change `a`. If `Point` were a class, it would print `5`."
    },
    {
      t: "quiz",
      q: "Why does a struct method that changes a property need the word `mutating`?",
      options: [
        "It makes the method run faster",
        "Struct methods cannot change `self` unless they are marked, so the compiler can stop changes to `let` values",
        "It makes the method private",
        "Every method in Swift needs it"
      ],
      answer: 1,
      why: "A struct in a `let` must never change. `mutating` marks the methods that change it, so the compiler only allows them on a `var`. Classes do not use `mutating`."
    }
  ]
});

GUIDE.add({
  id: "swift-enums",
  section: "swift",
  order: 7,
  title: "Enums & pattern matching",
  navTitle: "Enums",
  rn: ["union types", "discriminated unions", "enum", "switch", "never"],
  swift: ["enum", "case", "rawValue", "CaseIterable", "switch", "if case", "Optional"],
  summary: "Swift enums replace TypeScript string unions and discriminated unions. You will learn raw values, `CaseIterable`, associated values and pattern matching, and why SwiftUI code models a screen as one enum: idle, loading, loaded or failed.",
  minutes: 24,
  blocks: [
    { t: "h", text: "Enums vs string unions" },
    { t: "p", text: "In TypeScript you often limit a value to a few strings: `type Direction = \"north\" | \"south\" | \"east\" | \"west\"`.\n\nIn Swift you write an **enum** (short for enumeration). An enum is a type with a fixed list of **cases**. A value of that type is always exactly one of the cases. The big difference: Swift cases are not strings. `.north` is a value of type `Direction`, and a typo is a compile error." },
    {
      t: "compare",
      title: "A fixed list of values",
      rnLang: "ts",
      rn: `type Direction = "north" | "south" | "east" | "west";

let heading: Direction = "north";
heading = "west";
console.log(heading); // west

function arrow(d: Direction): string {
  switch (d) {
    case "north": return "up";
    case "south": return "down";
    case "east": return "right";
    case "west": return "left";
  }
}

console.log(arrow("north")); // up`,
      swift: `enum Direction {
    case north, south, east, west
}

var heading = Direction.north
heading = .west               // the type is known, so .west is enough
print(heading)                // west

func arrow(for direction: Direction) -> String {
    switch direction {
    case .north: return "up"
    case .south: return "down"
    case .east: return "right"
    case .west: return "left"
    }
}

print(arrow(for: .north))     // up`,
      check: "run",
      note: "You can write the cases on one line, separated by commas, or one `case` per line. Swift's `switch` does not fall through to the next case, so you never write `break`."
    },
    { t: "rn", title: "Cases are values, not strings", text: "In TypeScript, `\"north\"` is still a string. The type checker only limits which strings are allowed. In Swift, `Direction.north` is its own value. You cannot pass the string `\"north\"` where a `Direction` is expected.\n\nA typo like `heading = .nort` fails with *type 'Direction' has no member 'nort'*. When you need text, use a raw value, shown below." },

    { t: "h", text: "Exhaustive switch" },
    { t: "p", text: "A `switch` over an enum must handle **every** case. This is called an **exhaustive** switch. If you forget a case, the build fails.\n\nIn TypeScript you get the same safety only with a trick: a `default` branch that assigns the value to `never`. In Swift it is built in. When you add a new case later, the compiler shows you every `switch` that needs updating." },
    {
      t: "compare",
      title: "Forgetting a case",
      rnLang: "ts",
      rn: `type Light = "red" | "yellow" | "green";

function action(light: Light): string {
  switch (light) {
    case "red": return "Stop";
    case "green": return "Go";
    default: {
      const unhandled: never = light;
      // error: Type '"yellow"' is not assignable to type 'never'.
      return unhandled;
    }
  }
}`,
      swift: `enum Light {
    case red, yellow, green
}

func action(for light: Light) -> String {
    switch light {
    case .red: return "Stop"
    case .green: return "Go"
    }
    // error: switch must be exhaustive
}`,
      check: "error",
      note: "Xcode shows a **Fix** button next to this error. It adds the missing `case .yellow:` for you."
    },
    { t: "p", text: "One `case` can match several values. Separate them with commas." },
    {
      t: "code",
      check: "run",
      code: `enum Light {
    case red, yellow, green
}

func canCross(_ light: Light) -> Bool {
    switch light {
    case .green:
        return true
    case .red, .yellow:
        return false
    }
}

print(canCross(.green))
print(canCross(.yellow))`,
      output: `true
false`
    },
    { t: "warn", title: "Avoid default for your own enums", text: "A `default:` branch makes any switch exhaustive. But it also hides new cases. If you add `.flashing` to `Light` later, a switch with `default` still compiles with no error and no warning, and the new case goes to the wrong branch. List the cases instead.\n\nFor enums from Apple frameworks, which can get new cases in a future iOS, Swift has `@unknown default:`. It catches future cases, and the compiler still warns you if you forget a case that exists today." },

    { t: "h", text: "Raw values" },
    { t: "p", text: "An enum can give every case a **raw value**: a `String` or a number that is stored with the case. Write the raw value type after the enum name, like `enum Size: String`.\n\n`.rawValue` reads it. To go the other way, `Size(rawValue: \"L\")` creates a case from a raw value. It returns an optional, because the text might not match any case." },
    {
      t: "compare",
      title: "Cases with text values",
      rnLang: "ts",
      rn: `enum Size {
  Small = "S",
  Medium = "M",
  Large = "L",
}

console.log(Size.Medium); // M

const fromServer: string = "L";
const sizes = Object.values(Size) as string[];
const size = sizes.includes(fromServer)
  ? (fromServer as Size)
  : undefined;
console.log(size ?? Size.Medium); // L`,
      swift: `enum Size: String {
    case small = "S"
    case medium = "M"
    case large = "L"
}

print(Size.medium.rawValue)      // M

let fromServer = "L"
let size = Size(rawValue: fromServer)   // Size?
print(size ?? .medium)           // large
print(Size(rawValue: "XXL") == nil)     // true`,
      check: "run",
      note: "`print(size ?? .medium)` shows the case name, `large`. The raw value is `L`."
    },
    { t: "p", text: "You do not always have to write the raw values. For `String`, Swift uses the case name. For `Int`, Swift counts up from `0`, or from the first number you give." },
    {
      t: "code",
      check: "run",
      code: `enum Theme: String {
    case light, dark, system
}

enum Weekday: Int {
    case monday = 1, tuesday, wednesday, thursday, friday
}

print(Theme.dark.rawValue)
print(Weekday.wednesday.rawValue)

if let day = Weekday(rawValue: 5) {
    print(day)
}`,
      output: `dark
3
friday`,
      note: "String raw values are a good fit for values you save or send: settings, JSON fields, URL parts. On [Protocols & generics](#swift-protocols) you will see that such an enum can be decoded from JSON directly."
    },

    { t: "h", text: "Listing every case with CaseIterable" },
    { t: "p", text: "Add `CaseIterable` after the enum name, and Swift creates `allCases`: an array with every case, in the order you wrote them. In TypeScript you would keep a separate array and build the type from it." },
    {
      t: "compare",
      title: "Every case, as an array",
      rnLang: "ts",
      rn: `const themes = ["light", "dark", "system"] as const;
type Theme = (typeof themes)[number];

for (const theme of themes) {
  console.log(theme);
}
// light
// dark
// system

console.log(themes.length); // 3`,
      swift: `enum Theme: String, CaseIterable {
    case light, dark, system
}

for theme in Theme.allCases {
    print(theme.rawValue)
}
// light
// dark
// system

print(Theme.allCases.count)   // 3`,
      check: "run",
      note: "This is how you fill a SwiftUI `Picker` with every option: `ForEach(Theme.allCases, id: \\.self)`. See [Pickers & dates](#pickers)."
    },

    { t: "h", text: "Associated values" },
    { t: "p", text: "Each case of an enum can carry its own data. This data is called an **associated value**. Different cases can carry different data, or none.\n\nThis is what a **discriminated union** does in TypeScript. There you add a tag field like `type`, and each variant has its own fields. In Swift, the case name is the tag, and the data is attached to the case." },
    {
      t: "compare",
      title: "A discriminated union becomes an enum",
      rnLang: "ts",
      rn: `type Payment =
  | { type: "cash" }
  | { type: "card"; last4: string }
  | { type: "voucher"; code: string; amount: number };

const payments: Payment[] = [
  { type: "cash" },
  { type: "card", last4: "4242" },
  { type: "voucher", code: "SPRING", amount: 10 },
];

for (const p of payments) {
  switch (p.type) {
    case "cash":
      console.log("Cash");
      break;
    case "card":
      console.log(\`Card ending \${p.last4}\`);
      break;
    case "voucher":
      console.log(\`Voucher \${p.code}: \${p.amount}\`);
      break;
  }
}
// Cash
// Card ending 4242
// Voucher SPRING: 10`,
      swift: `enum Payment {
    case cash
    case card(last4: String)
    case voucher(code: String, amount: Double)
}

let payments: [Payment] = [
    .cash,
    .card(last4: "4242"),
    .voucher(code: "SPRING", amount: 10),
]

for payment in payments {
    switch payment {
    case .cash:
        print("Cash")
    case .card(let last4):
        print("Card ending \\(last4)")
    case .voucher(let code, let amount):
        print("Voucher \\(code): \\(amount)")
    }
}
// Cash
// Card ending 4242
// Voucher SPRING: 10.0`,
      check: "run",
      note: "`case .card(let last4)` matches a card payment and puts its data in a new constant `last4`. This is called **value binding**."
    },
    { t: "rn", title: "The data lives inside the case", text: "In TypeScript, every variant is an object, and you read `p.last4` after you check `p.type`. In Swift there is no `payment.last4` property at all. The only way to reach the data is to match the case. So you can never read card data from a cash payment by mistake." },

    { t: "h", text: "Pattern matching in switch" },
    { t: "p", text: "A `case` in a switch is a **pattern**: a shape that the value must match. Patterns can do more than name a case." },
    {
      t: "list",
      items: [
        "`case let .voucher(code, amount)` binds all the values. The `let` in front covers every name.",
        "`_` ignores a value you do not need.",
        "`where` adds a condition.",
        "A case name alone, like `case .card:`, matches the case and ignores its data."
      ]
    },
    { t: "p", text: "Swift checks the cases from top to bottom. The first match wins." },
    {
      t: "code",
      check: "run",
      code: `enum Payment {
    case cash
    case card(last4: String)
    case voucher(code: String, amount: Double)
}

func describe(_ payment: Payment) -> String {
    switch payment {
    case .cash:
        return "Pay at the counter"
    case let .voucher(code, amount) where amount >= 50:
        return "Big voucher \\(code)"
    case .voucher(_, let amount):
        return "Voucher worth \\(amount)"
    case .card:
        return "Card payment"
    }
}

print(describe(.voucher(code: "VIP", amount: 80)))
print(describe(.voucher(code: "SPRING", amount: 10)))
print(describe(.card(last4: "1234")))
print(describe(.cash))`,
      output: `Big voucher VIP
Voucher worth 10.0
Card payment
Pay at the counter`,
      note: "The `where` case must come before the general `.voucher` case. In the other order, the general case would match every voucher first."
    },

    { t: "h", text: "if case: match one case" },
    { t: "p", text: "Sometimes you only care about one case, and a full switch is too long. `if case` checks one pattern. Read the `=` as \"matches\", not as an assignment. `guard case` works the same way, with an early exit." },
    {
      t: "compare",
      title: "Check for one case",
      rnLang: "ts",
      rn: `type Payment =
  | { type: "cash" }
  | { type: "card"; last4: string };

const payment: Payment = { type: "card", last4: "4242" };

if (payment.type === "card") {
  console.log(\`Card ending \${payment.last4}\`);
}

if (payment.type === "cash") {
  console.log("Cash");
} else {
  console.log("Not cash");
}`,
      swift: `enum Payment {
    case cash
    case card(last4: String)
}

let payment = Payment.card(last4: "4242")

if case .card(let last4) = payment {
    print("Card ending \\(last4)")   // Card ending 4242
}

if case .cash = payment {
    print("Cash")
} else {
    print("Not cash")               // Not cash
}`,
      check: "run",
      note: "Enums **without** associated values can also use `==`, for example `if light == .red`. Enums **with** associated values need `: Equatable` after the name before you can use `==`."
    },

    { t: "h", text: "Methods and computed properties on enums" },
    { t: "p", text: "Enums can have methods, computed properties and `static` members, like structs. Inside them, `switch self` looks at the current case. This keeps the logic next to the data, instead of in helper functions spread around the app.\n\nA `mutating` method can even change `self` to another case." },
    {
      t: "compare",
      title: "Logic that belongs to the enum",
      rnLang: "ts",
      rn: `type Light = "red" | "yellow" | "green";

function label(light: Light): string {
  switch (light) {
    case "red": return "Stop";
    case "yellow": return "Slow down";
    case "green": return "Go";
  }
}

function next(light: Light): Light {
  switch (light) {
    case "red": return "green";
    case "green": return "yellow";
    case "yellow": return "red";
  }
}

let light: Light = "red";
console.log(label(light)); // Stop
light = next(light);
console.log(light, label(light)); // green Go`,
      swift: `enum TrafficLight {
    case red, yellow, green

    var label: String {
        switch self {
        case .red: "Stop"
        case .yellow: "Slow down"
        case .green: "Go"
        }
    }

    mutating func next() {
        switch self {
        case .red: self = .green
        case .green: self = .yellow
        case .yellow: self = .red
        }
    }
}

var light = TrafficLight.red
print(light.label)             // Stop
light.next()
print(light, light.label)      // green Go`,
      check: "run",
      note: "Since Swift 5.9, `switch` and `if` can be expressions. In `label`, each case gives a value, so no `return` is needed."
    },

    { t: "h", text: "An enum for screen state" },
    { t: "p", text: "In React, a screen that loads data often has three pieces of state: `isLoading`, `error` and `data`. They can get into combinations that make no sense, like `isLoading` being `true` while `error` is also set. Every render has to guess which one wins.\n\nAn enum with associated values fixes this. The screen is in **exactly one** state, and each state carries only the data it needs. An error message only exists in the `failed` case. A list of items only exists in the `loaded` case." },
    {
      t: "compare",
      title: "Idle, loading, loaded, failed",
      rnLang: "ts",
      rn: `type ScreenState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "loaded"; items: T[] }
  | { status: "failed"; message: string };

function render(state: ScreenState<string>): string {
  switch (state.status) {
    case "idle":
      return "Pull to refresh";
    case "loading":
      return "Loading...";
    case "loaded":
      return state.items.length === 0
        ? "No orders yet"
        : state.items.join(", ");
    case "failed":
      return \`Error: \${state.message}\`;
  }
}`,
      swift: `enum ScreenState<Item> {
    case idle
    case loading
    case loaded([Item])
    case failed(String)
}

func render(_ state: ScreenState<String>) -> String {
    switch state {
    case .idle:
        "Pull to refresh"
    case .loading:
        "Loading..."
    case .loaded(let items) where items.isEmpty:
        "No orders yet"
    case .loaded(let items):
        items.joined(separator: ", ")
    case .failed(let message):
        "Error: \\(message)"
    }
}

var state = ScreenState<String>.idle
print(render(state))       // Pull to refresh
state = .loading
print(render(state))       // Loading...
state = .loaded([])
print(render(state))       // No orders yet
state = .loaded(["Order 1", "Order 2"])
print(render(state))       // Order 1, Order 2
state = .failed("No internet connection")
print(render(state))       // Error: No internet connection`,
      check: "run",
      note: "`<Item>` makes the enum **generic**: it works with any type of item. You will learn generics on [Protocols & generics](#swift-protocols). Associated values do not need labels: `loaded([Item])` is fine."
    },
    { t: "p", text: "SwiftUI uses this pattern all the time. A view keeps the state in one `@State` property, and its `body` switches over it. Each case draws a different view. Here is a short preview of what that looks like. The full version is on [Loading, empty & error states](#loading)." },
    {
      t: "code",
      check: "ios",
      file: "OrdersView.swift",
      code: `import SwiftUI

enum LoadState {
    case loading
    case loaded([String])
    case failed(String)
}

struct OrdersView: View {
    @State private var state = LoadState.loading

    var body: some View {
        switch state {
        case .loading:
            ProgressView()
        case .loaded(let orders):
            List(orders, id: \\.self) { order in
                Text(order)
            }
        case .failed(let message):
            ContentUnavailableView(
                "Could not load orders",
                systemImage: "wifi.slash",
                description: Text(message)
            )
        }
    }
}

#Preview {
    OrdersView()
}`,
      note: "The compiler checks this `switch` like any other. If you add a case to `LoadState`, the view stops compiling until you decide what to show for it."
    },

    { t: "h", text: "Optional is an enum" },
    { t: "p", text: "The `Optional` type from the [Optionals](#swift-optionals) page is a normal enum from the Swift standard library. In a simplified form, it looks like this:\n\n`enum Optional<Wrapped> { case none; case some(Wrapped) }`\n\n`nil` is another way to write `.none`. A value in the box is `.some(value)`. So everything on this page works on optionals too. `if let` is a short form of `if case .some(let value) = optional`." },
    {
      t: "code",
      check: "run",
      code: `func greet(_ nickname: String?) -> String {
    switch nickname {
    case .some(let name):
        return "Hello, \\(name)"
    case .none:
        return "Hello, guest"
    }
}

// "years?" is short for ".some(let years)"
func ageGroup(_ age: Int?) -> String {
    switch age {
    case let years? where years >= 18:
        return "Adult"
    case let years?:
        return "Child, \\(years)"
    case nil:
        return "Age unknown"
    }
}

print(greet("Ada"))
print(greet(nil))
print(ageGroup(36))
print(ageGroup(9))
print(ageGroup(nil))`,
      output: `Hello, Ada
Hello, guest
Adult
Child, 9
Age unknown`
    },

    { t: "h", text: "TypeScript to Swift, side by side" },
    {
      t: "map",
      title: "Enums cheat sheet",
      rows: [
        ["`type D = \"north\" | \"south\"`", "`enum D { case north, south }`", "Cases are values, not strings."],
        ["`enum Size { Small = \"S\" }`", "`enum Size: String { case small = \"S\" }`", "Read it with `.rawValue`."],
        ["check a string against the enum values", "`Size(rawValue: \"S\")`", "Returns `Size?`."],
        ["`const all = [...] as const`", "`enum X: CaseIterable` and `X.allCases`", "Every case, in order."],
        ["`{ type: \"card\"; last4: string }`", "`case card(last4: String)`", "An associated value."],
        ["`switch (p.type)` and `case \"card\":`", "`switch p` and `case .card(let last4):`", "Value binding gives you the data."],
        ["the `never` exhaustive check", "built in", "A switch must cover every case."],
        ["`default:`", "`default:`", "Avoid it for your own enums. It hides new cases."],
        ["`if (p.type === \"card\")`", "`if case .card(let last4) = p`", "Read `=` as \"matches\"."],
        ["helper functions that take the union", "methods and computed properties", "Use `switch self` inside."],
        ["`isLoading` + `error` + `data`", "`enum ScreenState { ... }`", "One state at a time. No impossible combinations."],
        ["`T | undefined`", "`Optional<T>`", "An enum with `.none` and `.some(value)`."]
      ]
    },

    {
      t: "exercise",
      title: "Download status messages",
      prompt: "Make an enum `DownloadStatus` with four cases: `waiting`, `downloading(percent: Int)`, `finished(fileName: String)` and `failed(reason: String)`.\n\nGive it a computed property `message: String` that uses `switch self`. The messages are `Waiting to start`, `Downloading: 40%` (with the real percent), `Saved photo.jpg` (with the real file name) and `Failed: Disk full` (with the real reason).\n\nThen loop over this array and print each message: `[.waiting, .downloading(percent: 40), .finished(fileName: \"photo.jpg\"), .failed(reason: \"Disk full\")]`",
      hint: "Write the array with its type: `let statuses: [DownloadStatus] = [...]`. Inside the switch, bind the values: `case .downloading(let percent):`.",
      solution: `enum DownloadStatus {
    case waiting
    case downloading(percent: Int)
    case finished(fileName: String)
    case failed(reason: String)

    var message: String {
        switch self {
        case .waiting:
            "Waiting to start"
        case .downloading(let percent):
            "Downloading: \\(percent)%"
        case .finished(let fileName):
            "Saved \\(fileName)"
        case .failed(let reason):
            "Failed: \\(reason)"
        }
    }
}

let statuses: [DownloadStatus] = [
    .waiting,
    .downloading(percent: 40),
    .finished(fileName: "photo.jpg"),
    .failed(reason: "Disk full"),
]

for status in statuses {
    print(status.message)
}`,
      check: "run",
      output: `Waiting to start
Downloading: 40%
Saved photo.jpg
Failed: Disk full`,
      explain: "Each case carries only the data it needs. There is no `percent` on a finished download, so you cannot show a wrong progress value."
    },
    {
      t: "exercise",
      title: "A coffee menu",
      prompt: "Make an enum `CoffeeSize` with a `String` raw value and `CaseIterable`. The cases are `small`, `medium` and `large`.\n\nAdd a computed property `price: Double` that returns `2.5`, `3.0` and `3.5`. Then loop over all cases and print lines like `small costs 2.5`.\n\nLast, read the text `\"medium\"` with `CoffeeSize(rawValue:)` and print its price, or `0.0` if it does not match.",
      hint: "Write `enum CoffeeSize: String, CaseIterable`. For the last part, combine optional chaining and `??`: `CoffeeSize(rawValue: \"medium\")?.price ?? 0`.",
      solution: `enum CoffeeSize: String, CaseIterable {
    case small, medium, large

    var price: Double {
        switch self {
        case .small: 2.5
        case .medium: 3.0
        case .large: 3.5
        }
    }
}

for size in CoffeeSize.allCases {
    print("\\(size.rawValue) costs \\(size.price)")
}

let ordered = CoffeeSize(rawValue: "medium")?.price ?? 0
print(ordered)`,
      check: "run",
      output: `small costs 2.5
medium costs 3.0
large costs 3.5
3.0`,
      explain: "`CoffeeSize(rawValue:)` returns an optional, so `?.price` keeps it optional and `??` gives a plain `Double`. This combines this page with [Optionals](#swift-optionals)."
    },
    {
      t: "quiz",
      q: "You add a new case `.flashing` to an enum. A `switch` elsewhere lists every old case and has no `default`. What happens?",
      options: ["The new case is skipped at runtime", "The app crashes when it meets `.flashing`", "The build fails until you handle `.flashing` in that switch", "Swift adds an empty branch for you"],
      answer: 2,
      why: "A switch over an enum must be exhaustive. The compiler finds every switch that does not handle the new case, so you cannot forget one. A `default` branch would hide this."
    },
    {
      t: "quiz",
      q: "Which Swift type matches the TypeScript type `{ type: \"ok\"; data: string } | { type: \"error\"; message: string }`?",
      options: [
        "`enum Response { case ok(data: String); case error(message: String) }`",
        "`enum Response: String { case ok, error }`",
        "`struct Response { var data: String?; var message: String? }`",
        "`[String: String]`"
      ],
      answer: 0,
      why: "An enum with associated values is Swift's discriminated union. Each case carries its own data. The struct with two optionals allows impossible states, like both values set at once."
    },

    { t: "h", text: "Where this shows up in SwiftUI" },
    { t: "p", text: "You will use enums on almost every SwiftUI screen. A `body` switches over a loading enum to show a spinner, a list or an error, as on [Loading, empty & error states](#loading). A `CaseIterable` enum fills a `Picker` or a segmented control. An enum of tabs or routes drives navigation. And the state behind it is a single `@State` property, as on [useState → @State](#state). People call this idea \"make impossible states impossible\"." }
  ]
});

GUIDE.add({
  id: "swift-protocols",
  section: "swift",
  order: 8,
  title: "Protocols & generics",
  navTitle: "Protocols & generics",
  rn: ["interface", "implements", "generics", "JSON.parse", "JSON.stringify", "extends"],
  swift: ["protocol", "extension", "Equatable", "Hashable", "Comparable", "Identifiable", "Codable", "some", "any"],
  summary: "Protocols are Swift's interfaces, with one big difference: a type must say that it conforms. You will learn default implementations, the standard protocols SwiftUI needs, `Codable` for JSON, generics, and what `some View` really means.",
  minutes: 28,
  blocks: [
    { t: "h", text: "Protocols are like interfaces" },
    { t: "p", text: "In TypeScript, an `interface` describes what an object must have. In Swift, a **protocol** does the same job. It lists **requirements**: properties and methods that a type must have.\n\nA type that has them, and says so, **conforms** to the protocol. You write the protocol name after a colon, like `struct Book: Describable`. Structs, classes and enums can all conform to protocols." },
    {
      t: "compare",
      title: "An interface becomes a protocol",
      rnLang: "ts",
      rn: `interface Describable {
  title: string;
  describe(): string;
}

class Book implements Describable {
  constructor(public title: string, public author: string) {}

  describe(): string {
    return \`\${this.title} by \${this.author}\`;
  }
}

function show(item: Describable) {
  console.log(item.describe());
}

show(new Book("Night Train", "Ama Owusu"));
// Night Train by Ama Owusu`,
      swift: `protocol Describable {
    var title: String { get }
    func describe() -> String
}

struct Book: Describable {
    var title: String
    var author: String

    func describe() -> String {
        "\\(title) by \\(author)"
    }
}

func show(_ item: any Describable) {
    print(item.describe())
}

show(Book(title: "Night Train", author: "Ama Owusu"))
// Night Train by Ama Owusu`,
      check: "run",
      note: "`{ get }` means the type must let you read `title`. A `let`, a `var` or a computed property all work. `{ get set }` would require a property you can change. `any Describable` means \"a value of any type that conforms to `Describable`\". The `some` and `any` section below explains it."
    },
    { t: "p", text: "If a type says it conforms but a requirement is missing, the build fails with *type 'Book' does not conform to protocol 'Describable'*. Xcode then offers to **add stubs for conformance**: it writes empty versions of the missing methods for you to fill in." },

    { t: "h", text: "A type must say that it conforms" },
    { t: "p", text: "This is the biggest difference from TypeScript.\n\nTypeScript uses **structural typing**. If an object has the right shape, it fits the interface, even if it never mentions it.\n\nSwift uses **nominal typing**. Nominal means \"by name\". A type fits a protocol only if it declares the conformance by name. Having the right methods is not enough." },
    {
      t: "compare",
      title: "The right shape is not enough in Swift",
      rnLang: "ts",
      rn: `interface Describable {
  describe(): string;
}

// Never mentions Describable
const dog = {
  name: "Rex",
  describe: () => "A dog called Rex",
};

function show(item: Describable) {
  console.log(item.describe());
}

show(dog); // OK: the shape matches`,
      swift: `protocol Describable {
    func describe() -> String
}

// Has the right method, but never says ": Describable"
struct Dog {
    var name: String
    func describe() -> String { "A dog called \\(name)" }
}

func show(_ item: any Describable) {
    print(item.describe())
}

func demo() {
    show(Dog(name: "Rex"))
    // error: argument type 'Dog' does not conform to expected type 'Describable'
}`,
      check: "error",
      note: "The fix is one line: `extension Dog: Describable {}`. You will see it in the next example."
    },
    { t: "p", text: "You can add a conformance later, in an extension. This works for types you did not write, too, like `Int` or `String`. If the type already has the methods, the extension can be empty." },
    {
      t: "code",
      check: "run",
      code: `protocol Describable {
    func describe() -> String
}

struct Dog {
    var name: String
    func describe() -> String { "A dog called \\(name)" }
}

// Dog already has describe(), so the extension is empty
extension Dog: Describable {}

// Swift's own Int can conform to your protocol too
extension Int: Describable {
    func describe() -> String { "The number \\(self)" }
}

let things: [any Describable] = [Dog(name: "Rex"), 42]
for thing in things {
    print(thing.describe())
}`,
      output: `A dog called Rex
The number 42`
    },
    { t: "rn", title: "Why Swift asks you to declare it", text: "A conformance is a promise about meaning, not only about shape. Two types can both have a `describe()` method that means different things. When you write `: Describable`, you promise that your type follows the protocol's rules.\n\nIt also moves errors to a better place. If you rename a method, the error appears on the type that broke its promise, not at a call far away." },

    { t: "h", text: "Default implementations" },
    { t: "p", text: "A TypeScript interface cannot contain code. To share code, you use a base class or a helper function.\n\nIn Swift, a **protocol extension** adds working code to every type that conforms. If the method is also a requirement, the extension's version is the **default implementation**. A type can use the default, or write its own version." },
    {
      t: "compare",
      title: "Shared code for every conforming type",
      rnLang: "ts",
      rn: `abstract class Shape {
  abstract area(): number;

  summary(): string {
    return \`Area: \${this.area().toFixed(1)}\`;
  }
}

class Square extends Shape {
  constructor(public side: number) { super(); }
  area() { return this.side * this.side; }
}

class Circle extends Shape {
  constructor(public radius: number) { super(); }
  area() { return Math.PI * this.radius ** 2; }
  summary() { return \`A circle of radius \${this.radius}\`; }
}

console.log(new Square(3).summary()); // Area: 9.0
console.log(new Circle(2).summary()); // A circle of radius 2`,
      swift: `protocol Shape {
    func area() -> Double
    func summary() -> String
}

extension Shape {
    // The default: every Shape gets this without writing it
    func summary() -> String {
        "Area: \\(area())"
    }
}

struct Square: Shape {
    var side: Double
    func area() -> Double { side * side }
}

struct Circle: Shape {
    var radius: Double
    func area() -> Double { .pi * radius * radius }

    // Circle writes its own version
    func summary() -> String { "A circle of radius \\(radius)" }
}

print(Square(side: 3).summary())     // Area: 9.0
print(Circle(radius: 2).summary())   // A circle of radius 2.0`,
      check: "run",
      note: "Structs cannot inherit, but protocol extensions still let them share code. Swift's own types work this way. `Array` gets `map`, `filter` and `contains` from extensions on the `Sequence` and `Collection` protocols."
    },

    { t: "h", text: "Standard protocols you will use every day" },
    { t: "p", text: "The Swift standard library has a few protocols that you will add to your types all the time. For some of them, Swift writes the code for you. This is called **synthesis**: when every stored property already conforms, adding the protocol name is enough." },
    {
      t: "table",
      head: ["Protocol", "What it gives you", "Written for you?", "TypeScript habit it replaces"],
      rows: [
        ["`Equatable`", "`==` and `!=`", "Yes, when every property is `Equatable`", "A deep-equal helper"],
        ["`Hashable`", "Use in a `Set` or as a dictionary key", "Yes, when every property is `Hashable`", "Using a string as the key"],
        ["`Comparable`", "`<`, `>`, and `sorted()`, `min()`, `max()` without arguments", "No for structs: you write `<`", "A compare function for `sort`"],
        ["`Identifiable`", "An `id` that tells items apart", "No: you add an `id` property", "`key` and `keyExtractor`"],
        ["`CustomStringConvertible`", "The text that `print` and `\"\\(value)\"` show", "No: you write `description`", "`toString()`"],
        ["`Codable`", "Turn values into JSON and back", "Yes, when every property is `Codable`", "`JSON.stringify` and `JSON.parse`"]
      ]
    },
    { t: "h3", text: "Hashable: sets and dictionary keys" },
    {
      t: "compare",
      title: "Removing duplicates",
      rnLang: "ts",
      rn: `type Tag = { name: string };

const tags: Tag[] = [
  { name: "swift" },
  { name: "ios" },
  { name: "swift" },
];

// A Set compares objects by reference
console.log(new Set(tags).size);                   // 3
console.log(new Set(tags.map((t) => t.name)).size); // 2`,
      swift: `struct Tag: Hashable {
    var name: String
}

let tags = [
    Tag(name: "swift"),
    Tag(name: "ios"),
    Tag(name: "swift"),
]

// A Set compares values by content
print(Set(tags).count)      // 2

var counts: [Tag: Int] = [:]
for tag in tags {
    counts[tag, default: 0] += 1
}
print(counts[Tag(name: "swift")] ?? 0)   // 2`,
      check: "run",
      note: "`Hashable` includes `Equatable`, so `Tag` also gets `==`. `counts[tag, default: 0]` reads the value, or `0` if the key is not there yet."
    },
    { t: "h3", text: "Comparable: sorting your own types" },
    {
      t: "compare",
      title: "Sorting versions",
      rnLang: "ts",
      rn: `type Version = { major: number; minor: number };

const versions: Version[] = [
  { major: 2, minor: 1 },
  { major: 1, minor: 9 },
  { major: 2, minor: 0 },
];

const sorted = [...versions].sort(
  (a, b) => a.major - b.major || a.minor - b.minor
);
console.log(sorted.map((v) => \`\${v.major}.\${v.minor}\`));
// ["1.9", "2.0", "2.1"]`,
      swift: `struct Version: Comparable {
    var major: Int
    var minor: Int

    static func < (lhs: Version, rhs: Version) -> Bool {
        (lhs.major, lhs.minor) < (rhs.major, rhs.minor)
    }
}

let versions = [
    Version(major: 2, minor: 1),
    Version(major: 1, minor: 9),
    Version(major: 2, minor: 0),
]

let sorted = versions.sorted()
print(sorted.map { "\\($0.major).\\($0.minor)" })   // ["1.9", "2.0", "2.1"]
print(versions.max()?.minor ?? 0)                  // 1`,
      check: "run",
      note: "You only write `<`. Swift builds `>`, `<=` and `>=` from it, and `==` is synthesized. Comparing two tuples, `(a, b) < (c, d)`, compares the first items, and the second items only when the first ones are equal."
    },
    { t: "h3", text: "Identifiable and CustomStringConvertible" },
    {
      t: "code",
      check: "run",
      code: `struct Contact: Identifiable, CustomStringConvertible {
    let id: Int
    var name: String
    var phone: String

    var description: String {
        "\\(name) (\\(phone))"
    }
}

let ada = Contact(id: 1, name: "Ada", phone: "555-0101")
print(ada)
print("Calling \\(ada)")
print(ada.id)`,
      output: `Ada (555-0101)
Calling Ada (555-0101)
1`,
      note: "`Identifiable` only asks for an `id` property whose type is `Hashable`. SwiftUI's `List` and `ForEach` use it to know which row is which, like `keyExtractor` in a `FlatList`. When your data has no natural id, use `let id = UUID()`, which makes a random unique id."
    },

    { t: "h", text: "Codable: JSON in and out" },
    { t: "p", text: "In TypeScript, `JSON.parse` returns `any`. You write `as User`, and the compiler believes you. If the server sends something else, you find out later, when a field is `undefined`.\n\nIn Swift, add `Codable` to your type. `JSONDecoder` then checks every field and every type while it decodes. If the data does not match, decoding **throws an error** on that line. Bad data never gets into your app quietly." },
    {
      t: "compare",
      title: "JSON.parse and JSON.stringify",
      rnLang: "ts",
      rn: `type User = { id: number; name: string; isAdmin: boolean };

const json = '{"id": 1, "name": "Ada", "isAdmin": false}';
const user = JSON.parse(json) as User; // not checked
console.log(user.name); // Ada

console.log(JSON.stringify(user));
// {"id":1,"name":"Ada","isAdmin":false}`,
      swift: `import Foundation

struct User: Codable {
    let id: Int
    let name: String
    let isAdmin: Bool
}

let json = #"{"id": 1, "name": "Ada", "isAdmin": false}"#
let user = try JSONDecoder().decode(User.self, from: Data(json.utf8))
print(user.name)   // Ada

let encoder = JSONEncoder()
encoder.outputFormatting = .sortedKeys
let data = try encoder.encode(user)
print(String(decoding: data, as: UTF8.self))   // {"id":1,"isAdmin":false,"name":"Ada"}`,
      check: "run",
      note: "`#\"...\"#` is a **raw string**: the quotes inside do not need backslashes. `Data(json.utf8)` turns the text into bytes. `try` marks a call that can throw an error. You will learn it on [Errors & async/await](#swift-async). `.sortedKeys` keeps the key order the same every time."
    },
    { t: "p", text: "Real JSON often uses `snake_case` names, has optional fields, and contains text values that should become enums. Here is a fuller example. It decodes an array, renames a key with `CodingKeys`, reads an enum from a string, and prints pretty JSON." },
    {
      t: "code",
      check: "run",
      code: `import Foundation

enum Status: String, Codable {
    case active, paused
}

struct Plan: Codable {
    let id: Int
    let name: String
    let status: Status          // decoded from "active" or "paused"
    let monthlyPrice: Double
    let note: String?           // may be missing in the JSON

    // Map Swift names to JSON names
    enum CodingKeys: String, CodingKey {
        case id, name, status, note
        case monthlyPrice = "monthly_price"
    }
}

let json = """
[
  { "id": 1, "name": "Basic", "status": "active", "monthly_price": 4.99 },
  { "id": 2, "name": "Pro", "status": "paused", "monthly_price": 9.99, "note": "Trial" }
]
"""

let plans = try JSONDecoder().decode([Plan].self, from: Data(json.utf8))
for plan in plans {
    print(plan.name, plan.status, plan.monthlyPrice, plan.note ?? "-")
}

let encoder = JSONEncoder()
encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
let data = try encoder.encode(plans[0])
print(String(decoding: data, as: UTF8.self))`,
      output: `Basic active 4.99 -
Pro paused 9.99 Trial
{
  "id" : 1,
  "monthly_price" : 4.99,
  "name" : "Basic",
  "status" : "active"
}`,
      note: "`[Plan].self` means \"an array of plans\". The optional `note` is left out of the JSON when it is `nil`. Instead of `CodingKeys`, you can set `decoder.keyDecodingStrategy = .convertFromSnakeCase` to convert every `snake_case` key at once."
    },
    { t: "p", text: "When the JSON does not match, `decode` throws a `DecodingError`. You can catch the exact problem. Catching errors is explained on [Errors & async/await](#swift-async)." },
    {
      t: "code",
      check: "run",
      code: `import Foundation

enum Status: String, Codable {
    case active, paused
}

struct Plan: Codable {
    let id: Int
    let name: String
    let status: Status
}

let samples = [
    #"{ "id": 3 }"#,
    #"{ "id": 4, "name": "Max", "status": "deleted" }"#,
]

for sample in samples {
    do {
        let plan = try JSONDecoder().decode(Plan.self, from: Data(sample.utf8))
        print("Decoded", plan.name)
    } catch DecodingError.keyNotFound(let key, _) {
        print("Missing field: \\(key.stringValue)")
    } catch DecodingError.dataCorrupted(let context) {
        print("Bad value: \\(context.debugDescription)")
    } catch {
        print("Other error: \\(error)")
    }
}`,
      output: `Missing field: name
Bad value: Cannot initialize Status from invalid String value deleted`,
      note: "In TypeScript, both samples would parse without a problem, and the bugs would appear later in the UI. Make a property optional when the server is allowed to leave it out."
    },

    { t: "h", text: "Generic functions" },
    { t: "p", text: "Generics work like in TypeScript. A **type parameter** in angle brackets, like `<T>`, is a placeholder for a real type. Swift fills it in at each call.\n\nTo limit `T`, write a **constraint**. TypeScript writes `T extends Something`. Swift writes `T: SomeProtocol`, which means \"`T` can be any type that conforms to `SomeProtocol`\"." },
    {
      t: "compare",
      title: "Generic functions with a constraint",
      rnLang: "ts",
      rn: `function firstItem<T>(items: T[]): T | undefined {
  return items[0];
}

function largest<T extends number | string>(items: T[]): T | undefined {
  let best = items[0];
  for (const item of items) {
    if (item > best) best = item;
  }
  return best;
}

console.log(firstItem(["kiwi", "fig"]));         // kiwi
console.log(largest([4, 9, 2]));                 // 9
console.log(largest(["pear", "apple", "plum"])); // plum`,
      swift: `func firstItem<T>(_ items: [T]) -> T? {
    items.isEmpty ? nil : items[0]
}

func largest<T: Comparable>(_ items: [T]) -> T? {
    guard var best = items.first else { return nil }
    for item in items where item > best {
        best = item
    }
    return best
}

print(firstItem(["kiwi", "fig"]) ?? "none")       // kiwi
print(largest([4, 9, 2]) ?? 0)                    // 9
print(largest(["pear", "apple", "plum"]) ?? "")   // plum`,
      check: "run",
      note: "`largest` works for any `Comparable` type: numbers, strings, dates, and your own `Version` from above. Calling it with a type that is not `Comparable` fails with *global function 'largest' requires that 'Box' conform to 'Comparable'*."
    },
    { t: "p", text: "Without the constraint, Swift does not know that `T` supports `>`. So the code does not compile." },
    {
      t: "code",
      check: "error",
      expect: "binary operator '>' cannot be applied to two 'T' operands",
      code: `func largest<T>(_ items: [T]) -> T? {
    guard var best = items.first else { return nil }
    for item in items where item > best {
        best = item
    }
    // error: binary operator '>' cannot be applied to two 'T' operands
    return best
}`
    },
    { t: "p", text: "For longer constraints, use a `where` clause after the return type. It means the same thing, and it keeps the first line short." },
    {
      t: "code",
      check: "run",
      code: `func countMatches<T>(_ items: [T], of target: T) -> Int where T: Equatable {
    var count = 0
    for item in items where item == target {
        count += 1
    }
    return count
}

print(countMatches(["a", "b", "a"], of: "a"))
print(countMatches([1, 2, 3], of: 7))`,
      output: `2
0`
    },

    { t: "h", text: "Generic types: a Stack" },
    { t: "p", text: "Types can be generic too. You have already used many: `[String]` is short for `Array<String>`, `[String: Int]` is `Dictionary<String, Int>`, and `String?` is `Optional<String>`. Here is your own generic type." },
    {
      t: "compare",
      title: "A stack of any type",
      rnLang: "ts",
      rn: `class Stack<T> {
  private items: T[] = [];

  get isEmpty() { return this.items.length === 0; }
  get peek(): T | undefined { return this.items.at(-1); }

  push(item: T) { this.items.push(item); }
  pop(): T | undefined { return this.items.pop(); }
}

const history = new Stack<string>();
history.push("Home");
history.push("Profile");
console.log(history.pop());   // Profile
console.log(history.peek);    // Home
console.log(history.isEmpty); // false`,
      swift: `struct Stack<Element> {
    private var items: [Element] = []

    var isEmpty: Bool { items.isEmpty }
    var peek: Element? { items.last }

    mutating func push(_ item: Element) {
        items.append(item)
    }

    mutating func pop() -> Element? {
        items.popLast()
    }
}

var history = Stack<String>()
history.push("Home")
history.push("Profile")
print(history.pop() ?? "empty")   // Profile
print(history.peek ?? "empty")    // Home
print(history.isEmpty)            // false`,
      check: "run",
      note: "Swift names type parameters with a word when it helps, like `Element`. Pushing the wrong type, for example `history.push(42)`, is a compile error."
    },
    { t: "p", text: "An extension can add code only for some element types. Here, only stacks of numbers get a `total`." },
    {
      t: "code",
      check: "run",
      code: `struct Stack<Element> {
    private var items: [Element] = []

    mutating func push(_ item: Element) {
        items.append(item)
    }
}

extension Stack where Element: Numeric {
    var total: Element {
        items.reduce(0, +)
    }
}

var scores = Stack<Int>()
scores.push(10)
scores.push(5)
print(scores.total)`,
      output: `15`,
      note: "`Stack<String>().total` fails with *property 'total' requires that 'String' conform to 'Numeric'*. The extension can read the `private` property `items` because it is in the same file."
    },

    { t: "h", text: "some and any" },
    { t: "p", text: "When you use a protocol as a type, Swift has two words for it." },
    {
      t: "list",
      items: [
        "`any Shape` is an **existential**: a box that can hold a value of **any** type that conforms. The type inside can be different each time. This is what a TypeScript variable with an interface type does. Use it for a list of mixed types.",
        "`some Shape` is an **opaque type**: **one** specific type that conforms. The compiler knows the real type, but it hides it from the code that calls you. It must be the same type every time."
      ]
    },
    {
      t: "code",
      check: "run",
      code: `protocol Shape {
    func area() -> Double
}

struct Square: Shape {
    var side: Double
    func area() -> Double { side * side }
}

struct Circle: Shape {
    var radius: Double
    func area() -> Double { .pi * radius * radius }
}

// any: each element can be a different type
let shapes: [any Shape] = [Square(side: 2), Circle(radius: 1)]
for shape in shapes {
    print(type(of: shape), shape.area())
}

// some: one hidden type, always the same
func makeTile() -> some Shape {
    Square(side: 3)
}
let tile = makeTile()
print(type(of: tile), tile.area())

// some in a parameter is a short way to write a generic function
func describe(_ shape: some Shape) -> String {
    "Area \\(shape.area())"
}
print(describe(Circle(radius: 2)))`,
      output: `Square 4.0
Circle 3.141592653589793
Square 9.0
Area 12.566370614359172`,
      note: "`func describe(_ shape: some Shape)` means the same as `func describe<S: Shape>(_ shape: S)`."
    },
    { t: "p", text: "Because `some` means one type, a function cannot return a `Square` on one path and a `Circle` on another." },
    {
      t: "code",
      check: "error",
      expect: "do not have matching underlying types",
      code: `protocol Shape {
    func area() -> Double
}

struct Square: Shape {
    var side: Double
    func area() -> Double { side * side }
}

struct Circle: Shape {
    var radius: Double
    func area() -> Double { .pi * radius * radius }
}

func makeShape(round: Bool) -> some Shape {
    if round {
        return Circle(radius: 1)
    } else {
        return Square(side: 1)
    }
    // error: function declares an opaque return type 'some Shape', but the
    // return statements in its body do not have matching underlying types
}`,
      note: "If you really need different types, return `any Shape` instead. It costs a little speed, because Swift has to look inside the box at runtime."
    },
    {
      t: "table",
      head: ["", "`some Shape`", "`any Shape`"],
      rows: [
        ["Means", "One specific type that conforms", "A box for any type that conforms"],
        ["Can the type change?", "No. Always the same type.", "Yes. Each value can be a different type."],
        ["The compiler knows the real type", "Yes", "No, only at runtime"],
        ["Speed", "Fast", "A little slower"],
        ["Use it for", "Return types and parameters, like `some View`", "Mixed collections, like `[any Shape]`"]
      ]
    },
    { t: "tip", title: "Start with some", text: "When you are not sure which one to use, write `some`. Switch to `any` only when you need values of different types in the same place, like one array." },

    { t: "h", text: "Why SwiftUI writes some View" },
    { t: "p", text: "`View` is a protocol. Every screen you write is a struct that conforms to `View`. Its one requirement is a `body` property that returns another view.\n\nThe real type of a `body` is long. SwiftUI builds it from every container and modifier you use. Here is a small view, and the real type of its `body`." },
    {
      t: "code",
      check: "run",
      code: `import SwiftUI

struct GreetingCard: View {
    var body: some View {
        VStack {
            Text("Hello")
            Button("Tap me") { }
        }
        .padding()
    }
}

print(type(of: GreetingCard().body))`,
      output: `ModifiedContent<VStack<TupleContent<Pack{Text, Button<Text>}>>, _PaddingLayout>`,
      note: "The exact text depends on your Xcode version. Older versions print `TupleView<(Text, Button<Text>)>` in the middle."
    },
    { t: "p", text: "Nobody wants to write that type by hand, and it changes every time you add a modifier. `some View` says: \"this is one specific view type, and the compiler knows which\". You do not have to write it, and SwiftUI still gets the full type. That lets SwiftUI compare the old and new view trees quickly when your state changes.\n\nThis is also why `body` must return one type. When you write `if` and `else` inside `body`, SwiftUI combines both branches into one type for you. It can do this because `body` is a **view builder**: a special kind of closure that turns a list of views into one view." },

    { t: "h", text: "TypeScript to Swift, side by side" },
    {
      t: "map",
      title: "Protocols and generics cheat sheet",
      rows: [
        ["`interface Describable { ... }`", "`protocol Describable { ... }`", "Lists requirements."],
        ["`class Book implements Describable`", "`struct Book: Describable`", "Structs, classes and enums can conform."],
        ["structural typing: any matching shape fits", "nominal typing: the type must declare it", "Add it later with `extension Dog: Describable {}`."],
        ["`title: string` in an interface", "`var title: String { get }`", "`{ get set }` if it must be changeable."],
        ["abstract base class with shared code", "protocol extension", "Default implementations for every conforming type."],
        ["deep-equal helper", "`Equatable`", "Synthesized `==`."],
        ["`Map` or object with string keys", "`Hashable`", "Use in `Set` and as dictionary keys."],
        ["`sort((a, b) => ...)`", "`Comparable` and `sorted()`", "Write `<` once."],
        ["`key` / `keyExtractor`", "`Identifiable`", "SwiftUI lists use the `id`."],
        ["`toString()`", "`CustomStringConvertible`", "Used by `print` and string interpolation."],
        ["`JSON.parse(text) as User`", "`try JSONDecoder().decode(User.self, from: data)`", "Checked. Throws on bad data."],
        ["`JSON.stringify(value)`", "`try JSONEncoder().encode(value)`", "Returns `Data`."],
        ["`<T extends X>`", "`<T: X>` or `where T: X`", "X is a protocol."],
        ["`class Stack<T>`", "`struct Stack<Element>`", "Constrained extensions add code for some types only."],
        ["variable of an interface type", "`any Shape`", "A box. The type can change."],
        ["no equivalent", "`some Shape`", "One hidden type. Used by `some View`."]
      ]
    },

    {
      t: "exercise",
      title: "Prices with a default format",
      prompt: "Make a protocol `Priced` with one requirement: `var price: Double { get }`.\n\nIn a protocol extension, add a computed property `label: String` that returns the text `Price: ` followed by the price.\n\nMake two structs that conform: `Ticket` (with `event` and `price`) and `Snack` (with `name` and `price`). Put a concert ticket for 40 and popcorn for 4.5 in an array of type `[any Priced]`. Print each label, then print the sum as `Total: 44.5`.",
      hint: "The extension looks like `extension Priced { var label: String { \"Price: \\(price)\" } }`. For the total, loop over the array and add `item.price` to a `var`.",
      solution: `protocol Priced {
    var price: Double { get }
}

extension Priced {
    var label: String {
        "Price: \\(price)"
    }
}

struct Ticket: Priced {
    var event: String
    var price: Double
}

struct Snack: Priced {
    var name: String
    var price: Double
}

let basket: [any Priced] = [
    Ticket(event: "Concert", price: 40),
    Snack(name: "Popcorn", price: 4.5),
]

var total = 0.0
for item in basket {
    print(item.label)
    total += item.price
}
print("Total: \\(total)")`,
      check: "run",
      output: `Price: 40.0
Price: 4.5
Total: 44.5`,
      explain: "Neither struct writes `label`. They get it from the protocol extension. The array needs `any Priced` because it holds two different types."
    },
    {
      t: "exercise",
      title: "Decode a forecast",
      prompt: "Decode this JSON into an array of `Forecast` values, then print one line per day, like `Mon: 24, sunny`.\n\n`[{\"day\": \"Mon\", \"high\": 24, \"condition\": \"sunny\"}, {\"day\": \"Tue\", \"high\": 19, \"condition\": \"rain\"}]`\n\nMake `condition` an enum `Condition` with the cases `sunny`, `cloudy` and `rain`.",
      hint: "You need `import Foundation`, `enum Condition: String, Codable` and `struct Forecast: Codable`. Decode with `try JSONDecoder().decode([Forecast].self, from: Data(json.utf8))`.",
      solution: `import Foundation

enum Condition: String, Codable {
    case sunny, cloudy, rain
}

struct Forecast: Codable {
    let day: String
    let high: Int
    let condition: Condition
}

let json = #"[{"day": "Mon", "high": 24, "condition": "sunny"}, {"day": "Tue", "high": 19, "condition": "rain"}]"#

let days = try JSONDecoder().decode([Forecast].self, from: Data(json.utf8))
for forecast in days {
    print("\\(forecast.day): \\(forecast.high), \\(forecast.condition.rawValue)")
}`,
      check: "run",
      output: `Mon: 24, sunny
Tue: 19, rain`,
      explain: "If the JSON had `\"condition\": \"snow\"`, decoding would throw, because `snow` is not a case of `Condition`. In TypeScript, that value would reach your UI unchecked."
    },
    {
      t: "quiz",
      q: "A struct has a `describe()` method but does not write `: Describable`. Can you pass it to a function that takes `any Describable`?",
      options: ["Yes, because the shape matches", "No, the type must declare the conformance", "Only if it is a class", "Only at runtime, with a warning"],
      answer: 1,
      why: "Swift uses nominal typing. A type conforms only when it says so, in its declaration or in an extension like `extension Dog: Describable {}`."
    },
    {
      t: "quiz",
      q: "What does `some View` mean as the type of `body`?",
      options: [
        "Any view at all, and the type can change at runtime",
        "One specific view type that the compiler knows, but you do not have to write",
        "An optional view",
        "A view that might not conform to `View`"
      ],
      answer: 1,
      why: "`some` is an opaque type: one concrete type, hidden from you but known to the compiler. That keeps SwiftUI fast. `any View` would be a box whose type can change."
    },

    { t: "h", text: "Where this shows up in SwiftUI" },
    { t: "p", text: "SwiftUI is built on protocols. Every screen conforms to `View` and returns `some View`. Your list items conform to `Identifiable` so `List` and `ForEach` can tell rows apart, as on [FlatList → List](#flatlist). Your API models conform to `Codable` so you can decode server responses, as on [fetch → URLSession](#networking). And `Hashable` values drive navigation with `NavigationLink(value:)`, as on [Stack navigation](#stack)." }
  ]
});

GUIDE.add({
  id: "swift-async",
  section: "swift",
  order: 9,
  title: "Errors & async/await",
  navTitle: "Errors & async/await",
  rn: ["throw", "try/catch", "Promise", "async/await", "Promise.all", "setTimeout", "AbortController"],
  swift: ["throws", "do/try/catch", "try?", "Result", "async/await", "async let", "TaskGroup", "Task", "@MainActor", "actor"],
  summary: "How Swift handles failure and waiting. You will learn `throws` and `do/try/catch`, `try?` and `Result`, then `async/await`, running work in parallel with `async let` and task groups, starting work with `Task`, cancelling it, and why UI code runs on the main actor.",
  minutes: 30,
  blocks: [
    { t: "h", text: "Throwing errors" },
    { t: "p", text: "Both TypeScript and Swift use `throw` to report a failure. Swift adds three rules." },
    {
      t: "list",
      items: [
        "A function that can throw must say so with the word `throws` in its signature.",
        "Every call to it must start with `try`. So you can see each line that can fail.",
        "You throw a value that conforms to the `Error` protocol, usually an enum. You cannot throw a plain string."
      ]
    },
    { t: "p", text: "An enum is a great fit for errors, because each case is one kind of failure and can carry details. See [Enums & pattern matching](#swift-enums)." },
    {
      t: "compare",
      title: "Throwing and catching",
      rnLang: "ts",
      rn: `class SignUpError extends Error {}

function validate(username: string): string {
  if (username === "") {
    throw new SignUpError("emptyName");
  }
  if (username.length < 3) {
    throw new SignUpError("tooShort");
  }
  return username.toLowerCase();
}

try {
  console.log(validate("Ada")); // ada
  console.log(validate("Al"));
} catch (e) {
  console.log(\`Failed: \${(e as Error).message}\`);
  // Failed: tooShort
}`,
      swift: `enum SignUpError: Error {
    case emptyName
    case tooShort(minimum: Int)
}

func validate(username: String) throws -> String {
    if username.isEmpty {
        throw SignUpError.emptyName
    }
    if username.count < 3 {
        throw SignUpError.tooShort(minimum: 3)
    }
    return username.lowercased()
}

do {
    print(try validate(username: "Ada"))   // ada
    print(try validate(username: "Al"))
} catch {
    print("Failed: \\(error)")
    // Failed: tooShort(minimum: 3)
}`,
      check: "run",
      note: "Swift writes `do { } catch { }` where TypeScript writes `try { } catch { }`. Inside a plain `catch`, the error is available as `error`. The second `print` never runs, because `validate` throws first."
    },
    { t: "p", text: "If you forget `try`, the build fails. This is very different from TypeScript, where any function can throw and nothing in the code warns you." },
    {
      t: "code",
      check: "error",
      expect: "call can throw, but it is not marked with 'try'",
      code: `enum SignUpError: Error {
    case emptyName
}

func validate(username: String) throws -> String {
    if username.isEmpty { throw SignUpError.emptyName }
    return username
}

func signUp() {
    let name = validate(username: "Ada")
    // error: call can throw, but it is not marked with 'try' and the error is not handled
    print(name)
}`
    },
    { t: "rn", title: "No hidden exceptions", text: "In TypeScript, any call might throw, and the type system does not tell you. In Swift, the word `throws` is part of the function type, and `try` marks every place that can fail. A function without `throws` can never throw. So when you read Swift code, you know where the error paths are." },

    { t: "h", text: "Catching specific errors" },
    { t: "p", text: "A `catch` can use a pattern, like a `case` in a `switch`. That lets you handle each error case in its own block, and read its associated values.\n\nSwift checks that your `catch` blocks handle everything. A plain `throws` function can throw any `Error`, so you need a final `catch` without a pattern, or the function you are in must be `throws` too." },
    {
      t: "code",
      check: "run",
      code: `enum SignUpError: Error {
    case emptyName
    case tooShort(minimum: Int)
}

func validate(username: String) throws -> String {
    if username.isEmpty { throw SignUpError.emptyName }
    if username.count < 3 { throw SignUpError.tooShort(minimum: 3) }
    return username.lowercased()
}

func signUp(_ name: String) {
    do {
        let username = try validate(username: name)
        print("Welcome, \\(username)")
    } catch SignUpError.emptyName {
        print("Please enter a name")
    } catch SignUpError.tooShort(let minimum) {
        print("Use at least \\(minimum) letters")
    } catch {
        print("Something else went wrong: \\(error)")
    }
}

signUp("Grace")
signUp("")
signUp("Al")`,
      output: `Welcome, grace
Please enter a name
Use at least 3 letters`,
      note: "Without the last `catch`, the build fails with *errors thrown from here are not handled because the enclosing catch is not exhaustive*."
    },
    { t: "tip", title: "Typed throws", text: "Since Swift 6, a function can say exactly which error type it throws: `func validate(username: String) throws(SignUpError) -> String`. Then `error` inside `catch` has the type `SignUpError`, and a `switch` over it can be exhaustive. Plain `throws` is still the most common style, and Apple's own APIs mostly use it." },
    { t: "p", text: "`defer` runs a block when the current scope ends, whether it ends normally or because of an error. It does the job of `finally` in TypeScript. Use it for cleanup." },
    {
      t: "compare",
      title: "finally becomes defer",
      rnLang: "ts",
      rn: `function loadFile(name: string): string {
  console.log(\`Open \${name}\`);
  try {
    if (!name.endsWith(".txt")) throw new Error("wrongType");
    return \`Contents of \${name}\`;
  } finally {
    console.log(\`Close \${name}\`);
  }
}`,
      swift: `enum FileError: Error {
    case wrongType
}

func loadFile(named name: String) throws -> String {
    print("Open \\(name)")
    defer { print("Close \\(name)") }

    guard name.hasSuffix(".txt") else { throw FileError.wrongType }
    return "Contents of \\(name)"
}

for file in ["notes.txt", "photo.png"] {
    do {
        print(try loadFile(named: file))
    } catch {
        print("Error: \\(error)")
    }
}
// Open notes.txt
// Close notes.txt
// Contents of notes.txt
// Open photo.png
// Close photo.png
// Error: wrongType`,
      check: "run",
      note: "`defer` runs after the `return` value is ready, which is why `Close notes.txt` prints before the caller prints the contents."
    },

    { t: "h", text: "try? and try!" },
    { t: "p", text: "Sometimes you do not care why something failed. `try?` turns the result into an optional. If the call throws, you get `nil` and the error is thrown away. Then you use the tools from [Optionals](#swift-optionals): `if let`, `guard let` and `??`." },
    {
      t: "compare",
      title: "An error becomes nil",
      rnLang: "ts",
      rn: `function tryOrUndefined<T>(fn: () => T): T | undefined {
  try {
    return fn();
  } catch {
    return undefined;
  }
}

const good = tryOrUndefined(() => validate("Grace"));
const bad = tryOrUndefined(() => validate(""));
console.log(good ?? "none"); // grace
console.log(bad ?? "none");  // none`,
      swift: `enum SignUpError: Error {
    case emptyName
}

func validate(username: String) throws -> String {
    if username.isEmpty { throw SignUpError.emptyName }
    return username.lowercased()
}

let good = try? validate(username: "Grace")   // String?
let bad = try? validate(username: "")         // nil

print(good ?? "none")   // grace
print(bad ?? "none")    // none

if let name = try? validate(username: "Lin") {
    print("Valid: \\(name)")   // Valid: lin
}`,
      check: "run",
      note: "`try?` is short and useful, but it hides the reason for the failure. Use `do/catch` when the user needs to see a message."
    },
    { t: "p", text: "`try!` means \"this cannot fail\". If it does throw, the app crashes, like force unwrapping a `nil` optional. The console shows *Fatal error: 'try!' expression unexpectedly raised an error*, followed by the error. Avoid it in app code." },
    {
      t: "table",
      head: ["You write", "If the call succeeds", "If the call throws"],
      rows: [
        ["`try` inside `do { } catch { }`", "You get the value", "The matching `catch` block runs"],
        ["`try` inside a `throws` function", "You get the value", "The error goes up to your caller"],
        ["`try?`", "You get the value in an optional", "You get `nil`"],
        ["`try!`", "You get the value", "The app crashes"]
      ]
    },

    { t: "h", text: "Result: success or failure as a value" },
    { t: "p", text: "`Result` is an enum from the standard library with two cases: `.success(value)` and `.failure(error)`. It holds the outcome of work as a value, so you can store it or pass it around. In TypeScript you might write your own union like `{ ok: true; value: T } | { ok: false; error: E }`.\n\nYou will see `Result` in older callback-based APIs. With `async/await` (below), you use `throws` more often. But `Result` is still useful when you want to keep an outcome for later." },
    {
      t: "compare",
      title: "An outcome you can switch over",
      rnLang: "ts",
      rn: `type Result<T, E> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function parseAge(text: string): Result<number, string> {
  const age = Number(text);
  if (text === "" || !Number.isInteger(age)) {
    return { ok: false, error: \`"\${text}" is not a number\` };
  }
  if (age < 0) return { ok: false, error: "Age cannot be negative" };
  return { ok: true, value: age };
}

for (const input of ["36", "abc", "-4"]) {
  const result = parseAge(input);
  console.log(result.ok ? \`Age \${result.value}\` : result.error);
}`,
      swift: `enum AgeError: Error {
    case notANumber(String)
    case negative
}

func parseAge(_ text: String) -> Result<Int, AgeError> {
    guard let age = Int(text) else { return .failure(.notANumber(text)) }
    guard age >= 0 else { return .failure(.negative) }
    return .success(age)
}

for input in ["36", "abc", "-4"] {
    switch parseAge(input) {
    case .success(let age):
        print("Age \\(age)")
    case .failure(.notANumber(let text)):
        print("\\"\\(text)\\" is not a number")
    case .failure(.negative):
        print("Age cannot be negative")
    }
}
// Age 36
// "abc" is not a number
// Age cannot be negative`,
      check: "run",
      note: "Patterns can nest: `.failure(.negative)` matches a failure whose error is `.negative`. To go back to `throws`, call `try result.get()`. To turn a throwing call into a `Result`, write `Result { try validate(username: name) }`."
    },

    { t: "h", text: "async and await" },
    { t: "p", text: "Swift's `async/await` looks very similar to TypeScript's. Mark a function `async`, and use `await` when you call it. While a function waits at an `await`, the thread is free to do other work, like drawing the UI.\n\nThere are some differences:" },
    {
      t: "list",
      items: [
        "There is no `Promise` type. An `async` function returns its value directly: `async -> User`, not `Promise<User>`.",
        "An async function that can fail is `async throws`, and you call it with `try await`.",
        "You can only use `await` inside async code. A normal function cannot wait. To start async work from normal code, you create a `Task` (shown below)."
      ]
    },
    {
      t: "compare",
      title: "An async function",
      rnLang: "ts",
      rn: `type User = { id: number; name: string };

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchUser(id: number): Promise<User> {
  await sleep(50); // stands in for a network call
  return { id, name: "Ada" };
}

console.log("Loading...");
const user = await fetchUser(1);
console.log(\`Hello, \${user.name}\`);
// Loading...
// Hello, Ada`,
      swift: `struct User {
    let id: Int
    let name: String
}

func fetchUser(id: Int) async throws -> User {
    try await Task.sleep(for: .milliseconds(50))   // stands in for a network call
    return User(id: id, name: "Ada")
}

print("Loading...")
let user = try await fetchUser(id: 1)
print("Hello, \\(user.name)")
// Loading...
// Hello, Ada`,
      check: "run",
      note: "`Task.sleep` can throw, because a sleeping task can be cancelled. That is why `fetchUser` is `async throws`. This script uses `await` at the top level, which works in a Swift script. In an app, async work starts from `.task` or `Task { }`."
    },
    {
      t: "code",
      check: "error",
      expect: "'async' call in a function that does not support concurrency",
      code: `func loadCount() async -> Int {
    42
}

func onButtonTap() {
    let count = await loadCount()
    // error: 'async' call in a function that does not support concurrency
    print(count)
}`,
      note: "A button action in SwiftUI is a normal closure, not an async one. This is why you wrap the call in `Task { }`."
    },
    {
      t: "table",
      title: "Promises and Swift concurrency",
      head: ["TypeScript", "Swift", "Note"],
      rows: [
        ["`async function f(): Promise<T>`", "`func f() async -> T`", "No wrapper type."],
        ["a promise that rejects", "`async throws`, called with `try await`", "Errors work the same as in normal code."],
        ["`await f()`", "`await f()`", "Only inside async code."],
        ["`Promise.all([a(), b()])`", "`async let` twice, then `await (x, y)`", "A fixed number of tasks."],
        ["`Promise.all(items.map(f))`", "`withTaskGroup`", "Any number of tasks."],
        ["calling an async function without `await`", "`Task { await f() }`", "Starts work from normal code."],
        ["`setTimeout`", "`try await Task.sleep(for: .milliseconds(300))`", "Does not block the thread."],
        ["`AbortController.abort()`", "`task.cancel()`", "The task stops itself at the next check."]
      ]
    },

    { t: "h", text: "Parallel work with async let" },
    { t: "p", text: "Two `await` lines in a row run one after the other. To run independent work at the same time, TypeScript uses `Promise.all`. Swift uses `async let`.\n\n`async let` starts the work right away, in a **child task**. A child task is a piece of async work that belongs to the current function. You `await` the result later, when you need it." },
    {
      t: "compare",
      title: "Promise.all becomes async let",
      rnLang: "ts",
      rn: `// sleep(ms) is the helper from the example above\nasync function fetchName(): Promise<string> {
  await sleep(100);
  return "Ada";
}

async function fetchOrderCount(): Promise<number> {
  await sleep(100);
  return 3;
}

const start = Date.now();
const [name, count] = await Promise.all([
  fetchName(),
  fetchOrderCount(),
]);
console.log(\`\${name} has \${count} orders\`);
// Ada has 3 orders
console.log(Date.now() - start < 180 ? "Ran at the same time" : "Ran one after the other");
// Ran at the same time`,
      swift: `func fetchName() async throws -> String {
    try await Task.sleep(for: .milliseconds(100))
    return "Ada"
}

func fetchOrderCount() async throws -> Int {
    try await Task.sleep(for: .milliseconds(100))
    return 3
}

let start = ContinuousClock.now

async let name = fetchName()          // starts now
async let count = fetchOrderCount()   // starts now too

let (n, c) = try await (name, count)  // wait for both
print("\\(n) has \\(c) orders")
// Ada has 3 orders

let elapsed = ContinuousClock.now - start
print(elapsed < .milliseconds(180) ? "Ran at the same time" : "Ran one after the other")
// Ran at the same time`,
      check: "run",
      note: "Both functions wait 100 ms, but the whole thing takes about 100 ms, not 200. If an error makes the code leave early, Swift cancels every `async let` task that is still running. `Promise.all` never cancels the other promises."
    },

    { t: "h", text: "Many tasks at once: TaskGroup" },
    { t: "p", text: "`async let` is for a fixed number of tasks. When the number depends on your data, like one request per item in an array, use a **task group**. You add child tasks to the group, then read the results with `for await` as each task finishes.\n\nResults arrive in the order the tasks **finish**, not the order you added them. Store them by key if the order matters." },
    {
      t: "code",
      check: "run",
      code: `func fetchPrice(for item: String) async -> Double {
    // Each item takes a different time, like a real network call
    try? await Task.sleep(for: .milliseconds(Int.random(in: 10...50)))
    return Double(item.count) * 1.5
}

let items = ["apple", "fig", "banana"]

let prices = await withTaskGroup(of: (String, Double).self) { group in
    for item in items {
        group.addTask {
            (item, await fetchPrice(for: item))
        }
    }

    var result: [String: Double] = [:]
    for await (item, price) in group {
        result[item] = price
    }
    return result
}

for item in items {
    print(item, prices[item] ?? 0)
}`,
      output: `apple 7.5
fig 4.5
banana 9.0`,
      note: "`of: (String, Double).self` is the type that each child task returns. The group waits for every child before `withTaskGroup` returns. For child tasks that can throw, use `withThrowingTaskGroup`."
    },

    { t: "h", text: "Starting async work with Task" },
    { t: "p", text: "A normal function cannot `await`. A button action is a normal function. So how does a button start a network call? It creates a `Task`.\n\n`Task { ... }` starts new async work and returns at once. The code that created it does not wait. This is like calling an async function in TypeScript without `await`, often written `void refresh()`." },
    {
      t: "compare",
      title: "Fire and forget",
      rnLang: "ts",
      rn: `// sleep(ms) is the helper from an example above\nasync function refresh() {
  await sleep(20);
  console.log("Refreshed");
}

function onRefreshPressed() {
  void refresh(); // start it, do not wait
  console.log("Button handler finished");
}

onRefreshPressed();
// Button handler finished
// Refreshed`,
      swift: `func refresh() async {
    try? await Task.sleep(for: .milliseconds(20))
    print("Refreshed")
}

func onRefreshPressed() {
    Task {
        await refresh()       // runs on its own
    }
    print("Button handler finished")
}

onRefreshPressed()
// Button handler finished
// Refreshed

// A script ends when its last line ends, so wait here. An app keeps running.
try await Task.sleep(for: .milliseconds(100))`,
      check: "run",
      note: "Inside `Task { }` you can use `await`, because the task's closure is async."
    },
    { t: "p", text: "A `Task` is also a handle to the work. Keep it in a constant, and you can wait for its result with `.value`, or cancel it (next sections)." },
    {
      t: "code",
      check: "run",
      code: `let task = Task {
    try await Task.sleep(for: .milliseconds(10))
    return 42
}

let answer = try await task.value
print(answer)`,
      output: `42`
    },

    { t: "h", text: "Waiting: Task.sleep vs setTimeout" },
    { t: "p", text: "`setTimeout` runs a callback later. In Swift, you write the delay as a line of async code: `try await Task.sleep(for:)`. The current task pauses. The thread is not blocked, so the UI keeps working while you wait.\n\nDurations are written like `.milliseconds(300)` or `.seconds(2)`." },
    {
      t: "compare",
      title: "Wait, then continue",
      rnLang: "ts",
      rn: `console.log("Saving...");

setTimeout(() => {
  console.log("Saved");
}, 30);

// Saving...
// Saved`,
      swift: `print("Saving...")

try await Task.sleep(for: .milliseconds(30))
print("Saved")

// Saving...
// Saved`,
      check: "run",
      note: "To run something later without pausing the current code, put the sleep inside a `Task`: `Task { try await Task.sleep(for: .seconds(2)); hideToast() }`."
    },
    { t: "warn", title: "Never use sleep() to wait", text: "C's `sleep(2)` and `Thread.sleep` block the whole thread. On the main thread, that freezes your app's UI. Always use `try await Task.sleep(for:)`, which only pauses the current task." },

    { t: "h", text: "Cancellation" },
    { t: "p", text: "In TypeScript you cancel work with an `AbortController`: you pass its `signal` to `fetch`, and call `abort()`. In Swift, every task can be cancelled. Call `cancel()` on the task.\n\nCancellation in Swift is **cooperative**. `cancel()` does not stop the task by force. It sets a flag. The task's code checks the flag and stops itself. `Task.sleep` and `URLSession` check it for you, and throw an error when the task is cancelled. `Task.sleep` throws a `CancellationError`.\n\nHere is the classic case: search as the user types. Each new letter cancels the search for the old text." },
    {
      t: "compare",
      title: "Cancel the previous search",
      rnLang: "ts",
      rn: `let controller: AbortController | undefined;

async function userTyped(text: string) {
  controller?.abort(); // stop the previous search
  controller = new AbortController();
  try {
    await fetch(\`https://api.example.com/search?q=\${text}\`, {
      signal: controller.signal,
    });
    console.log(\`Results for \${text}\`);
  } catch {
    console.log(\`Cancelled search for \${text}\`);
  }
}

userTyped("sw");
userTyped("swi");
// Cancelled search for sw
// Results for swi`,
      swift: `var searchTask: Task<Void, Never>?

func search(_ text: String) async {
    do {
        try await Task.sleep(for: .milliseconds(100))   // stands in for a network call
        print("Results for \\(text)")
    } catch {
        print("Cancelled search for \\(text)")
    }
}

func userTyped(_ text: String) {
    searchTask?.cancel()          // stop the previous search
    searchTask = Task {
        await search(text)
    }
}

userTyped("sw")
try await Task.sleep(for: .milliseconds(20))   // the user types the next letter
userTyped("swi")
await searchTask?.value
// Cancelled search for sw
// Results for swi`,
      check: "run",
      note: "`Task<Void, Never>` is the task's full type: it returns nothing (`Void`) and never throws (`Never`). `searchTask` plays the same role as `controller` in the TypeScript code: it remembers the current search so the next letter can cancel it."
    },
    { t: "p", text: "Your own long-running code should check the flag too. `try Task.checkCancellation()` throws a `CancellationError` if the task was cancelled. `Task.isCancelled` gives you a `Bool` instead, if you want to stop without an error." },
    {
      t: "code",
      check: "run",
      code: `func countWords(in pages: [String]) throws -> Int {
    var total = 0
    for page in pages {
        try Task.checkCancellation()    // stop early if the task was cancelled
        total += page.split(separator: " ").count
    }
    return total
}

let pages = ["one two", "three four five"]

let finished = Task { try countWords(in: pages) }
print(try await finished.value)

let stopped = Task { try countWords(in: pages) }
stopped.cancel()
do {
    _ = try await stopped.value
} catch is CancellationError {
    print("Stopped early")
}`,
      output: `5
Stopped early`,
      note: "`catch is CancellationError` matches by type. When a SwiftUI screen closes, the `.task` modifier cancels its task for you, so checks like this stop work that nobody will see."
    },

    { t: "h", text: "@MainActor: UI code runs on the main thread" },
    { t: "p", text: "iOS draws the screen on one thread: the **main thread**. Code that changes the UI must run there. In Swift concurrency, the main thread is represented by the **main actor**. An **actor** is something that runs one piece of code at a time, so its data is never changed by two threads at once. `@MainActor` on a type or a function means \"always run this on the main actor\".\n\nSince Xcode 26, new app projects set the build setting **Default Actor Isolation** to `MainActor`. So every type and function in your app is on the main actor unless you say otherwise. You rarely write `@MainActor` yourself. Waiting with `await` does not block the main thread: the function pauses, and the main thread keeps drawing frames." },
    { t: "rn", title: "Coming from the JavaScript thread", text: "In React Native, your JavaScript runs on its own JS thread, and the native UI runs on the main thread. In a SwiftUI app, your code runs on the main thread by default. That is simple and safe, but it means slow CPU work in your code can make scrolling and animations slow." },
    { t: "p", text: "For slow CPU work, like parsing a large file or resizing photos, move it off the main actor. Mark an async function `@concurrent` (Swift 6.2 and later). It then runs on a background thread, and the main actor waits for it with `await` without freezing." },
    {
      t: "code",
      check: "run",
      code: `// Like in a new Xcode project, everything here is on the main actor
// by default, except the function marked @concurrent.

@concurrent
func sumOfSquares(upTo n: Int) async -> Int {
    // Runs on a background thread, so the UI stays smooth
    var total = 0
    for i in 1...n {
        total += i * i
    }
    return total
}

func showTotal() async {
    let total = await sumOfSquares(upTo: 1_000)   // the main actor waits, but is not blocked
    print("Total: \\(total)")                       // back on the main actor
}

await showTotal()`,
      output: `Total: 333833500`
    },
    { t: "p", text: "There is one trap with this default. Your data types are on the main actor too, and so are their protocol conformances, like `Codable`. If a `@concurrent` function decodes JSON into such a type, Swift warns: *main actor-isolated conformance of 'Order' to 'Decodable' cannot be used in @concurrent context*. In Swift 6 language mode this is an error. The fix is to mark plain data types `nonisolated`." },
    {
      t: "code",
      check: "run",
      code: `import Foundation

// nonisolated: this type does not belong to the main actor,
// so background code can create and decode it
nonisolated struct Order: Codable {
    let id: Int
    let total: Double
}

@concurrent
func decodeOrders(from data: Data) async throws -> [Order] {
    try JSONDecoder().decode([Order].self, from: data)
}

let json = #"[{"id": 1, "total": 9.5}, {"id": 2, "total": 20}]"#
let orders = try await decodeOrders(from: Data(json.utf8))
print(orders.count, orders[1].total)`,
      output: `2 20.0`,
      note: "Only plain data types need this. Keep your views and `@Observable` models on the main actor."
    },

    { t: "h", text: "Actors and Sendable" },
    { t: "p", text: "You can write your own actors. An `actor` is like a class that protects its data. Only one piece of code can use its properties at a time, so two tasks can never change them at the same moment. That kind of bug is called a **data race**. From outside the actor, you call its methods and read its properties with `await`, because you may have to wait for your turn." },
    {
      t: "code",
      check: "run",
      code: `actor VisitCounter {
    private(set) var count = 0

    func recordVisit() {
        count += 1
    }
}

let counter = VisitCounter()

// 100 child tasks run at the same time and all change the counter
await withTaskGroup(of: Void.self) { group in
    for _ in 1...100 {
        group.addTask {
            await counter.recordVisit()
        }
    }
}

print(await counter.count)`,
      output: `100`,
      note: "With a normal class and real threads, 100 updates at the same time could lose some of them. The actor runs them one by one, so the result is always 100. If you forget `await` on an actor call, Xcode warns you. In Swift 6 language mode it is an error."
    },
    { t: "p", text: "**Sendable** is a protocol for types that are safe to pass from one actor or task to another. Structs and enums are `Sendable` automatically when all their properties are `Sendable`. Most classes with `var` properties are not, because two threads could change the same object. The compiler checks this. In Swift 6 language mode, passing a value that is not safe from one actor to another is an error. For now, a simple rule is enough: share data between tasks as structs, enums and actors." },

    { t: "h", text: "TypeScript to Swift, side by side" },
    {
      t: "map",
      title: "Errors and concurrency cheat sheet",
      rows: [
        ["`throw new Error(\"...\")`", "`throw MyError.someCase`", "Throw values that conform to `Error`, usually enum cases."],
        ["any function can throw", "`func f() throws`", "Callers must write `try`."],
        ["`try { } catch (e) { }`", "`do { try ... } catch { error }`", "`catch` can match patterns."],
        ["`finally { }`", "`defer { }`", "Runs when the scope ends."],
        ["wrap in try/catch and return `undefined`", "`try?`", "Gives an optional."],
        ["no equivalent", "`try!`", "Crashes on error. Avoid it."],
        ["`{ ok: true, value } | { ok: false, error }`", "`Result<Value, Failure>`", "`.success` and `.failure`."],
        ["`async function f(): Promise<T>`", "`func f() async throws -> T`", "Call with `try await`."],
        ["`Promise.all([a(), b()])`", "`async let a = ...` and `await (a, b)`", "Tasks still running are cancelled if the code leaves early."],
        ["`Promise.all(list.map(f))`", "`withTaskGroup(of:)`", "Results arrive as tasks finish."],
        ["`void f()` (no await)", "`Task { await f() }`", "Starts async work from normal code."],
        ["`setTimeout(fn, ms)`", "`try await Task.sleep(for: .milliseconds(ms))`", "Pauses the task, not the thread."],
        ["`AbortController`", "`task.cancel()`", "Cooperative: code checks the flag."],
        ["`signal.aborted`", "`Task.isCancelled`, `try Task.checkCancellation()`", "Check in long loops."],
        ["UI thread", "`@MainActor`", "The default in new Xcode projects."],
        ["Web Worker for heavy work", "`@concurrent func`", "Runs off the main actor."],
        ["no equivalent", "`actor`", "Protects its data from data races."]
      ]
    },
    { t: "warn", title: "Prefer .task over Task in SwiftUI views", text: "A `Task { }` that you start yourself keeps running after the user leaves the screen, until it finishes or you cancel it. In SwiftUI, start work for a screen with the `.task` modifier instead. It starts when the view appears and is cancelled automatically when the view goes away. See [useEffect → .task & .onChange](#effects). Keep `Task { }` for button actions and other events." },

    {
      t: "exercise",
      title: "A wallet that can say no",
      prompt: "Make an enum `WalletError: Error` with two cases: `invalidAmount` and `insufficientFunds(missing: Int)`.\n\nWrite `func withdraw(_ amount: Int, from balance: Int) throws -> Int`. It throws `invalidAmount` when the amount is `0` or less, throws `insufficientFunds` when the amount is more than the balance, and otherwise returns the new balance.\n\nCall it for the amounts `30`, `0` and `80`, each time from a balance of `50`. Catch each error case. The output must be `Took 30, 20 left`, then `Amount must be more than 0`, then `Not enough money, 30 missing`.",
      hint: "Use two `guard` statements at the top of `withdraw`. In the loop, use `do { } catch WalletError.invalidAmount { } catch WalletError.insufficientFunds(let missing) { } catch { }`.",
      solution: `enum WalletError: Error {
    case invalidAmount
    case insufficientFunds(missing: Int)
}

func withdraw(_ amount: Int, from balance: Int) throws -> Int {
    guard amount > 0 else {
        throw WalletError.invalidAmount
    }
    guard amount <= balance else {
        throw WalletError.insufficientFunds(missing: amount - balance)
    }
    return balance - amount
}

for amount in [30, 0, 80] {
    do {
        let left = try withdraw(amount, from: 50)
        print("Took \\(amount), \\(left) left")
    } catch WalletError.invalidAmount {
        print("Amount must be more than 0")
    } catch WalletError.insufficientFunds(let missing) {
        print("Not enough money, \\(missing) missing")
    } catch {
        print("Unknown error")
    }
}`,
      check: "run",
      output: `Took 30, 20 left
Amount must be more than 0
Not enough money, 30 missing`,
      explain: "The last plain `catch` is required, because a plain `throws` function could throw any error type. With typed throws, `throws(WalletError)`, the two pattern catches would be enough."
    },
    {
      t: "exercise",
      title: "Load a dashboard in parallel",
      prompt: "Write two async functions. `fetchSteps() async throws -> Int` sleeps 30 ms and returns `8200`. `fetchWeather(online: Bool) async throws -> String` sleeps 10 ms, then throws `DashboardError.offline` if `online` is `false`, or returns `\"Sunny\"`.\n\nWrite `func loadDashboard(online: Bool) async` that starts both with `async let`, waits for both, and prints `8200 steps, Sunny`. If the weather call fails with `offline`, print `You are offline`.\n\nCall it once with `true` and once with `false`.",
      hint: "Put the `async let` lines and the `try await (steps, weather)` line inside the `do` block. `try await Task.sleep(for: .milliseconds(30))` is the sleep.",
      solution: `enum DashboardError: Error {
    case offline
}

func fetchSteps() async throws -> Int {
    try await Task.sleep(for: .milliseconds(30))
    return 8200
}

func fetchWeather(online: Bool) async throws -> String {
    try await Task.sleep(for: .milliseconds(10))
    guard online else { throw DashboardError.offline }
    return "Sunny"
}

func loadDashboard(online: Bool) async {
    do {
        async let steps = fetchSteps()
        async let weather = fetchWeather(online: online)
        let (s, w) = try await (steps, weather)
        print("\\(s) steps, \\(w)")
    } catch DashboardError.offline {
        print("You are offline")
    } catch {
        print("Error: \\(error)")
    }
}

await loadDashboard(online: true)
await loadDashboard(online: false)`,
      check: "run",
      output: `8200 steps, Sunny
You are offline`,
      explain: "Both calls start at the same time. The weather error is thrown at the `try await` line, and the matching `catch` prints the message. If an `async let` task were still running at that moment, Swift would cancel it for you."
    },
    {
      t: "quiz",
      q: "What does `let name = try? validate(username: \"\")` give you when `validate` throws?",
      options: ["An empty string", "`nil`", "The app crashes", "The error value"],
      answer: 1,
      why: "`try?` turns any thrown error into `nil`, so `name` is an optional `String?`. `try!` is the one that crashes."
    },
    {
      t: "quiz",
      q: "What is the Swift way to write `const [a, b] = await Promise.all([loadA(), loadB()])`?",
      options: [
        "`let a = await loadA()` and then `let b = await loadB()`",
        "`async let a = loadA()`, `async let b = loadB()`, then `let (x, y) = await (a, b)`",
        "`Task { loadA(); loadB() }`",
        "`Promise.all` works in Swift too"
      ],
      answer: 1,
      why: "`async let` starts each call at once in a child task. Two plain `await` lines would run one after the other and take twice as long."
    },

    { t: "h", text: "Where this shows up in SwiftUI" },
    { t: "p", text: "In SwiftUI you rarely create threads or callbacks. The `.task` modifier runs async code when a view appears and cancels it when the view goes away, as on [useEffect → .task & .onChange](#effects). Button actions start work with `Task { }` and update `@State`, as on [useState → @State](#state). Network calls are `try await` with `URLSession`, decoded with `Codable`, as on [fetch → URLSession](#networking). And the result usually goes into a loading enum with `do/catch`, as on [Loading, empty & error states](#loading)." }
  ]
});
