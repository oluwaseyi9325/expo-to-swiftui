/* Reference section: cheat sheet and two step-by-step projects.
   Wrapped in a function so the shared Swift snippets below stay private to this file. */
(() => {
GUIDE.add({
  id: "cheatsheet",
  section: "reference",
  order: 1,
  title: "Cheat sheet",
  navTitle: "Cheat sheet",
  rn: ["View", "Text", "FlatList", "StyleSheet", "useState", "useEffect", "expo-router", "Reanimated", "EAS"],
  swift: ["VStack", "List", "modifiers", "@State", ".task", "NavigationStack", "withAnimation", "Xcode"],
  summary: "One page that translates TypeScript, React Native and Expo into Swift and SwiftUI. Keep it open while you build. Each row links to the page that teaches it.",
  minutes: 25,
  blocks: [
    { t: "h", text: "How to use this page" },
    { t: "p", text: "Every table on this page has three columns. The left column is what you write today in TypeScript, React Native or Expo. The middle column is the Swift or SwiftUI way. The right column is a short note and a link to the page that teaches it in detail.\n\nThe tables follow the order you meet things when you build an app: the language, then components, layout and style, state, navigation, data, device features, animation and, last, the tools." },
    { t: "tip", title: "Search the page", text: "Press ⌘F (or Ctrl+F) in your browser and type the React Native name you know, for example `FlatList` or `useEffect`. The row shows you the SwiftUI name to search for in Xcode." },
    { t: "rn", title: "There is not always a one-to-one match", text: "Many rows say \"nothing\" in the middle column. That is good news: SwiftUI often does the job for you. For example, views stay inside the safe area and move up for the keyboard without a `SafeAreaView` or a `KeyboardAvoidingView`." },

    { t: "h", text: "Swift in 30 lines" },
    { t: "p", text: "This small program shows most of the Swift you need on day one: constants, variables, types, optionals, functions with labels, structs, enums, closures and string interpolation. Read it from top to bottom. The output is under the code." },
    {
      t: "code",
      file: "main.swift",
      check: "run",
      code: `// 1. Constants and variables
let shop = "Corner Shop"         // like const in TypeScript
var visits = 0                   // like let in TypeScript
visits += 2

// 2. Types are inferred, or written after a colon
let price: Double = 2.5
let fruits: [String] = ["Apple", "Pear"]
let stock: [String: Int] = ["Apple": 3, "Pear": 0]

// 3. Optionals: a value or nil
let note: String? = nil
print(note ?? "No note")

// 4. Functions have argument labels
func total(price: Double, quantity: Int) -> Double {
    price * Double(quantity)
}
print(total(price: price, quantity: visits))

// 5. Structs, enums, closures and switch
struct Item { let name: String; var inStock: Bool }
enum Filter { case all, inStock }

let items = fruits.map { Item(name: $0, inStock: (stock[$0] ?? 0) > 0) }
let filter = Filter.inStock
switch filter {
case .all: print(items.map(\\.name))
case .inStock: print(items.filter { $0.inStock }.map(\\.name))
}
print("\\(shop) sells \\(items.count) fruits")`,
      output: `No note
5.0
["Apple"]
Corner Shop sells 2 fruits`,
      note: "`\\.name` is a key path. It means \"the `name` property\", so `map(\\.name)` is the same as `map { $0.name }`. Learn the language step by step from [Variables, constants & types](#swift-basics)."
    },

    { t: "h", text: "TypeScript → Swift syntax" },
    { t: "p", text: "Swift looks a lot like TypeScript. The biggest differences are `let` and `var`, optionals instead of `null` and `undefined`, structs that are copied, and argument labels on functions." },
    {
      t: "map",
      title: "Values and types",
      rows: [
        ["`const name = \"Ada\"`", "`let name = \"Ada\"`", "A constant. Swift's `let` is TypeScript's `const`. [Variables](#swift-basics)"],
        ["`let count = 0`", "`var count = 0`", "A variable you can change. Careful: the two keywords swap meaning."],
        ["`number`", "`Int`, `Double`", "Whole numbers and decimals are different types. Convert with `Double(count)`. [Types](#swift-basics)"],
        ["`string`", "`String`", "Strings use double quotes only."],
        ["`boolean`", "`Bool`", "`true` and `false`, the same as in TypeScript."],
        ["`any` / `unknown`", "`Any`", "Rare in Swift. Use a real type, a protocol or a generic instead."],
        ["a template string with `${name}`", "`\"Hi \\(name)\"`", "String interpolation uses a backslash and brackets."],
        ["a multi-line template string", "`\"\"\"` ... `\"\"\"`", "Three double quotes start and end a multi-line string."],
        ["`number[]`", "`[Int]`", "An array. [Arrays, dictionaries & sets](#swift-collections)"],
        ["`Record<string, number>`", "`[String: Int]`", "A dictionary. Reading a key gives an optional: `stock[\"Apple\"]` is an `Int?`."],
        ["`Set<string>`", "`Set<String>`", "Unique values with no order, the same idea."],
        ["`[string, number]` (a tuple)", "`(String, Int)`", "Read the parts with `.0` and `.1`, or name them: `(name: String, age: Int)`."],
        ["`typeof x === \"string\"`", "`x is String`", "Checks the type while the app runs."],
        ["`x as Foo`", "`x as? Foo` / `x as! Foo`", "`as?` gives an optional. `as!` crashes if the type is wrong."],
        ["`type Id = string`", "`typealias Id = String`", "A second name for a type."]
      ]
    },
    {
      t: "map",
      title: "Optionals and your own types",
      rows: [
        ["`null`, `undefined`", "`nil`", "Only an optional can be `nil`. [Optionals](#swift-optionals)"],
        ["`name?: string` / `string | null`", "`var name: String?`", "The `?` after the type makes it optional."],
        ["`a ?? b`", "`a ?? b`", "The same operator."],
        ["`user?.name`", "`user?.name`", "Optional chaining works the same way."],
        ["`user!.name`", "`user!.name`", "Crashes the app if `user` is `nil`. Avoid it."],
        ["`if (user) { ... }`", "`if let user { ... }`", "Inside the braces, `user` is no longer optional."],
        ["`if (!user) return;`", "`guard let user else { return }`", "An early exit. After the `guard`, `user` is not optional."],
        ["`type Point = { x: number; y: number }`", "`struct Point { var x: Double; var y: Double }`", "Structs are values: assigning one makes a copy. [Structs & classes](#swift-structs)"],
        ["`{ ...user, name: \"Bo\" }`", "`var copy = user` then `copy.name = \"Bo\"`", "A copy of a struct is already a new value."],
        ["`class Store { }`", "`final class Store { }`", "Classes are shared references, like JavaScript objects. Use them for shared state."],
        ["`class Dog extends Animal`", "`class Dog: Animal`", "Only classes can inherit. Structs use protocols instead."],
        ["`interface Shape { area(): number }`", "`protocol Shape { func area() -> Double }`", "A type adopts it with `struct Square: Shape`. [Protocols](#swift-protocols)"],
        ["`\"small\" | \"large\"`", "`enum Size { case small, large }`", "Write `.small` when Swift knows the type. [Enums](#swift-enums)"],
        ["`{ kind: \"loaded\"; items: Item[] } | { kind: \"failed\"; message: string }`", "`enum LoadState { case loaded([Item]), failed(String) }`", "Associated values replace discriminated unions. Read them with `switch`."],
        ["`function first<T>(a: T[]): T | undefined`", "`func first<T>(_ a: [T]) -> T?`", "Generics look almost the same. [Generics](#swift-protocols)"],
        ["`get total() { ... }`", "`var total: Double { ... }`", "A computed property."],
        ["`static shared = new Store()`", "`static let shared = Store()`", "The same keyword. There is no `new` in Swift."],
        ["`private` / `#field`", "`private`", "Also `fileprivate` (this file only) and `internal` (the default: the whole app)."],
        ["`JSON.parse` / `JSON.stringify`", "`JSONDecoder` / `JSONEncoder`", "The type must conform to `Codable`. [fetch → URLSession](#networking)"]
      ]
    },
    {
      t: "map",
      title: "Functions, loops and errors",
      rows: [
        ["`function greet(name: string): string`", "`func greet(name: String) -> String`", "You call it with the label: `greet(name: \"Ada\")`. [Functions](#swift-functions)"],
        ["`greet(\"Ada\")` (no label)", "`func greet(_ name: String)`", "The `_` removes the label at the call site."],
        ["`(n = 1) => ...` (a default value)", "`func add(_ n: Int = 1)`", "Default values work the same way."],
        ["`(x) => x * 2`", "`{ x in x * 2 }` or `{ $0 * 2 }`", "A closure. `$0` is the first argument. [Closures](#swift-functions)"],
        ["a callback as the last argument", "a trailing closure: `items.map { $0.name }`", "The closure goes after the brackets, or replaces them."],
        ["`(...values: number[])`", "`func sum(_ values: Int...)`", "A variadic parameter. Inside, `values` is an array."],
        ["`for (const item of items)`", "`for item in items`", "[Operators & control flow](#swift-control-flow)"],
        ["`for (let i = 0; i < 5; i++)`", "`for i in 0..<5`", "`0..<5` is 0 to 4. `0...5` includes 5."],
        ["`items.forEach((item, i) => ...)`", "`for (i, item) in items.enumerated()`", "Gives you the index and the value."],
        ["`while (x) { }`", "`while x { }`", "No brackets around the condition."],
        ["`switch` with `break`", "`switch` with no `break`", "Cases do not fall through. A `switch` must cover every case."],
        ["`cond ? a : b`", "`cond ? a : b`", "The same."],
        ["`===` / `!==`", "`==` / `!=`", "`==` compares values. In Swift, `===` checks if two class references point to the same object."],
        ["`&&`, `||`, `!`", "`&&`, `||`, `!`", "The same. A condition must be a real `Bool`, never a number or a string."],
        ["`throw new Error(\"Offline\")`", "`throw ShopError.offline`", "Errors are usually enums that conform to `Error`. [Errors & async/await](#swift-async)"],
        ["`try { ... } catch (e) { ... }`", "`do { try load() } catch { ... }`", "Mark each call that can fail with `try`. Inside `catch`, the error is called `error`."],
        ["`async function load()`", "`func load() async throws`", "[Errors & async/await](#swift-async)"],
        ["`await load()`", "`try await load()`", "`try` comes first when the function can throw."],
        ["`Promise.all([a(), b()])`", "`async let x = a()`, `async let y = b()`, then `try await (x, y)`", "Runs both at the same time. For many tasks, use `withTaskGroup`."],
        ["`setTimeout(fn, 1000)`", "`try await Task.sleep(for: .seconds(1))`", "Inside an async function or a `.task`."],
        ["`import` / `export` between files", "nothing", "All files in an app target see each other. You only import frameworks. [Project structure](#architecture)"],
        ["`console.log(x)`", "`print(x)`", "Shows in the Xcode console. [Debugging & testing](#debugging)"]
      ]
    },
    {
      t: "map",
      title: "Arrays, strings, numbers and dates",
      rows: [
        ["`items.length`", "`items.count`", "Also `items.isEmpty`."],
        ["`items.push(x)`", "`items.append(x)`", "The array must be a `var`."],
        ["`items.map(fn)`", "`items.map { ... }`", "`compactMap` also drops the `nil` results."],
        ["`items.filter(fn)`", "`items.filter { ... }`", "The same idea."],
        ["`items.reduce((a, b) => a + b, 0)`", "`items.reduce(0, +)`", "The start value comes first."],
        ["`items.find(fn)`", "`items.first(where: { ... })`", "Returns an optional."],
        ["`items.findIndex(fn)`", "`items.firstIndex(where: { ... })`", "Returns an optional `Int`, not -1."],
        ["`items.some(fn)` / `items.every(fn)`", "`items.contains(where:)` / `items.allSatisfy`", "Both take a closure."],
        ["`items.includes(x)`", "`items.contains(x)`", "The values must be `Equatable`."],
        ["`items.sort((a, b) => a.price - b.price)`", "`items.sorted { $0.price < $1.price }`", "`sorted` returns a new array. `sort` changes the array in place."],
        ["`items.slice(0, 3)`", "`Array(items.prefix(3))`", "Also `suffix`, `dropFirst` and `dropLast`."],
        ["`items[0]`", "`items[0]` or `items.first`", "`items[0]` crashes on an empty array. `first` gives an optional."],
        ["`items.join(\", \")`", "`items.joined(separator: \", \")`", "For an array of strings."],
        ["`text.split(\",\")`", "`text.split(separator: \",\")`", "Gives an array of `Substring`. Wrap a part in `String(...)` to keep it."],
        ["`text.trim()`", "`text.trimmingCharacters(in: .whitespaces)`", "Use `.whitespacesAndNewlines` to remove new lines too."],
        ["`text.toUpperCase()`", "`text.uppercased()`", "And `lowercased()`."],
        ["`text.includes(\"tea\")`", "`text.contains(\"tea\")`", "For search, `localizedStandardContains` ignores case and accents."],
        ["`Object.keys(obj)`", "`dict.keys`", "Also `dict.values`, and `for (key, value) in dict`."],
        ["`Number(\"42\")`", "`Int(\"42\")`", "Gives an optional, because the text may not be a number."],
        ["`n.toFixed(2)`", "`n.formatted(.number.precision(.fractionLength(2)))`", "Or `String(format: \"%.2f\", n)`."],
        ["`Intl.NumberFormat` for money", "`price.formatted(.currency(code: \"EUR\"))`", "Uses the user's region for the symbol and the separators."],
        ["`new Date()`", "`Date.now`", "Show it with `date.formatted(date: .abbreviated, time: .shortened)`."],
        ["`Math.max(a, b)`, `Math.round(x)`", "`max(a, b)`, `x.rounded()`", "`min`, `max` and `abs` are global functions."],
        ["`Math.random()`", "`Double.random(in: 0..<1)`", "Also `Int.random(in: 1...6)` and `items.randomElement()`."]
      ]
    },

    { t: "h", text: "Components" },
    { t: "p", text: "In React Native you build screens from components. In SwiftUI you build them from views. A view is a small struct with a `body`. Most components have a view with almost the same name." },
    {
      t: "map",
      title: "Views, text, buttons and inputs",
      rows: [
        ["`<View>` (a column)", "`VStack { }`", "Puts children from top to bottom. [View → stacks](#view)"],
        ["`<View style={{ flexDirection: \"row\" }}>`", "`HStack { }`", "Puts children from left to right."],
        ["`<View>` with absolute children", "`ZStack { }`", "Puts children on top of each other."],
        ["`<Text>`", "`Text(\"Hello\")`", "[Text](#text)"],
        ["a nested `<Text>` for one bold word", "`Text(\"Hello **Ada**\")`", "Markdown works in string literals. For a variable, use `Text(\"Hi \\(Text(name).bold())\")`."],
        ["`<Image source={require(\"./photo.png\")} />`", "`Image(\"photo\")`", "Add the image to `Assets.xcassets` first. [Images & icons](#images)"],
        ["expo-image with a `uri`", "`AsyncImage(url: url)`", "Loads an image from a URL and shows a placeholder while it loads."],
        ["`@expo/vector-icons`", "`Image(systemName: \"star.fill\")`", "SF Symbols: thousands of icons built into iOS. [Images & icons](#images)"],
        ["`resizeMode=\"cover\"`", "`.resizable().scaledToFill()`", "Add `.clipped()` so the image does not spill out of its frame."],
        ["`resizeMode=\"contain\"`", "`.resizable().scaledToFit()`", "The whole image stays visible."],
        ["`<Button title=\"Save\" onPress={save} />`", "`Button(\"Save\") { save() }`", "[Pressable → Button](#buttons)"],
        ["`<Pressable onPress>` / `TouchableOpacity`", "`Button { ... } label: { ... }`", "Any view can be the label. `.buttonStyle(.plain)` removes the blue tint."],
        ["`onLongPress`", "`.onLongPressGesture { }` or `.contextMenu { }`", "A context menu is the iOS way to offer extra actions."],
        ["`disabled`", "`.disabled(true)`", "Works on any view, and on whole groups of views."],
        ["`<TextInput>`", "`TextField(\"Name\", text: $name)`", "Needs a binding. [TextInput → TextField](#text-input)"],
        ["`secureTextEntry`", "`SecureField(\"Password\", text: $password)`", "Hides the characters."],
        ["`multiline`", "`TextField(\"Notes\", text: $notes, axis: .vertical)`", "Grows as the user types. Use `TextEditor` for long text."],
        ["`keyboardType=\"email-address\"`", "`.keyboardType(.emailAddress)`", "Add `.textContentType(.emailAddress)` for autofill."],
        ["`autoCapitalize=\"none\"`", "`.textInputAutocapitalization(.never)`", "Add `.autocorrectionDisabled()` too."],
        ["`onSubmitEditing`", "`.onSubmit { }`", "Change the return key with `.submitLabel(.done)`."],
        ["`inputRef.current.focus()` / `Keyboard.dismiss()`", "`@FocusState` + `.focused($isFocused)`", "Set it to `true` to focus the field, or `false` to hide the keyboard."],
        ["`<Switch>`", "`Toggle(\"Wi-Fi\", isOn: $isOn)`", "[Switch → Toggle](#switch)"],
        ["a slider package", "`Slider(value: $volume, in: 0...1)`", "[Slider & Stepper](#slider)"],
        ["plus and minus buttons", "`Stepper(\"Qty: \\(qty)\", value: $qty, in: 1...10)`", "[Slider & Stepper](#slider)"],
        ["a picker package", "`Picker(\"Size\", selection: $size) { }`", "[Pickers & dates](#pickers)"],
        ["a segmented control package", "`Picker` + `.pickerStyle(.segmented)`", "[Pickers & dates](#pickers)"],
        ["a date-time picker package", "`DatePicker(\"Due\", selection: $date)`", "Add `displayedComponents: .date` to pick only a date."],
        ["a settings screen built by hand", "`Form { Section { } }`", "You get the grouped iOS style for free. [Building a form](#forms)"]
      ]
    },
    {
      t: "map",
      title: "Lists, overlays and system views",
      rows: [
        ["`<ScrollView>`", "`ScrollView { VStack { } }`", "[ScrollView](#scrollview)"],
        ["`<ScrollView horizontal>`", "`ScrollView(.horizontal) { HStack { } }`", "Hide the scroll bar with `.scrollIndicators(.hidden)`."],
        ["`<FlatList data renderItem>`", "`List(items) { item in Row(item: item) }`", "Rows are created lazily, like FlatList. [FlatList → List](#flatlist)"],
        ["`keyExtractor`", "`Identifiable` (an `id` property)", "Or `ForEach(names, id: \\.self)` for simple values."],
        ["`ListEmptyComponent`", "`ContentUnavailableView` in an `.overlay`", "[Loading, empty & error states](#loading)"],
        ["`ListHeaderComponent`", "a first `Section`, or `Section { } header: { }`", "Headers are part of the list content."],
        ["`ItemSeparatorComponent`", "built in", "Hide one with `.listRowSeparator(.hidden)`."],
        ["`onEndReached`", "`.task` on the last row", "Load the next page there."],
        ["`<RefreshControl>`", "`.refreshable { await reload() }`", "Pull to refresh with an async closure."],
        ["`<FlatList numColumns={3}>`", "`LazyVGrid(columns: ...)`", "[SectionList & grids](#sectionlist)"],
        ["`<SectionList sections>`", "`List { Section(\"Title\") { ... } }`", "[SectionList & grids](#sectionlist)"],
        ["`stickySectionHeadersEnabled`", "`.listStyle(.plain)`", "Plain lists pin their section headers at the top."],
        ["a swipeable row package", "`.swipeActions { Button(...) }`", "Works inside a `List`."],
        ["`<Modal visible>`", "`.sheet(isPresented: $show) { }`", "[Modals, sheets & alerts](#modals)"],
        ["`<Modal presentationStyle=\"fullScreen\">`", "`.fullScreenCover(isPresented: $show) { }`", "Covers the whole screen."],
        ["@gorhom/bottom-sheet", "`.sheet` + `.presentationDetents([.medium, .large])`", "Native half-height sheets with a grabber."],
        ["`Alert.alert(\"Title\", \"Message\")`", "`.alert(\"Title\", isPresented: $show) { } message: { }`", "The buttons go in the first closure."],
        ["`ActionSheetIOS`", "`.confirmationDialog(\"Title\", isPresented: $show) { }`", "A list of choices from the bottom."],
        ["`<ActivityIndicator>`", "`ProgressView()`", "`ProgressView(value: 0.4)` draws a bar. [Loading states](#loading)"],
        ["`<SafeAreaView>`", "nothing", "Views stay inside the safe area by default. `.ignoresSafeArea()` draws under the bars."],
        ["`<KeyboardAvoidingView>`", "nothing", "SwiftUI moves content up for the keyboard. Add `.scrollDismissesKeyboard(.interactively)`."],
        ["`<StatusBar style=\"light\" />`", "follows light and dark mode", "`.statusBarHidden()` hides it. There is no direct style modifier."],
        ["`<Fragment>` / `<>`", "nothing, or `Group { }`", "A `body` can return several views."],
        ["`{show && <Badge />}`", "`if show { Badge() }`", "Normal `if` and `switch` work inside a view body."],
        ["`items.map(i => <Row key={i.id} />)`", "`ForEach(items) { Row(item: $0) }`", "Inside a stack or a list."],
        ["props", "stored properties: `let title: String`", "The struct's memberwise init is your props object."],
        ["`children`", "`@ViewBuilder let content: Content`", "A view that wraps other views, like a card. [Card design](#cards)"],
        ["`Linking.openURL(url)`", "`Link(\"Help\", destination: url)` or `@Environment(\\.openURL)`", "Opens Safari or another app."],
        ["`Share.share({ message })`", "`ShareLink(item: url)`", "Shows the system share sheet."],
        ["react-native-maps", "`Map { Marker(\"Shop\", coordinate: spot) }`", "From MapKit. Add `import MapKit`."],
        ["react-native-webview", "`WebView(url: url)`", "From WebKit, iOS 26 and later. Older versions need a `WKWebView` wrapper."],
        ["expo-video `<VideoView>`", "`VideoPlayer(player: AVPlayer(url: url))`", "From AVKit."]
      ]
    },

    { t: "h", text: "Layout and style props" },
    { t: "p", text: "React Native puts layout and style in one `style` object. SwiftUI uses **modifiers**: small functions you chain after a view, like `.padding()` or `.background(.blue)`. The order of modifiers matters, because each one wraps the view before it." },
    {
      t: "map",
      title: "Flexbox, size and position",
      rows: [
        ["`flexDirection: \"column\"`", "`VStack`", "The default direction in React Native. [View → stacks](#view)"],
        ["`flexDirection: \"row\"`", "`HStack`", "Left to right."],
        ["`gap: 12`", "`VStack(spacing: 12)`", "Stacks add a small gap by default. `spacing: 0` removes it."],
        ["`alignItems: \"flex-start\"` (in a column)", "`VStack(alignment: .leading)`", "Stacks centre their children by default."],
        ["`alignItems: \"center\"` (in a row)", "`HStack` (the default)", "`HStack(alignment: .top)` aligns to the top. `.firstTextBaseline` lines up text."],
        ["`justifyContent: \"space-between\"`", "`Spacer()` between the views", "A `Spacer` takes all the free space."],
        ["`justifyContent: \"flex-end\"`", "`Spacer()` before the views", "Pushes the views to the end."],
        ["`flex: 1`", "`.frame(maxWidth: .infinity, maxHeight: .infinity)`", "Lets a view grow to fill the space."],
        ["`alignSelf: \"stretch\"` / `width: \"100%\"`", "`.frame(maxWidth: .infinity)`", "Add `alignment: .leading` to keep text on the left."],
        ["`width: 100, height: 50`", "`.frame(width: 100, height: 50)`", "Sizes are in points."],
        ["`minHeight: 44`", "`.frame(minHeight: 44)`", "Also `maxWidth`, `minWidth` and `maxHeight`."],
        ["`width: \"50%\"`", "`.containerRelativeFrame(.horizontal) { width, _ in width / 2 }`", "Or `GeometryReader` for full control."],
        ["`aspectRatio: 16 / 9`", "`.aspectRatio(16 / 9, contentMode: .fit)`", "Use `.fill` to cover the space."],
        ["`padding: 16`", "`.padding(16)` or `.padding()`", "`.padding()` uses the system default, about 16 points."],
        ["`paddingHorizontal: 16`", "`.padding(.horizontal, 16)`", "Also `.vertical`, `.top`, `.leading` and more."],
        ["`margin: 8`", "`.padding(8)` after the background, or stack `spacing`", "SwiftUI has no margin. The order of modifiers decides. [StyleSheet → modifiers](#styling)"],
        ["`position: \"absolute\"` on top", "`.overlay(alignment: .topTrailing) { Badge() }`", "Puts a view on top without changing the layout."],
        ["`position: \"absolute\"` behind", "`.background { Color.blue }`", "Puts a view behind, at the same size."],
        ["`top: 10, left: 20` (a shift)", "`.offset(x: 20, y: 10)`", "Moves the drawing only. Other views do not move."],
        ["`zIndex: 1`", "`.zIndex(1)`", "In a `ZStack`, later views are already on top."],
        ["`overflow: \"hidden\"`", "`.clipped()` or `.clipShape(...)`", "Cuts off anything outside the frame."],
        ["`flexWrap: \"wrap\"`", "`LazyVGrid(columns: [GridItem(.adaptive(minimum: 80))])`", "There is no built-in wrapping stack. You can also write a custom `Layout`."],
        ["`useWindowDimensions()`", "`GeometryReader { proxy in }`", "Gives the size of the space the view gets, not the whole screen."],
        ["`display: \"none\"`", "an `if` around the view, or `.hidden()`", "`.hidden()` keeps the space. `if` removes the view."],
        ["`hitSlop`", "padding + `.contentShape(.rect)`", "Makes the tappable area bigger."],
        ["`pointerEvents=\"none\"`", "`.allowsHitTesting(false)`", "Taps go through to the view behind."]
      ]
    },
    {
      t: "map",
      title: "Colours, borders, shadows and fonts",
      rows: [
        ["`backgroundColor: \"blue\"`", "`.background(.blue)`", "Takes any `ShapeStyle`: a colour, a gradient or a material."],
        ["`color: \"gray\"` on text", "`.foregroundStyle(.secondary)`", "`.secondary` adapts to dark mode. [Text](#text)"],
        ["`opacity: 0.5`", "`.opacity(0.5)`", "The same."],
        ["`borderRadius: 12`", "`.clipShape(.rect(cornerRadius: 12))`", "Or `.background(.blue, in: .rect(cornerRadius: 12))`."],
        ["`borderRadius: 999` (a pill)", "`.clipShape(.capsule)`", "`.clipShape(.circle)` for a circle."],
        ["`borderWidth: 1`, `borderColor`", "`.overlay(RoundedRectangle(cornerRadius: 12).stroke(.gray))`", "`.border(.gray)` only draws square corners."],
        ["`shadowColor`, `shadowOpacity`, `shadowRadius`, `shadowOffset`", "`.shadow(color: .black.opacity(0.1), radius: 8, y: 4)`", "One modifier for all four. [Card design](#cards)"],
        ["`elevation: 4` (Android)", "`.shadow(radius: 4)`", "iOS only has shadows."],
        ["`\"#FF6600\"` (a hex colour)", "`Color(red: 1, green: 0.4, blue: 0)`", "Better: add a Color Set to `Assets.xcassets` and write `Color(\"Brand\")`."],
        ["`PlatformColor(\"systemBackground\")`", "`Color(.systemBackground)`", "System colours change with dark mode."],
        ["`useColorScheme()`", "`@Environment(\\.colorScheme) private var scheme`", "Often not needed, because system colours adapt on their own."],
        ["`fontSize: 17`", "`.font(.body)`", "Text styles like `.largeTitle`, `.headline` and `.caption` grow with the user's text size."],
        ["`fontSize: 40` (an exact size)", "`.font(.system(size: 40))`", "Does not follow the user's text size."],
        ["`fontWeight: \"600\"`", "`.fontWeight(.semibold)`", "`.bold()` is a shortcut."],
        ["`fontFamily: \"Inter\"`", "`.font(.custom(\"Inter\", size: 17))`", "Add the font file to the target first. See expo-font below."],
        ["`fontStyle: \"italic\"`", "`.italic()`", "The same."],
        ["`fontVariant: [\"tabular-nums\"]`", "`.monospacedDigit()`", "Numbers keep the same width, good for prices and timers."],
        ["`textAlign: \"center\"`", "`.multilineTextAlignment(.center)`", "For text with more than one line."],
        ["`numberOfLines={2}`", "`.lineLimit(2)`", "Long text ends with \"...\"."],
        ["`lineHeight: 24`", "`.lineSpacing(4)`", "Adds space between lines. It does not set the line height."],
        ["`letterSpacing: 1`", "`.tracking(1)`", "The same idea."],
        ["`textTransform: \"uppercase\"`", "`.textCase(.uppercase)`", "Also `.lowercase`."],
        ["`textDecorationLine: \"line-through\"`", "`.strikethrough()`", "And `.underline()`."],
        ["`transform: [{ rotate: \"45deg\" }]`", "`.rotationEffect(.degrees(45))`", "Also `.rotation3DEffect` for 3D."],
        ["`transform: [{ scale: 1.2 }]`", "`.scaleEffect(1.2)`", "The same idea."],
        ["`StyleSheet.create({ card: { ... } })`", "a `ViewModifier` or a `View` extension", "Write `.cardStyle()` once and reuse it. [StyleSheet → modifiers](#styling)"],
        ["a theme object with colour tokens", "`extension ShapeStyle where Self == Color { static var brand: Color { ... } }`", "Then `.foregroundStyle(.brand)` works everywhere."],
        ["`tintColor`", "`.tint(.orange)`", "Colours the buttons, toggles and links inside the view."]
      ]
    },

    { t: "h", text: "Hooks and state" },
    { t: "p", text: "SwiftUI has no hooks. Instead, you mark properties with **property wrappers** like `@State` and `@Environment`. A property wrapper is a keyword with `@` that gives a property extra behaviour. When a value changes, SwiftUI runs `body` again, like a re-render." },
    {
      t: "map",
      title: "React hooks → SwiftUI",
      rows: [
        ["`const [count, setCount] = useState(0)`", "`@State private var count = 0`", "Change it directly: `count += 1`. [useState → @State](#state)"],
        ["`setItems([...items, x])`", "`items.append(x)`", "No copy is needed. SwiftUI sees the change."],
        ["passing `value` and `onChange` to a child", "`@Binding var value` in the child, `$value` from the parent", "A binding is a two-way link to state that lives in another view."],
        ["`useEffect(() => { load() }, [])`", "`.task { await load() }`", "Runs when the view appears. It is cancelled when the view disappears. [useEffect → .task](#effects)"],
        ["`useEffect(() => { ... }, [id])`", "`.task(id: id) { }`", "Runs again when `id` changes, and cancels the old run."],
        ["`useEffect` that reacts to a value", "`.onChange(of: value) { oldValue, newValue in }`", "Runs after the value changes."],
        ["a cleanup function: `return () => sub.remove()`", "`.onDisappear { }`", "Work inside `.task` stops on its own."],
        ["`useMemo(() => expensive(a), [a])`", "a computed property: `var total: Double { ... }`", "Runs each time you read it, so usually each time `body` runs. Keep it cheap, or store the result in `@State`."],
        ["`useCallback(fn, [])`", "a method on the view", "There are no stale closures in SwiftUI, so you never wrap functions."],
        ["`useRef` for focus", "`@FocusState`", "[TextInput → TextField](#text-input)"],
        ["`useRef` to scroll a list", "`ScrollViewReader` + `proxy.scrollTo(id)`", "Or `.scrollPosition(id: $id)`."],
        ["`useRef` for a value that should not redraw", "a property marked `@ObservationIgnored` in an `@Observable` class", "SwiftUI does not watch that property."],
        ["`createContext` + `<Provider value>`", "`.environment(store)`", "Gives an object to every child view. [Context & stores → @Observable](#shared-state)"],
        ["`useContext(StoreContext)`", "`@Environment(Store.self) private var store`", "Reads the object back."],
        ["a Zustand or Redux store", "`@Observable final class Store`", "Views redraw when a property they read changes. [Context & stores](#shared-state)"],
        ["`useReducer(reducer, initial)`", "methods on an `@Observable` class", "Or an `enum Action` and a `func send(_ action: Action)`."],
        ["a custom hook like `useCart()`", "an `@Observable` class, or a `View` extension", "Share logic with a model object. Share view code with a modifier."],
        ["`React.memo`", "nothing", "SwiftUI skips views whose inputs did not change."],
        ["`key={id}` to reset a component", "`.id(id)`", "A new id makes a new view with fresh state."],
        ["`AppState.addEventListener(\"change\", ...)`", "`@Environment(\\.scenePhase)` + `.onChange(of: scenePhase)`", "The values are `.active`, `.inactive` and `.background`."]
      ]
    },

    { t: "h", text: "Navigation with expo-router" },
    { t: "p", text: "expo-router builds screens from files. SwiftUI builds navigation from views and values: a `NavigationStack` shows a screen, and you push a value to open the next one." },
    {
      t: "map",
      title: "expo-router → NavigationStack and TabView",
      rows: [
        ["`app/_layout.tsx` with `<Stack />`", "`NavigationStack { HomeView() }`", "Screens are views, not files. [Stack navigation](#stack)"],
        ["`<Stack.Screen options={{ title: \"Orders\" }} />`", "`.navigationTitle(\"Orders\")`", "Put it on the screen's content, inside the stack."],
        ["`headerLargeTitle: true`", "the default", "`.navigationBarTitleDisplayMode(.inline)` gives a small title."],
        ["`headerRight: () => <Button />`", "`.toolbar { ToolbarItem(placement: .topBarTrailing) { } }`", "Also `.topBarLeading` and `.bottomBar`."],
        ["`headerShown: false`", "`.toolbar(.hidden, for: .navigationBar)`", "Hides the bar on that screen."],
        ["`<Link href=\"/order/42\">`", "`NavigationLink(value: order) { Text(order.title) }`", "Plus `.navigationDestination(for: Order.self) { OrderView(order: $0) }`."],
        ["`app/order/[id].tsx`", "`.navigationDestination(for: Order.self)`", "The type of the value picks the screen."],
        ["`useLocalSearchParams()`", "a normal property: `let order: Order`", "You pass real values, not strings in a URL."],
        ["`router.push(\"/order/42\")`", "`path.append(order)`", "With `@State private var path: [Order] = []` and `NavigationStack(path: $path)`."],
        ["`router.back()`", "`dismiss()`", "From `@Environment(\\.dismiss) private var dismiss`."],
        ["`router.dismissAll()`", "`path.removeAll()`", "Goes back to the first screen."],
        ["`router.replace(\"/order/7\")`", "`path.removeLast()` then `path.append(next)`", "Swaps the top screen."],
        ["`(tabs)/_layout.tsx` with `<Tabs>`", "`TabView { Tab(\"Home\", systemImage: \"house\") { } }`", "[Bottom tabs → TabView](#tabs)"],
        ["`tabBarIcon`", "`systemImage:` on `Tab`", "An SF Symbol name."],
        ["`tabBarBadge: 3`", "`.badge(3)`", "On the `Tab`."],
        ["`presentation: \"modal\"`", "`.sheet(isPresented:)` or `.sheet(item:)`", "[Modals, sheets & alerts](#modals)"],
        ["`presentation: \"formSheet\"` + `sheetAllowedDetents`", "`.presentationDetents([.medium])`", "Inside the sheet content."],
        ["`presentation: \"fullScreenModal\"`", "`.fullScreenCover(isPresented:)`", "Covers the whole screen."],
        ["expo-router `Drawer`", "no built-in drawer", "Build one with a `ZStack` and `.transition(.move(edge: .leading))`. [Side drawer](#drawer)"],
        ["`headerSearchBarOptions`", "`.searchable(text: $query)`", "Adds the iOS search field to the navigation bar."],
        ["`<Redirect href=\"/login\" />`", "`if signedIn { HomeView() } else { LoginView() }`", "Change the root view with state."],
        ["`scheme` in app.json + `Linking`", "URL Types in the target's Info tab + `.onOpenURL { url in }`", "[Deep links](#deep-links)"],
        ["universal links (`associatedDomains`)", "the Associated Domains capability + `.onOpenURL`", "[Deep links](#deep-links)"],
        ["`navigation.setOptions({ title })`", "`.navigationTitle(title)` with a state value", "The title updates when the state changes."],
        ["`useFocusEffect`", "`.onAppear { }`", "Runs each time the screen comes back into view."]
      ]
    },

    { t: "h", text: "Data and storage" },
    { t: "p", text: "You do not need packages for networking or a database. `URLSession` does what `fetch` does, `@AppStorage` replaces AsyncStorage for small settings, and SwiftData is a built-in database." },
    {
      t: "map",
      title: "Network, settings and databases",
      rows: [
        ["`fetch(url)`", "`try await URLSession.shared.data(from: url)`", "Returns `(Data, URLResponse)`. [fetch → URLSession](#networking)"],
        ["`await res.json()`", "`try JSONDecoder().decode(Order.self, from: data)`", "The type conforms to `Codable`, and its property names match the JSON keys."],
        ["`res.ok` / `res.status`", "`(response as? HTTPURLResponse)?.statusCode`", "URLSession does not throw on a 404 or a 500. Check the code yourself."],
        ["`fetch(url, { method: \"POST\", body })`", "a `URLRequest` with `httpMethod = \"POST\"` and `httpBody`", "Then `try await URLSession.shared.data(for: request)`."],
        ["axios", "`URLSession`", "No package is needed. Write a small `APIClient` struct."],
        ["React Query / SWR", "an `@Observable` store + `.task` + `.refreshable`", "Keep the last result in the store. [Loading, empty & error states](#loading)"],
        ["`AbortController`", "task cancellation", "`.task` cancels the request when the view disappears."],
        ["`new WebSocket(url)`", "`URLSession.shared.webSocketTask(with: url)`", "Call `resume()` to connect."],
        ["NetInfo", "`NWPathMonitor`", "From the Network framework."],
        ["AsyncStorage for one setting", "`@AppStorage(\"theme\") private var theme = \"system\"`", "Saved in `UserDefaults`. The view redraws when it changes. [Storage](#storage)"],
        ["AsyncStorage outside a component", "`UserDefaults.standard.set(true, forKey: \"seenIntro\")`", "Read it with `bool(forKey:)`, `string(forKey:)` and so on."],
        ["AsyncStorage with a JSON blob", "`Codable` + a file in `URL.documentsDirectory`", "`JSONEncoder().encode(items)`, then `data.write(to: url)`."],
        ["expo-sqlite / WatermelonDB", "SwiftData", "A database you use through normal classes. [Storage](#storage)"],
        ["a table schema", "`@Model final class TodoItem { ... }`", "Plus `.modelContainer(for: TodoItem.self)` on the app. [Project: Todo app](#project-todo)"],
        ["`SELECT * FROM todos ORDER BY dueDate`", "`@Query(sort: \\TodoItem.dueDate) private var items: [TodoItem]`", "The view redraws when the data changes."],
        ["`WHERE isDone = 0`", "`@Query(filter: #Predicate<TodoItem> { !$0.isDone })`", "A predicate is a filter that SwiftData checks for you."],
        ["`INSERT` / `DELETE`", "`context.insert(item)` / `context.delete(item)`", "From `@Environment(\\.modelContext) private var context`."],
        ["`UPDATE`", "change the property: `item.isDone = true`", "SwiftData saves it for you."],
        ["`EXPO_PUBLIC_API_URL`", "a build setting in an `.xcconfig` file, read through Info.plist", "Or a Swift file with constants. Never put secrets in the app."]
      ]
    },

    { t: "h", text: "Expo modules → Apple frameworks" },
    { t: "p", text: "Most Expo modules are wrappers around Apple frameworks. In Swift you call the framework directly. Features that use private data (camera, location, contacts) need a usage description in Info.plist, the same as `ios.infoPlist` in app.json." },
    {
      t: "map",
      title: "Device features",
      rows: [
        ["expo-notifications (local)", "UserNotifications: `UNUserNotificationCenter`", "[Notifications](#notifications)"],
        ["`requestPermissionsAsync()`", "`try await center.requestAuthorization(options: [.alert, .sound, .badge])`", "Returns `true` if the user allows."],
        ["`scheduleNotificationAsync({ content, trigger })`", "a `UNNotificationRequest` + `try await center.add(request)`", "Triggers: `UNTimeIntervalNotificationTrigger` and `UNCalendarNotificationTrigger`."],
        ["`getExpoPushTokenAsync()`", "`UIApplication.shared.registerForRemoteNotifications()`", "The device token arrives in an app delegate. Your server sends pushes to APNs (Apple's push service)."],
        ["`addNotificationResponseReceivedListener`", "`UNUserNotificationCenterDelegate`", "`userNotificationCenter(_:didReceive:)` runs when the user taps a notification."],
        ["expo-image-picker", "`PhotosPicker(selection: $item, matching: .images)`", "From PhotosUI. It needs no permission prompt. [Camera, photos, location & haptics](#device-apis)"],
        ["expo-camera", "AVFoundation: `AVCaptureSession`", "Wrap the camera preview in a `UIViewRepresentable`. Needs `NSCameraUsageDescription`."],
        ["expo-location", "Core Location: `CLLocationManager`", "`CLLocationUpdate.liveUpdates()` gives an async stream. Needs `NSLocationWhenInUseUsageDescription`."],
        ["expo-haptics", "`.sensoryFeedback(.success, trigger: value)`", "Or `UIImpactFeedbackGenerator(style: .light).impactOccurred()`."],
        ["expo-secure-store", "Keychain Services: `SecItemAdd`, `SecItemCopyMatching`", "For tokens and passwords. Never `UserDefaults`. [Storage](#storage)"],
        ["expo-file-system", "`FileManager` + `URL.documentsDirectory`", "`try data.write(to: url)` and `try Data(contentsOf: url)`."],
        ["expo-linear-gradient", "`LinearGradient(colors: [.blue, .purple], startPoint: .top, endPoint: .bottom)`", "Or `.background(.blue.gradient)` for a soft gradient."],
        ["expo-blur `<BlurView>`", "`.background(.ultraThinMaterial)`", "Materials blur what is behind them. iOS 26 adds `.glassEffect()`."],
        ["expo-splash-screen", "the Launch Screen in Info.plist + a SwiftUI overlay", "[Splash screen](#splash)"],
        ["expo-font / `useFonts`", "the font file in the target + `UIAppFonts` in Info.plist", "Then `.font(.custom(\"Inter-Bold\", size: 17))`. There is no loading step."],
        ["expo-constants (the app version)", "`Bundle.main.infoDictionary?[\"CFBundleShortVersionString\"]`", "The build number is `CFBundleVersion`."],
        ["expo-updates (over-the-air updates)", "no equivalent", "New code always ships through TestFlight and the App Store. [Build & release](#release)"],
        ["expo-clipboard", "`UIPasteboard.general.string`", "`PasteButton` pastes without a permission alert."],
        ["expo-sharing", "`ShareLink(item: fileURL)`", "The system share sheet."],
        ["expo-localization", "`Locale.current` + a String Catalog", "Xcode collects the strings from `Text(\"...\")` into the catalog for you."],
        ["expo-web-browser", "`openURL`, or a wrapped `SFSafariViewController`", "`openURL` leaves your app and opens Safari."],
        ["expo-auth-session", "`@Environment(\\.webAuthenticationSession)`", "From AuthenticationServices. Opens a secure sign-in sheet."],
        ["expo-local-authentication", "`LAContext().evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason:)`", "Face ID. Needs `NSFaceIDUsageDescription`."],
        ["expo-audio", "`AVAudioPlayer`", "From AVFoundation."],
        ["expo-contacts", "Contacts: `CNContactStore`", "Needs `NSContactsUsageDescription`."],
        ["expo-calendar", "EventKit: `EKEventStore`", "Needs a calendar usage description."],
        ["expo-sensors", "Core Motion: `CMMotionManager`", "Accelerometer, gyroscope and more."],
        ["expo-store-review", "`@Environment(\\.requestReview)`", "From StoreKit. Call `requestReview()`."],
        ["expo-device", "`UIDevice.current`", "`.model`, `.systemVersion` and more."],
        ["expo-keep-awake", "`UIApplication.shared.isIdleTimerDisabled = true`", "Set it back to `false` when you are done."]
      ]
    },

    { t: "h", text: "Animation and gestures" },
    { t: "p", text: "In Reanimated you animate a shared value. In SwiftUI you change normal state inside `withAnimation`, and every view that reads that state moves to its new look smoothly." },
    {
      t: "map",
      title: "Reanimated and Gesture Handler → SwiftUI",
      rows: [
        ["`withTiming(1, { duration: 300 })`", "`withAnimation(.easeInOut(duration: 0.3)) { isOpen = true }`", "Change state inside `withAnimation`. [Animations & gestures](#animations)"],
        ["`withSpring(1)`", "`withAnimation(.spring) { }`", "Also `.bouncy` and `.snappy`."],
        ["`useSharedValue(0)`", "`@State private var offset = 0.0`", "Plain state. There is no separate animated value."],
        ["`useAnimatedStyle(() => ({ opacity }))`", "modifiers that read state: `.opacity(isOn ? 1 : 0)`", "The modifier is the style."],
        ["`LayoutAnimation.configureNext(...)`", "`.animation(.default, value: items)`", "Animates every change of `items` in that view."],
        ["`entering={FadeIn}`", "`.transition(.opacity)`", "For a view inside an `if`. The state change must be animated."],
        ["`exiting={SlideOutLeft}`", "`.transition(.move(edge: .leading))`", "`.scale.combined(with: .opacity)` combines two transitions."],
        ["`withRepeat(withTiming(...), -1, true)`", "`.easeInOut(duration: 1).repeatForever(autoreverses: true)`", "A modifier on the animation."],
        ["`withDelay(200, ...)`", "`.spring.delay(0.2)`", "Delays are in seconds."],
        ["`withSequence(...)`", "`.keyframeAnimator` or `.phaseAnimator`", "Runs several steps one after another."],
        ["a shared element transition", "`.matchedGeometryEffect(id:in:)`", "For pushes, `.navigationTransition(.zoom(sourceID:in:))` (iOS 18)."],
        ["an animated icon", "`.symbolEffect(.bounce, value: count)`", "SF Symbols have built-in effects."],
        ["`interpolate(scrollY, ...)`", "`.scrollTransition { content, phase in }`", "Changes a row as it scrolls in and out."],
        ["`Gesture.Tap()` / `onPress`", "`.onTapGesture { }`", "Prefer `Button` for anything that acts like a button."],
        ["`Gesture.Pan()`", "`DragGesture()`", "`.gesture(DragGesture().onChanged { }.onEnded { })`."],
        ["`Gesture.Pinch()`", "`MagnifyGesture()`", "`value.magnification` is the scale."],
        ["`Gesture.Rotation()`", "`RotateGesture()`", "`value.rotation` is an angle."],
        ["`Gesture.LongPress()`", "`LongPressGesture()`", "Or the shortcut `.onLongPressGesture { }`."],
        ["`Gesture.Simultaneous(a, b)`", "`.simultaneousGesture(...)`", "Both gestures can run at once."],
        ["a `Swipeable` row", "`.swipeActions(edge: .trailing) { }`", "Inside a `List`. [FlatList → List](#flatlist)"],
        ["react-native-pager-view", "`TabView` + `.tabViewStyle(.page)`", "Swipe between full pages."],
        ["a snapping carousel", "`.scrollTargetBehavior(.paging)`", "Or `.viewAligned` with `.scrollTargetLayout()`."]
      ]
    },

    { t: "h", text: "Tooling" },
    { t: "p", text: "Xcode is your editor, bundler, simulator launcher, debugger and release tool in one app. There is no separate dev server." },
    {
      t: "map",
      title: "Expo CLI, EAS and npm → Xcode",
      rows: [
        ["`npx expo start`", "Xcode: Product → Run (⌘R)", "Builds the app and starts it in the Simulator. [Xcode, Simulator & your first app](#setup)"],
        ["Fast Refresh", "`#Preview` in the Xcode canvas", "Updates while you type. Use ⌘R to run the full app."],
        ["Expo Go", "the iOS Simulator and Xcode Previews", "No extra app is needed."],
        ["Expo Go on your own phone", "your iPhone as the run destination", "Connect it once and turn on Developer Mode. [Setup](#setup)"],
        ["`npx expo run:ios`", "pick a simulator in the toolbar, then ⌘R", "The same thing, without the terminal."],
        ["`app.json` / `app.config.ts`", "the target's General, Signing and Info tabs", "Name, bundle id, version, icons and permissions live there."],
        ["`ios.bundleIdentifier`", "Bundle Identifier", "In Signing & Capabilities."],
        ["`version` / `ios.buildNumber`", "Version / Build", "In the General tab (`MARKETING_VERSION` / `CURRENT_PROJECT_VERSION`)."],
        ["`ios.infoPlist` / config plugins", "the Info tab, or the `Info.plist` file", "Edit it directly."],
        ["`npx expo prebuild`", "nothing", "The Xcode project is the source. You own it from day one."],
        ["`npm install some-package`", "File → Add Package Dependencies...", "Swift Package Manager. Apple frameworks cover many needs already."],
        ["`package-lock.json`", "`Package.resolved`", "Pins the exact package versions."],
        ["`eas build`", "Product → Archive", "Or Xcode Cloud to build on a server. [Build & release](#release)"],
        ["`eas submit`", "Organizer → Distribute App → App Store Connect", "Then TestFlight or App Store review."],
        ["EAS credentials", "Automatically manage signing", "Xcode creates the certificates and profiles for your team."],
        ["Metro bundler", "the Xcode build system", "Swift compiles to machine code. There is no JavaScript bundle."],
        ["`tsc` (a type check)", "Product → Build (⌘B)", "Errors show in the Issue navigator and next to the code."],
        ["Jest", "Swift Testing: `@Test` and `#expect`", "Run the tests with ⌘U. [Debugging & testing](#debugging)"],
        ["Detox / Maestro", "XCUITest", "A UI test target that taps through your app."],
        ["`console.log`", "`print()` or `Logger`", "`Logger` from OSLog adds levels and categories. [Debugging & testing](#debugging)"],
        ["a `debugger` statement", "a breakpoint", "Click a line number. Type `po value` in the console to print a value."],
        ["React DevTools", "Debug View Hierarchy", "A 3D picture of every view on the screen."],
        ["the performance monitor", "Instruments", "Product → Profile (⌘I). It has a SwiftUI template."],
        ["ESLint / Prettier", "`swift-format`", "It ships with Xcode 16 and later."]
      ]
    },
    { t: "warn", title: "Rows are starting points", text: "A short row cannot show every detail. When you use something for the first time, open the linked page. It shows the full code, the iPhone result and the common mistakes." },

    { t: "h", text: "Practice" },
    { t: "p", text: "Use the tables to translate this small React Native component into SwiftUI. Try it without looking at the solution first." },
    {
      t: "code",
      lang: "tsx",
      file: "Counter.tsx",
      code: `import { useState } from "react";
import { Pressable, Text, View } from "react-native";

export function Counter({ label }: { label: string }) {
  const [count, setCount] = useState(0);

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 16 }}>
      <Text style={{ flex: 1, fontSize: 17 }}>{label}</Text>
      <Pressable onPress={() => setCount(count + 1)}>
        <Text style={{ color: "#007AFF", fontSize: 17 }}>Add</Text>
      </Pressable>
      <Text style={{ fontWeight: "600", fontVariant: ["tabular-nums"] }}>{count}</Text>
    </View>
  );
}`
    },
    {
      t: "exercise",
      title: "Translate the counter",
      prompt: "Write a SwiftUI view called `Counter` that does the same job as the component above. It takes a `label`, keeps a `count`, and has an **Add** button that adds 1.",
      hint: "Look up `flexDirection: \"row\"`, `flex: 1`, `useState`, `Pressable`, `fontWeight` and `fontVariant` in the tables. The blue colour is the default button colour, so you do not need to set it.",
      solution: `struct Counter: View {
    let label: String
    @State private var count = 0

    var body: some View {
        HStack(spacing: 12) {
            Text(label)
                .frame(maxWidth: .infinity, alignment: .leading)
            Button("Add") {
                count += 1
            }
            Text("\\(count)")
                .fontWeight(.semibold)
                .monospacedDigit()
        }
        .padding()
    }
}

#Preview {
    Counter(label: "Cups of water")
}`,
      check: "ios",
      explain: "The prop `label` becomes a `let` property, `useState` becomes `@State`, and `flex: 1` becomes `.frame(maxWidth: .infinity, alignment: .leading)`. You do not set the font size, because `Text` already uses the 17-point body style."
    },
    {
      t: "quiz",
      q: "You want to load data when a screen appears, like `useEffect(() => { load() }, [])`. What do you write in SwiftUI?",
      options: ["`.task { await load() }`", "`.onChange(of: load) { }`", "`@State private var load = true`", "Call `load()` inside `body`"],
      answer: 0,
      why: "`.task` runs when the view appears and cancels the work when the view disappears. Never start work inside `body`, because `body` can run many times."
    }
  ]
});

// ---------- Project: Todo app ----------
// Hidden context for the step snippets. Each step shows one file; these are the other files it needs.
const TODO_MODEL = `import SwiftUI
import SwiftData

@Model
final class TodoItem {
    var title: String
    var dueDate: Date?
    var isDone: Bool
    var hasReminder: Bool
    var createdAt: Date
    var reminderID: String

    init(title: String, dueDate: Date? = nil, hasReminder: Bool = false) {
        self.title = title
        self.dueDate = dueDate
        self.isDone = false
        self.hasReminder = hasReminder
        self.createdAt = .now
        self.reminderID = UUID().uuidString
    }
}`;
const TODO_PREVIEW_DATA = `extension ModelContainer {
    static var preview: ModelContainer {
        let container = try! ModelContainer(
            for: TodoItem.self,
            configurations: ModelConfiguration(isStoredInMemoryOnly: true)
        )
        let milk = TodoItem(title: "Buy milk", dueDate: .now.addingTimeInterval(3600))
        let plants = TodoItem(title: "Water the plants")
        let dentist = TodoItem(title: "Call the dentist")
        dentist.isDone = true
        for item in [milk, plants, dentist] {
            container.mainContext.insert(item)
        }
        return container
    }
}`;
const TODO_CTX = TODO_MODEL + "\n\n" + TODO_PREVIEW_DATA;
const TODO_ROW_STUB = `struct TodoRow: View {
    let item: TodoItem
    var body: some View { Text(item.title) }
}`;
const TODO_ADD_STUB = `struct AddTodoView: View {
    var body: some View { Text("Add") }
}`;
const TODO_REMINDERS = `import UserNotifications

enum Reminders {
    static func requestPermission() async -> Bool {
        let granted = try? await UNUserNotificationCenter.current()
            .requestAuthorization(options: [.alert, .sound, .badge])
        return granted ?? false
    }

    static func schedule(for item: TodoItem) async {}

    static func cancel(for item: TodoItem) {}
}`;

// Preview HTML pieces for the todo app.
const TODO_CHECK = (title, sub, done) => `<div class="ios-row tap" data-check><span class="ios-check${done ? " on" : ""}"><i class="sym" data-s="checkmark"${done ? "" : " hidden"}></i></span><span class="label${done ? " secondary" : ""}"${done ? ' style="text-decoration:line-through"' : ""}>${title}${sub ? `<span class="sub" style="font-size:13px"><i class="sym sm" data-s="${sub[0]}"></i> ${sub[1]}</span>` : ""}</span></div>`;
const TODO_ROWS_OPEN = TODO_CHECK("Water the plants") + TODO_CHECK("Buy milk", ["bell", "Dec 31, 2026 at 9:41 AM"]) + TODO_CHECK("Pay the electricity bill", ["calendar", "Jan 4, 2027 at 12:00 PM"]);
const TODO_ROWS_DONE = TODO_CHECK("Call the dentist", null, true) + TODO_CHECK("Book train tickets", null, true);
const TODO_NAV = `<div class="ios-nav"><div class="bar"><div class="lead"></div><div class="title"></div><div class="trail"><button class="navbtn" data-open="add" aria-label="Add"><i class="sym lg" data-s="plus"></i></button></div></div><div class="large">To-dos</div></div>`;
const TODO_SEG = `<div class="pad-h" style="padding-top:12px"><div class="ios-seg" data-bind="f"><button aria-pressed="true" data-value="all">All</button><button aria-pressed="false" data-value="open">To do</button><button aria-pressed="false" data-value="done">Done</button></div></div>`;
const TODO_FILTERED = `<div class="ios-list">
  <div data-case="f:all">
    <div class="ios-header">To do</div><div class="ios-group">${TODO_ROWS_OPEN}</div>
    <div class="ios-header">Done</div><div class="ios-group">${TODO_ROWS_DONE}</div>
  </div>
  <div data-case="f:open" hidden><div class="ios-header">To do</div><div class="ios-group">${TODO_ROWS_OPEN}</div></div>
  <div data-case="f:done" hidden><div class="ios-header">Done</div><div class="ios-group">${TODO_ROWS_DONE}</div></div>
</div>`;
const TODO_ADD_SHEET = (open) => `<div class="ios-layer sheet${open ? " open" : ""}" data-layer="add"><div class="ios-sheet large"><div class="grabber"></div>
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="navbtn" data-close>Cancel</button></div><div class="title">New To-do</div><div class="trail"><button class="navbtn" data-close><span class="semibold">Add</span></button></div></div></div>
  <div class="ios-list">
    <div class="ios-group" style="margin-top:12px"><div class="ios-row"><input class="ios-field" placeholder="What do you need to do?" aria-label="Title"></div></div>
    <div class="ios-group" style="margin-top:24px">
      <div class="ios-row"><span class="label">Due date</span><button class="ios-toggle" role="switch" aria-checked="false" aria-label="Due date" data-bind="due"></button></div>
      <div data-show="due" hidden>
        <div class="divider" style="margin-left:16px"></div>
        <div class="ios-row"><span class="label">Due</span><span class="ios-date"><span>Dec 31, 2026</span><span>9:41 AM</span></span></div>
        <div class="divider" style="margin-left:16px"></div>
        <div class="ios-row"><span class="label">Remind me</span><button class="ios-toggle" role="switch" aria-checked="false" aria-label="Remind me"></button></div>
      </div>
    </div>
  </div>
</div></div>`;

GUIDE.add({
  id: "project-todo",
  section: "reference",
  order: 2,
  title: "Project: Todo app",
  navTitle: "Project: Todo app",
  rn: ["SectionList", "Modal", "TextInput", "DateTimePicker", "Swipeable", "SegmentedControl", "AsyncStorage", "expo-notifications"],
  swift: ["SwiftData", "@Model", "@Query", "Section", "sheet", "DatePicker", "onDelete", "searchable", "ContentUnavailableView", "UNUserNotificationCenter"],
  summary: "Build a complete todo app step by step: a SwiftData model, To do and Done sections, an Add sheet with a date picker, ticking, swipe to delete, a filter, search, an empty state and an optional reminder.",
  minutes: 45,
  blocks: [
    { t: "h", text: "What you will build" },
    { t: "p", text: "In this project you build a full todo app, one step at a time. Each step shows how you would do it in Expo, then the Swift code that does the same job, then the result on an iPhone.\n\nIn Expo you would install several packages for this app: a store with AsyncStorage, a date-time picker, a swipeable row, a segmented control and expo-notifications. In SwiftUI every one of these is built in. You do not add a single package." },
    {
      t: "list",
      items: [
        "A **SwiftData** model, so to-dos are saved on the device. SwiftData is Apple's database framework.",
        "A list with two sections: **To do** and **Done**.",
        "An **Add** sheet with a text field, a due date and a reminder switch.",
        "Tap a row to tick it. Swipe left to delete it.",
        "A segmented filter (All, To do, Done) and a search field.",
        "An empty state when there is nothing to show.",
        "An optional reminder notification at the due date."
      ]
    },
    { t: "p", text: "Create a new project in Xcode: **File → New → Project → iOS → App**. Name it **Todo**, choose **SwiftUI** for the interface and **None** for storage. You add SwiftData by hand in step 1, so you see every line. If you have not made a project before, read [Xcode, Simulator & your first app](#setup) first." },
    {
      t: "table",
      head: ["File", "What it holds", "Step"],
      rows: [
        ["`TodoItem.swift`", "The SwiftData model", "1"],
        ["`PreviewData.swift`", "Sample to-dos for Xcode Previews", "1"],
        ["`TodoApp.swift`", "The app entry point and the database", "1"],
        ["`TodoListView.swift`", "The main screen: sections, filter, search, empty state", "2 to 8"],
        ["`AddTodoView.swift`", "The Add sheet", "3 and 9"],
        ["`TodoRow.swift`", "One row with a tick circle", "4"],
        ["`Reminders.swift`", "Local notifications", "9"]
      ]
    },
    { t: "rn", title: "One target, no imports between files", text: "In Expo you `import` your own components from other files. In Swift, every file in the app target can see every type in every other file. You only write `import` for Apple frameworks like `SwiftUI`, `SwiftData` and `UserNotifications`." },

    { t: "h", text: "Step 1: The data model" },
    { t: "p", text: "In Expo you would describe a to-do with a TypeScript type and keep the list in a store that saves to AsyncStorage.\n\nIn SwiftUI you write a class and put `@Model` in front of it. `@Model` is a **macro**: code that writes more code for you when you build. It turns the class into something SwiftData can save in a database on the device. Every stored property becomes a column." },
    {
      t: "compare",
      title: "The to-do type and where it is saved",
      rnFile: "store/todos.ts",
      swiftFile: "TodoItem.swift",
      rn: `export type Todo = {
  id: string;
  title: string;
  dueDate?: string; // ISO date string
  isDone: boolean;
  hasReminder: boolean;
  createdAt: string;
};

export const useTodos = create<TodoState>()(
  persist(
    (set) => ({
      todos: [],
      add: (todo: Todo) => set((s) => ({ todos: [todo, ...s.todos] })),
      toggle: (id: string) => set((s) => ({
        todos: s.todos.map((t) => (t.id === id ? { ...t, isDone: !t.isDone } : t)),
      })),
      remove: (id: string) => set((s) => ({ todos: s.todos.filter((t) => t.id !== id) })),
    }),
    { name: "todos", storage: createJSONStorage(() => AsyncStorage) }
  )
);`,
      swift: `import Foundation
import SwiftData

@Model
final class TodoItem {
    var title: String
    var dueDate: Date?
    var isDone: Bool
    var hasReminder: Bool
    var createdAt: Date
    var reminderID: String

    init(title: String, dueDate: Date? = nil, hasReminder: Bool = false) {
        self.title = title
        self.dueDate = dueDate
        self.isDone = false
        self.hasReminder = hasReminder
        self.createdAt = .now
        self.reminderID = UUID().uuidString
    }
}`,
      check: "ios",
      note: "There is no `add`, `toggle` or `remove` here. You insert and delete through SwiftData, and you change a property by setting it. `reminderID` is a text id that step 9 gives to the notification."
    },
    { t: "p", text: "Next, tell the app to create the database. `.modelContainer(for:)` creates the store on the device. It also puts a **model context** into the environment. A model context is the object you use to insert and delete models. It saves changes for you." },
    {
      t: "code",
      file: "TodoApp.swift",
      check: "ios",
      ctx: TODO_MODEL + "\n\nstruct TodoListView: View {\n    var body: some View { Text(\"To-dos\") }\n}",
      code: `import SwiftUI
import SwiftData

@main
struct TodoApp: App {
    var body: some Scene {
        WindowGroup {
            TodoListView()
        }
        .modelContainer(for: TodoItem.self)
    }
}`,
      note: "`@main` marks the app's entry point, like the root `_layout.tsx` in expo-router. Delete the `ContentView.swift` file that Xcode made. You write `TodoListView` in step 2."
    },
    { t: "p", text: "Xcode Previews need data too. This helper makes a database that lives only in memory and fills it with three sample to-dos. The real app never uses it." },
    {
      t: "code",
      file: "PreviewData.swift",
      check: "ios",
      ctx: TODO_MODEL,
      code: `import SwiftData

extension ModelContainer {
    static var preview: ModelContainer {
        let container = try! ModelContainer(
            for: TodoItem.self,
            configurations: ModelConfiguration(isStoredInMemoryOnly: true)
        )
        let milk = TodoItem(title: "Buy milk", dueDate: .now.addingTimeInterval(3600))
        let plants = TodoItem(title: "Water the plants")
        let dentist = TodoItem(title: "Call the dentist")
        dentist.isDone = true
        for item in [milk, plants, dentist] {
            container.mainContext.insert(item)
        }
        return container
    }
}`
    },
    { t: "rn", title: "No save calls", text: "With zustand and AsyncStorage you write the whole list back as JSON after each change. SwiftData saves on its own. When you change `item.isDone`, insert an item or delete one, the model context writes it to the database a moment later. Read more on [AsyncStorage, SecureStore & SwiftData](#storage)." },
    { t: "warn", title: "A model must be a class", text: "`@Model` only works on a class, not a struct. Mark it `final` because nothing inherits from it. Models are shared objects: when two screens show the same to-do, they show the same object." },

    { t: "h", text: "Step 2: A list with To do and Done sections" },
    { t: "p", text: "In Expo you would read the store, split the list with `useMemo`, and give the parts to a `SectionList`.\n\nIn SwiftUI, `@Query` reads models from the database and keeps the array up to date. When a to-do changes, the view redraws. You split the array with two **computed properties**. A computed property is a `var` that works out its value each time you read it, like a getter." },
    {
      t: "compare",
      title: "Two sections from one list",
      rnFile: "app/index.tsx",
      swiftFile: "TodoListView.swift",
      ctx: TODO_CTX,
      rn: `export default function TodoList() {
  const todos = useTodos((s) => s.todos);

  const sections = useMemo(
    () =>
      [
        { title: "To do", data: todos.filter((t) => !t.isDone) },
        { title: "Done", data: todos.filter((t) => t.isDone) },
      ].filter((s) => s.data.length > 0),
    [todos]
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      renderSectionHeader={({ section }) => (
        <Text style={styles.header}>{section.title}</Text>
      )}
      renderItem={({ item }) => <Text style={styles.row}>{item.title}</Text>}
    />
  );
}`,
      swift: `import SwiftUI
import SwiftData

struct TodoListView: View {
    @Query(sort: \\TodoItem.createdAt, order: .reverse) private var items: [TodoItem]

    private var open: [TodoItem] { items.filter { !$0.isDone } }
    private var done: [TodoItem] { items.filter { $0.isDone } }

    var body: some View {
        NavigationStack {
            List {
                if !open.isEmpty {
                    Section("To do") {
                        ForEach(open) { item in
                            Text(item.title)
                        }
                    }
                }
                if !done.isEmpty {
                    Section("Done") {
                        ForEach(done) { item in
                            Text(item.title)
                        }
                    }
                }
            }
            .navigationTitle("To-dos")
        }
    }
}

#Preview {
    TodoListView()
        .modelContainer(.preview)
}`,
      check: "ios",
      note: "`\\TodoItem.createdAt` is a key path: it names a property without reading it. `order: .reverse` puts the newest to-do first."
    },
    {
      t: "preview",
      height: 520,
      html: `<div class="ios-nav"><div class="large">To-dos</div></div>
<div class="ios-list">
  <div class="ios-header">To do</div>
  <div class="ios-group"><div class="ios-row"><span class="label">Water the plants</span></div><div class="ios-row"><span class="label">Buy milk</span></div></div>
  <div class="ios-header">Done</div>
  <div class="ios-group"><div class="ios-row"><span class="label">Call the dentist</span></div></div>
</div>`,
      caption: "The preview data from step 1. A `List` with sections gets the inset grouped iOS style by default."
    },
    { t: "rn", title: "No keyExtractor", text: "`ForEach` needs to know which row is which, like `keyExtractor`. Every `@Model` class already has an `id`, so `ForEach(open)` works with no extra code. See [SectionList & grids](#sectionlist) for more about sections." },

    { t: "h", text: "Step 3: The Add sheet" },
    { t: "p", text: "In Expo you would make an `add` route with `presentation: \"modal\"`, then build the form with `TextInput`, a `Switch` and a date-time picker package.\n\nIn SwiftUI the sheet is a normal view. You show it with `.sheet(isPresented:)`. Inside, a `Form` gives you the grouped iOS look, `TextField` reads text and `DatePicker` picks a date and a time. The sheet reads the model context from the environment and inserts the new item." },
    {
      t: "compare",
      title: "A form in a modal",
      rnFile: "app/add.tsx",
      swiftFile: "AddTodoView.swift",
      ctx: TODO_CTX,
      rn: `export default function AddTodo() {
  const add = useTodos((s) => s.add);
  const [title, setTitle] = useState("");
  const [hasDueDate, setHasDueDate] = useState(false);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 3600_000));

  const save = () => {
    add({
      id: String(Date.now()),
      title: title.trim(),
      dueDate: hasDueDate ? dueDate.toISOString() : undefined,
      isDone: false,
      hasReminder: false,
      createdAt: new Date().toISOString(),
    });
    router.back();
  };

  return (
    <View style={styles.form}>
      <Stack.Screen options={{
        title: "New To-do",
        headerRight: () => <Button title="Add" disabled={!title.trim()} onPress={save} />,
      }} />
      <TextInput placeholder="What do you need to do?" value={title} onChangeText={setTitle} />
      <Switch value={hasDueDate} onValueChange={setHasDueDate} />
      {hasDueDate && (
        <DateTimePicker value={dueDate} mode="datetime" minimumDate={new Date()}
          onChange={(_, date) => date && setDueDate(date)} />
      )}
    </View>
  );
}`,
      swift: `import SwiftUI
import SwiftData

struct AddTodoView: View {
    @Environment(\\.modelContext) private var context
    @Environment(\\.dismiss) private var dismiss
    @State private var title = ""
    @State private var hasDueDate = false
    @State private var dueDate = Date.now.addingTimeInterval(3600)

    private var trimmedTitle: String {
        title.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    var body: some View {
        NavigationStack {
            Form {
                TextField("What do you need to do?", text: $title)
                Section {
                    Toggle("Due date", isOn: $hasDueDate.animation())
                    if hasDueDate {
                        DatePicker("Due", selection: $dueDate, in: Date.now...)
                    }
                }
            }
            .navigationTitle("New To-do")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Add") { save() }
                        .disabled(trimmedTitle.isEmpty)
                }
            }
        }
    }

    private func save() {
        let item = TodoItem(title: trimmedTitle, dueDate: hasDueDate ? dueDate : nil)
        context.insert(item)
        dismiss()
    }
}

#Preview {
    AddTodoView()
        .modelContainer(.preview)
}`,
      check: "ios",
      note: "`in: Date.now...` stops the user from picking a time in the past, like `minimumDate`. `$hasDueDate.animation()` is a binding that animates every change, so the date row slides in."
    },
    { t: "p", text: "Now open the sheet from the list. Add a `@State` Bool, a **+** button in the toolbar, and the `.sheet` modifier. The `// ...` comments mark code from step 2 that stays the same." },
    {
      t: "code",
      file: "TodoListView.swift",
      check: "ios",
      ctx: TODO_CTX + "\n\n" + TODO_ADD_STUB,
      code: `struct TodoListView: View {
    @State private var showingAdd = false
    // ...the @Query and the open and done lists from step 2

    var body: some View {
        NavigationStack {
            List {
                // ...the two sections from step 2
            }
            .navigationTitle("To-dos")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Add", systemImage: "plus") {
                        showingAdd = true
                    }
                }
            }
            .sheet(isPresented: $showingAdd) {
                AddTodoView()
            }
        }
    }
}`
    },
    {
      t: "preview",
      height: 640,
      html: `${TODO_NAV}
<div class="ios-list">
  <div class="ios-header">To do</div>
  <div class="ios-group"><div class="ios-row"><span class="label">Water the plants</span></div><div class="ios-row"><span class="label">Buy milk</span></div></div>
</div>
${TODO_ADD_SHEET(true)}`,
      caption: "Turn on **Due date** to show the date picker row. Tap **Cancel** or the dimmed background to close the sheet, and **+** to open it again. In the app, **Add** stays grey until you type a title."
    },
    { t: "tip", title: "Placements, not left and right", text: "`.cancellationAction` and `.confirmationAction` tell iOS what the buttons do. iOS puts them in the right place and gives the confirm button a stronger style. More about sheets on [Modals, sheets & alerts](#modals), and about the inputs on [Pickers & dates](#pickers)." },

    { t: "h", text: "Step 4: Tick items done" },
    { t: "p", text: "In Expo, ticking calls a `toggle(id)` action that copies the list with one item changed.\n\nIn SwiftUI you change the model directly: `item.isDone.toggle()`. A SwiftData model is **observable**: every view that reads `isDone` redraws, and the model context saves the change. Wrap the change in `withAnimation` and the row slides from To do to Done." },
    {
      t: "compare",
      title: "A row you can tick",
      rnFile: "components/TodoRow.tsx",
      swiftFile: "TodoRow.swift",
      ctx: TODO_CTX,
      rn: `export function TodoRow({ todo }: { todo: Todo }) {
  const toggle = useTodos((s) => s.toggle);

  return (
    <Pressable style={styles.row} onPress={() => toggle(todo.id)}>
      <Ionicons
        name={todo.isDone ? "checkmark-circle" : "ellipse-outline"}
        size={24}
        color={todo.isDone ? "#007AFF" : "#8E8E93"}
      />
      <View>
        <Text style={[styles.title, todo.isDone && styles.done]}>{todo.title}</Text>
        {todo.dueDate && (
          <Text style={styles.date}>{formatDate(todo.dueDate)}</Text>
        )}
      </View>
    </Pressable>
  );
}`,
      swift: `import SwiftUI

struct TodoRow: View {
    let item: TodoItem

    var body: some View {
        Button {
            withAnimation {
                item.isDone.toggle()
            }
        } label: {
            HStack(spacing: 12) {
                Image(systemName: item.isDone ? "checkmark.circle.fill" : "circle")
                    .font(.title2)
                    .foregroundStyle(item.isDone ? Color.blue : Color.secondary)
                VStack(alignment: .leading, spacing: 2) {
                    Text(item.title)
                        .strikethrough(item.isDone)
                        .foregroundStyle(item.isDone ? .secondary : .primary)
                    if let due = item.dueDate {
                        Label(due.formatted(date: .abbreviated, time: .shortened),
                              systemImage: item.hasReminder ? "bell" : "calendar")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }
            }
        }
        .buttonStyle(.plain)
    }
}

#Preview {
    List {
        TodoRow(item: TodoItem(title: "Buy milk", dueDate: .now))
    }
    .modelContainer(.preview)
}`,
      check: "ios",
      note: "`item` is a `let`, but you can still change `item.isDone`. `TodoItem` is a class, so `let` only fixes which object the row shows, not the object's properties."
    },
    { t: "p", text: "In `TodoListView`, replace `Text(item.title)` with `TodoRow(item: item)` in both sections." },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-group">${TODO_ROWS_OPEN}${TODO_ROWS_DONE}</div>`,
      caption: "Tap a row to tick it. In the app the row also moves to the **Done** section, with an animation."
    },
    { t: "rn", title: "No copy of the list", text: "In React you never change state in place, so `toggle` builds a new array. In SwiftUI you change the object itself. SwiftUI tracks which properties each view reads and redraws only those views. Learn the idea on [Context & stores → @Observable](#shared-state)." },

    { t: "h", text: "Step 5: Swipe to delete" },
    { t: "p", text: "In Expo you wrap each row in a swipeable component from react-native-gesture-handler and draw your own red button.\n\nIn SwiftUI you add `.onDelete` to a `ForEach` inside a `List`. You get the standard iOS swipe, the red **Delete** button and the full-swipe gesture. The closure gets **offsets**: the positions of the rows to delete, in the array that this `ForEach` shows." },
    {
      t: "compare",
      title: "Swipe left to delete",
      rnFile: "components/SwipeToDelete.tsx",
      swiftFile: "TodoListView.swift",
      ctx: TODO_CTX + "\n\n" + TODO_ROW_STUB,
      rn: `import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";

export function SwipeToDelete({ todo }: { todo: Todo }) {
  const remove = useTodos((s) => s.remove);

  return (
    <Swipeable
      renderRightActions={() => (
        <Pressable style={styles.delete} onPress={() => remove(todo.id)}>
          <Text style={styles.deleteText}>Delete</Text>
        </Pressable>
      )}
    >
      <TodoRow todo={todo} />
    </Swipeable>
  );
}`,
      swift: `struct TodoListView: View {
    @Environment(\\.modelContext) private var context
    @Query(sort: \\TodoItem.createdAt, order: .reverse) private var items: [TodoItem]

    private var open: [TodoItem] { items.filter { !$0.isDone } }
    private var done: [TodoItem] { items.filter { $0.isDone } }

    var body: some View {
        NavigationStack {
            List {
                if !open.isEmpty {
                    Section("To do") {
                        ForEach(open) { item in
                            TodoRow(item: item)
                        }
                        .onDelete { offsets in
                            delete(offsets, from: open)
                        }
                    }
                }
                if !done.isEmpty {
                    Section("Done") {
                        ForEach(done) { item in
                            TodoRow(item: item)
                        }
                        .onDelete { offsets in
                            delete(offsets, from: done)
                        }
                    }
                }
            }
            .navigationTitle("To-dos")
            // ...the toolbar and the sheet from step 3
        }
    }

    private func delete(_ offsets: IndexSet, from list: [TodoItem]) {
        for index in offsets {
            context.delete(list[index])
        }
    }
}`,
      check: "ios",
      note: "`context.delete` removes the item from the database. `@Query` sees the change and the row disappears."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-group">
  ${TODO_CHECK("Water the plants")}
  <div class="swipe-row">${TODO_CHECK("Buy milk")}<div class="swipe-actions"><span class="bg-red" style="width:148px">Delete</span></div></div>
  ${TODO_CHECK("Pay the electricity bill")}
</div>`,
      caption: "A row after a swipe to the left. Tap **Delete**, or keep swiping to delete it in one move."
    },
    { t: "warn", title: "Delete from the right array", text: "The offsets point into `open` or `done`, not into `items`. If you write `items[index]` in the Done section, you delete the wrong to-do. That is why `delete(_:from:)` takes the list as a second argument." },
    { t: "tip", title: "Custom swipe buttons", text: "For other actions, use `.swipeActions` on the row: `.swipeActions(edge: .leading) { Button(\"Flag\", systemImage: \"flag\") { ... }.tint(.orange) }`. You try this in the first exercise below." },

    { t: "h", text: "Step 6: A filter with a segmented Picker" },
    { t: "p", text: "In Expo you would install a segmented control package and keep the selected value in state.\n\nIn SwiftUI a segmented control is a `Picker` with `.pickerStyle(.segmented)`. The options come from an **enum**. `CaseIterable` gives you `allCases`, a list of every case, so `ForEach` can make one segment per case. `.tag(option)` tells the picker which value each segment stands for." },
    {
      t: "compare",
      title: "All, To do, Done",
      rnFile: "app/index.tsx",
      swiftFile: "TodoListView.swift",
      ctx: TODO_CTX + "\n\n" + TODO_ROW_STUB,
      rn: `import SegmentedControl from "@react-native-segmented-control/segmented-control";

const FILTERS = ["All", "To do", "Done"] as const;
type Filter = (typeof FILTERS)[number];

export default function TodoList() {
  const [filter, setFilter] = useState<Filter>("All");
  // ...todos and sections as before

  return (
    <>
      <SegmentedControl
        values={[...FILTERS]}
        selectedIndex={FILTERS.indexOf(filter)}
        onChange={(e) => setFilter(FILTERS[e.nativeEvent.selectedSegmentIndex])}
      />
      {/* build only the sections the filter allows */}
      {filter !== "Done" && <OpenSection />}
      {filter !== "To do" && <DoneSection />}
    </>
  );
}`,
      swift: `enum TodoFilter: String, CaseIterable, Identifiable {
    case all = "All"
    case open = "To do"
    case done = "Done"

    var id: Self { self }
}

struct TodoListView: View {
    @Query(sort: \\TodoItem.createdAt, order: .reverse) private var items: [TodoItem]
    @State private var filter = TodoFilter.all

    private var open: [TodoItem] { items.filter { !$0.isDone } }
    private var done: [TodoItem] { items.filter { $0.isDone } }

    var body: some View {
        NavigationStack {
            List {
                Picker("Show", selection: $filter) {
                    ForEach(TodoFilter.allCases) { option in
                        Text(option.rawValue).tag(option)
                    }
                }
                .pickerStyle(.segmented)
                .listRowBackground(Color.clear)
                .listRowInsets(EdgeInsets())

                if filter != .done && !open.isEmpty {
                    // ...the "To do" section from step 5
                }
                if filter != .open && !done.isEmpty {
                    // ...the "Done" section from step 5
                }
            }
            .navigationTitle("To-dos")
        }
    }
}`,
      check: "ios",
      note: "`.listRowBackground(Color.clear)` and `.listRowInsets(EdgeInsets())` remove the white row behind the picker, so it sits on the grey background."
    },
    {
      t: "preview",
      height: 640,
      html: `${TODO_NAV}${TODO_SEG}${TODO_FILTERED}`,
      caption: "Tap **To do** or **Done** to change the filter. Only the matching section stays."
    },
    { t: "rn", title: "The enum is the list of values", text: "In TypeScript you keep the options in an array and look up indexes. A Swift enum is the type and the list at the same time. The picker works with the enum value itself, never with an index. See [Pickers & dates](#pickers) and [Enums & pattern matching](#swift-enums)." },

    { t: "h", text: "Step 7: Search with .searchable" },
    { t: "p", text: "In expo-router you would add `headerSearchBarOptions` to the screen and filter the list with `useMemo`.\n\nIn SwiftUI you add `.searchable(text:)` to the list. It puts the iOS search field in the navigation bar and writes what the user types into your state. Then you filter the items first, and build `open` and `done` from the result." },
    {
      t: "compare",
      title: "Filter by the search text",
      rnFile: "app/index.tsx",
      swiftFile: "TodoListView.swift",
      ctx: TODO_CTX,
      rn: `const [query, setQuery] = useState("");

const matches = useMemo(() => {
  const q = query.trim().toLowerCase();
  return q ? todos.filter((t) => t.title.toLowerCase().includes(q)) : todos;
}, [todos, query]);

// open and done are now built from matches

<Stack.Screen
  options={{
    headerSearchBarOptions: {
      placeholder: "Search to-dos",
      onChangeText: (e) => setQuery(e.nativeEvent.text),
    },
  }}
/>`,
      swift: `struct TodoListView: View {
    @Query(sort: \\TodoItem.createdAt, order: .reverse) private var items: [TodoItem]
    @State private var searchText = ""

    private var matches: [TodoItem] {
        guard !searchText.isEmpty else { return items }
        return items.filter { $0.title.localizedStandardContains(searchText) }
    }
    private var open: [TodoItem] { matches.filter { !$0.isDone } }
    private var done: [TodoItem] { matches.filter { $0.isDone } }

    var body: some View {
        NavigationStack {
            List {
                // ...the picker and the two sections, unchanged
            }
            .navigationTitle("To-dos")
            .searchable(text: $searchText, prompt: "Search to-dos")
        }
    }
}`,
      check: "ios",
      note: "`localizedStandardContains` ignores upper and lower case and accents, the way search works across iOS. You do not call `lowercased()` yourself."
    },
    { t: "tip", title: "Search in the database for big lists", text: "Filtering in Swift is fine for hundreds of items. For thousands, filter in the database with a `#Predicate` in `@Query`. A predicate is a filter that SwiftData runs for you. See [AsyncStorage, SecureStore & SwiftData](#storage)." },

    { t: "h", text: "Step 8: An empty state" },
    { t: "p", text: "In Expo you pass a `ListEmptyComponent` to the list and design it yourself.\n\nIn SwiftUI, `ContentUnavailableView` draws the standard iOS empty state: a large grey icon, a title and a line of text. Put it in an `.overlay` on the list, so it sits on top when there is nothing to show. For search there is a ready-made version: `ContentUnavailableView.search(text:)`." },
    {
      t: "compare",
      title: "Nothing yet, and no results",
      rnFile: "app/index.tsx",
      swiftFile: "TodoListView.swift",
      ctx: TODO_CTX,
      rn: `<SectionList
  sections={sections}
  ListEmptyComponent={
    query ? (
      <EmptyState icon="search" title={\`No results for "\${query}"\`} />
    ) : (
      <EmptyState
        icon="checkmark-circle-outline"
        title="No to-dos yet"
        message="Tap + to add your first one."
      />
    )
  }
  // ...renderItem and the rest
/>`,
      swift: `struct TodoListView: View {
    @Query(sort: \\TodoItem.createdAt, order: .reverse) private var items: [TodoItem]
    @State private var searchText = ""

    private var matches: [TodoItem] {
        guard !searchText.isEmpty else { return items }
        return items.filter { $0.title.localizedStandardContains(searchText) }
    }

    var body: some View {
        NavigationStack {
            List {
                // ...the picker and the two sections
            }
            .navigationTitle("To-dos")
            .searchable(text: $searchText, prompt: "Search to-dos")
            .overlay {
                if items.isEmpty {
                    ContentUnavailableView(
                        "No to-dos yet",
                        systemImage: "checkmark.circle",
                        description: Text("Tap + to add your first one.")
                    )
                } else if !searchText.isEmpty && matches.isEmpty {
                    ContentUnavailableView.search(text: searchText)
                }
            }
        }
    }
}`,
      check: "ios",
      note: "To see it in Xcode Previews, use `.modelContainer(for: TodoItem.self, inMemory: true)`. That gives you an empty database."
    },
    {
      t: "preview",
      height: 600,
      html: `<div class="ios-nav"><div class="bar"><div class="lead"></div><div class="title"></div><div class="trail"><button class="navbtn" aria-label="Add"><i class="sym lg" data-s="plus"></i></button></div></div><div class="large">To-dos</div></div>
<div class="ios-search"><i class="sym" data-s="magnifyingglass"></i><input placeholder="Search to-dos" aria-label="Search to-dos"></div>
<div class="pad-h" style="padding-top:12px"><div class="ios-seg"><button aria-pressed="true">All</button><button aria-pressed="false">To do</button><button aria-pressed="false">Done</button></div></div>
<div class="ios-empty" style="padding-top:90px"><i class="sym" data-s="checkmark.circle"></i><b>No to-dos yet</b><span>Tap + to add your first one.</span></div>`,
      caption: "The empty state on a new install. When a search finds nothing, `ContentUnavailableView.search` shows a magnifying glass and the search text instead."
    },
    { t: "p", text: "More patterns for empty, loading and error screens are on [Loading, empty & error states](#loading)." },

    { t: "h", text: "Step 9: A reminder notification (optional)" },
    { t: "p", text: "In Expo you would use expo-notifications: ask for permission, then schedule a notification with a date trigger.\n\nIn Swift you use Apple's **UserNotifications** framework directly. It is the framework that expo-notifications calls for you. You ask for permission once, then add a request with a **calendar trigger**: a trigger that fires at a date and time. The request's identifier is the item's `reminderID`, so you can cancel it later. Local notifications need no Info.plist key and no capability." },
    {
      t: "compare",
      title: "Schedule and cancel a reminder",
      rnFile: "lib/reminders.ts",
      swiftFile: "Reminders.swift",
      ctx: TODO_MODEL,
      rn: `import * as Notifications from "expo-notifications";

export async function scheduleReminder(todo: Todo) {
  if (!todo.hasReminder || !todo.dueDate) return;
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return;

  await Notifications.scheduleNotificationAsync({
    identifier: todo.id,
    content: { title: "To-do", body: todo.title, sound: true },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(todo.dueDate),
    },
  });
}

export async function cancelReminder(todo: Todo) {
  await Notifications.cancelScheduledNotificationAsync(todo.id);
}`,
      swift: `import Foundation
import UserNotifications

enum Reminders {
    static func requestPermission() async -> Bool {
        let center = UNUserNotificationCenter.current()
        let granted = try? await center.requestAuthorization(options: [.alert, .sound, .badge])
        return granted ?? false
    }

    static func schedule(for item: TodoItem) async {
        guard item.hasReminder, let date = item.dueDate, date > .now else { return }

        let content = UNMutableNotificationContent()
        content.title = "To-do"
        content.body = item.title
        content.sound = .default

        let parts = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: date)
        let trigger = UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)
        let request = UNNotificationRequest(identifier: item.reminderID, content: content, trigger: trigger)
        try? await UNUserNotificationCenter.current().add(request)
    }

    static func cancel(for item: TodoItem) {
        UNUserNotificationCenter.current()
            .removePendingNotificationRequests(withIdentifiers: [item.reminderID])
    }
}`,
      check: "ios",
      note: "`Reminders` is an enum with no cases. It cannot be created, so it works as a namespace: a name that groups related functions."
    },
    { t: "p", text: "Now add a **Remind me** switch to the Add sheet. When the user saves with the switch on, ask for permission and schedule the reminder. `Task { }` starts async work from a normal function, like calling an async function without `await` in JavaScript." },
    {
      t: "code",
      file: "AddTodoView.swift",
      check: "ios",
      ctx: TODO_CTX + "\n\n" + TODO_REMINDERS,
      code: `struct AddTodoView: View {
    @Environment(\\.modelContext) private var context
    @Environment(\\.dismiss) private var dismiss
    @State private var title = ""
    @State private var hasDueDate = false
    @State private var dueDate = Date.now.addingTimeInterval(3600)
    @State private var remind = false

    var body: some View {
        NavigationStack {
            Form {
                TextField("What do you need to do?", text: $title)
                Section {
                    Toggle("Due date", isOn: $hasDueDate.animation())
                    if hasDueDate {
                        DatePicker("Due", selection: $dueDate, in: Date.now...)
                        Toggle("Remind me", isOn: $remind)
                    }
                }
            }
            // ...the title and the toolbar from step 3
        }
    }

    private func save() {
        let item = TodoItem(
            title: title.trimmingCharacters(in: .whitespacesAndNewlines),
            dueDate: hasDueDate ? dueDate : nil,
            hasReminder: hasDueDate && remind
        )
        context.insert(item)
        if item.hasReminder {
            Task {
                if await Reminders.requestPermission() {
                    await Reminders.schedule(for: item)
                }
            }
        }
        dismiss()
    }
}`
    },
    {
      t: "list",
      items: [
        "In `TodoRow`, after `item.isDone.toggle()`: call `Reminders.cancel(for: item)` when the item is now done. A done to-do should not remind you.",
        "In `TodoListView`, in `delete(_:from:)`: call `Reminders.cancel(for:)` before `context.delete`.",
        "The complete app below has both changes."
      ]
    },
    {
      t: "preview",
      screen: "lock",
      html: `<div class="lock-clock"><div class="date">Thursday 31 December</div><div class="time">9:41</div></div>
<div class="lock-stack"><div class="ios-notif"><div class="ios-appicon sm"><i class="sym" data-s="checkmark"></i></div><div><div class="n-title">To-do</div><div class="n-body">Buy milk</div></div><span class="n-time">now</span></div></div>`,
      caption: "The reminder for **Buy milk** on the lock screen, at the due time."
    },
    { t: "warn", title: "No banner while the app is open", text: "By default iOS does not show a notification while your app is on screen. To show it anyway, set a `UNUserNotificationCenterDelegate` and return `.banner` from `willPresent`. The [Notifications](#notifications) page shows how. The dashboard project uses it too." },

    { t: "h", text: "The complete app" },
    { t: "p", text: "Here is the whole app in one file, with every step joined together. In a real project, keep the separate files from the steps. One file is handy to copy into a new project and run." },
    {
      t: "steps",
      items: [
        "Create a new iOS App project called **Todo** with SwiftUI and no storage.",
        "Delete `ContentView.swift`.",
        "Replace everything in `TodoApp.swift` with the code below.",
        "Choose an iPhone simulator in the toolbar and press ⌘R."
      ]
    },
    {
      t: "code",
      file: "TodoApp.swift",
      check: "ios",
      code: `import SwiftUI
import SwiftData
import UserNotifications

// MARK: - Model

@Model
final class TodoItem {
    var title: String
    var dueDate: Date?
    var isDone: Bool
    var hasReminder: Bool
    var createdAt: Date
    var reminderID: String

    init(title: String, dueDate: Date? = nil, hasReminder: Bool = false) {
        self.title = title
        self.dueDate = dueDate
        self.isDone = false
        self.hasReminder = hasReminder
        self.createdAt = .now
        self.reminderID = UUID().uuidString
    }
}

enum TodoFilter: String, CaseIterable, Identifiable {
    case all = "All"
    case open = "To do"
    case done = "Done"

    var id: Self { self }
}

// MARK: - Reminders

enum Reminders {
    static func requestPermission() async -> Bool {
        let center = UNUserNotificationCenter.current()
        let granted = try? await center.requestAuthorization(options: [.alert, .sound, .badge])
        return granted ?? false
    }

    static func schedule(for item: TodoItem) async {
        guard item.hasReminder, let date = item.dueDate, date > .now else { return }

        let content = UNMutableNotificationContent()
        content.title = "To-do"
        content.body = item.title
        content.sound = .default

        let parts = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: date)
        let trigger = UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)
        let request = UNNotificationRequest(identifier: item.reminderID, content: content, trigger: trigger)
        try? await UNUserNotificationCenter.current().add(request)
    }

    static func cancel(for item: TodoItem) {
        UNUserNotificationCenter.current()
            .removePendingNotificationRequests(withIdentifiers: [item.reminderID])
    }
}

// MARK: - List screen

struct TodoListView: View {
    @Environment(\\.modelContext) private var context
    @Query(sort: \\TodoItem.createdAt, order: .reverse) private var items: [TodoItem]
    @State private var filter = TodoFilter.all
    @State private var searchText = ""
    @State private var showingAdd = false

    private var matches: [TodoItem] {
        guard !searchText.isEmpty else { return items }
        return items.filter { $0.title.localizedStandardContains(searchText) }
    }
    private var open: [TodoItem] { matches.filter { !$0.isDone } }
    private var done: [TodoItem] { matches.filter { $0.isDone } }

    var body: some View {
        NavigationStack {
            List {
                Picker("Show", selection: $filter) {
                    ForEach(TodoFilter.allCases) { option in
                        Text(option.rawValue).tag(option)
                    }
                }
                .pickerStyle(.segmented)
                .listRowBackground(Color.clear)
                .listRowInsets(EdgeInsets())

                if filter != .done && !open.isEmpty {
                    Section("To do") {
                        ForEach(open) { item in
                            TodoRow(item: item)
                        }
                        .onDelete { offsets in delete(offsets, from: open) }
                    }
                }
                if filter != .open && !done.isEmpty {
                    Section("Done") {
                        ForEach(done) { item in
                            TodoRow(item: item)
                        }
                        .onDelete { offsets in delete(offsets, from: done) }
                    }
                }
            }
            .navigationTitle("To-dos")
            .searchable(text: $searchText, prompt: "Search to-dos")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Add", systemImage: "plus") {
                        showingAdd = true
                    }
                }
            }
            .sheet(isPresented: $showingAdd) {
                AddTodoView()
            }
            .overlay {
                if items.isEmpty {
                    ContentUnavailableView(
                        "No to-dos yet",
                        systemImage: "checkmark.circle",
                        description: Text("Tap + to add your first one.")
                    )
                } else if !searchText.isEmpty && matches.isEmpty {
                    ContentUnavailableView.search(text: searchText)
                }
            }
        }
    }

    private func delete(_ offsets: IndexSet, from list: [TodoItem]) {
        for index in offsets {
            let item = list[index]
            Reminders.cancel(for: item)
            context.delete(item)
        }
    }
}

// MARK: - Row

struct TodoRow: View {
    let item: TodoItem

    var body: some View {
        Button {
            withAnimation {
                item.isDone.toggle()
            }
            if item.isDone {
                Reminders.cancel(for: item)
            } else {
                Task { await Reminders.schedule(for: item) }
            }
        } label: {
            HStack(spacing: 12) {
                Image(systemName: item.isDone ? "checkmark.circle.fill" : "circle")
                    .font(.title2)
                    .foregroundStyle(item.isDone ? Color.blue : Color.secondary)
                VStack(alignment: .leading, spacing: 2) {
                    Text(item.title)
                        .strikethrough(item.isDone)
                        .foregroundStyle(item.isDone ? .secondary : .primary)
                    if let due = item.dueDate {
                        Label(due.formatted(date: .abbreviated, time: .shortened),
                              systemImage: item.hasReminder ? "bell" : "calendar")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    }
                }
            }
        }
        .buttonStyle(.plain)
    }
}

// MARK: - Add sheet

struct AddTodoView: View {
    @Environment(\\.modelContext) private var context
    @Environment(\\.dismiss) private var dismiss
    @State private var title = ""
    @State private var hasDueDate = false
    @State private var dueDate = Date.now.addingTimeInterval(3600)
    @State private var remind = false

    private var trimmedTitle: String {
        title.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    var body: some View {
        NavigationStack {
            Form {
                TextField("What do you need to do?", text: $title)
                Section {
                    Toggle("Due date", isOn: $hasDueDate.animation())
                    if hasDueDate {
                        DatePicker("Due", selection: $dueDate, in: Date.now...)
                        Toggle("Remind me", isOn: $remind)
                    }
                }
            }
            .navigationTitle("New To-do")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Add") { save() }
                        .disabled(trimmedTitle.isEmpty)
                }
            }
        }
    }

    private func save() {
        let item = TodoItem(
            title: trimmedTitle,
            dueDate: hasDueDate ? dueDate : nil,
            hasReminder: hasDueDate && remind
        )
        context.insert(item)
        if item.hasReminder {
            Task {
                if await Reminders.requestPermission() {
                    await Reminders.schedule(for: item)
                }
            }
        }
        dismiss()
    }
}

// MARK: - App

@main
struct TodoApp: App {
    var body: some Scene {
        WindowGroup {
            TodoListView()
        }
        .modelContainer(for: TodoItem.self)
    }
}

#Preview {
    TodoListView()
        .modelContainer(for: TodoItem.self, inMemory: true)
}`,
      note: "The preview at the bottom starts with an empty database, so you see the empty state. Tap **+** in the preview canvas to add a to-do."
    },
    {
      t: "preview",
      height: 760,
      html: `${TODO_NAV}
<div class="ios-search"><i class="sym" data-s="magnifyingglass"></i><input placeholder="Search to-dos" aria-label="Search to-dos"></div>
${TODO_SEG}
${TODO_FILTERED}
${TODO_ADD_SHEET(false)}`,
      caption: "The finished app. Tap a circle to tick a row, switch the filter, or tap **+** to open the Add sheet and turn on **Due date**."
    },

    { t: "h", text: "Ideas to extend the app" },
    { t: "p", text: "You now have a real app. These two exercises add common features. Each solution compiles on its own, with a small copy of the model, so you can paste it into a new file to try it." },
    {
      t: "exercise",
      title: "Flag important to-dos",
      prompt: "Add an `isFlagged` property to `TodoItem` with a default value of `false`. Then make a list where a swipe to the **right** shows an orange **Flag** button (or **Unflag** when the item is already flagged). Show an orange `flag.fill` icon at the end of each flagged row.",
      hint: "Use `.swipeActions(edge: .leading) { ... }` on the row. Give the button `.tint(.orange)`. Use `Spacer()` to push the icon to the end of the `HStack`.",
      solution: `import SwiftUI
import SwiftData

@Model
final class TodoItem {
    var title: String
    var isDone = false
    var isFlagged = false

    init(title: String) {
        self.title = title
    }
}

struct FlaggedListView: View {
    @Query(sort: \\TodoItem.title) private var items: [TodoItem]

    var body: some View {
        List(items) { item in
            HStack {
                Text(item.title)
                Spacer()
                if item.isFlagged {
                    Image(systemName: "flag.fill")
                        .foregroundStyle(.orange)
                }
            }
            .swipeActions(edge: .leading) {
                Button(item.isFlagged ? "Unflag" : "Flag", systemImage: "flag") {
                    item.isFlagged.toggle()
                }
                .tint(.orange)
            }
        }
    }
}

#Preview {
    FlaggedListView()
        .modelContainer(for: TodoItem.self, inMemory: true)
}`,
      check: "ios",
      explain: "A new property with a default value is a safe change. SwiftData adds the new column to the existing database the next time the app starts, and old to-dos get `false`. This is called a lightweight migration."
    },
    {
      t: "exercise",
      title: "Clear all done to-dos",
      prompt: "Make a `ClearDoneButton` view for the toolbar. It shows **Clear Done** and is disabled when nothing is done. Tapping it opens a confirmation dialog: *Delete 2 done to-dos?* with a red **Delete** button. Confirming deletes every done item.",
      hint: "Give the button its own `@Query` with `filter: #Predicate<TodoItem> { $0.isDone }`. Use `.confirmationDialog(_:isPresented:titleVisibility:)` and a `Button(\"Delete\", role: .destructive)`.",
      solution: `import SwiftUI
import SwiftData

@Model
final class TodoItem {
    var title: String
    var isDone = false

    init(title: String) {
        self.title = title
    }
}

struct ClearDoneButton: View {
    @Environment(\\.modelContext) private var context
    @Query(filter: #Predicate<TodoItem> { $0.isDone }) private var doneItems: [TodoItem]
    @State private var confirming = false

    var body: some View {
        Button("Clear Done") {
            confirming = true
        }
        .disabled(doneItems.isEmpty)
        .confirmationDialog(
            "Delete \\(doneItems.count) done to-dos?",
            isPresented: $confirming,
            titleVisibility: .visible
        ) {
            Button("Delete", role: .destructive) {
                for item in doneItems {
                    context.delete(item)
                }
            }
        }
    }
}

#Preview {
    NavigationStack {
        Text("To-dos")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    ClearDoneButton()
                }
            }
    }
    .modelContainer(for: TodoItem.self, inMemory: true)
}`,
      check: "ios",
      explain: "A view can have its own `@Query`, so the button knows how many items are done without any help from the list. The dialog adds a **Cancel** button for you. In the real app, also call `Reminders.cancel(for:)` before each delete."
    },
    {
      t: "quiz",
      q: "In step 5, `.onDelete { offsets in ... }` is on the `ForEach` of the **Done** section. What do the offsets point to?",
      options: [
        "Positions in the `done` array that this `ForEach` shows",
        "Positions in the `items` array from `@Query`",
        "The database ids of the deleted to-dos",
        "Row numbers counted from the top of the screen"
      ],
      answer: 0,
      why: "Each `ForEach` has its own data. Its offsets are positions in that data, so you must look them up in `done`. Looking them up in `items` would delete the wrong to-do."
    }
  ]
});

// ---------- Project: Dashboard app ----------
// Hidden context for the step snippets (the other files of the project).
const SHOP_MODELS = `import SwiftUI

enum OrderStatus: String, CaseIterable {
    case new = "New"
    case packed = "Packed"
    case shipped = "Shipped"
    case delivered = "Delivered"

    var color: Color {
        switch self {
        case .new: .blue
        case .packed: .orange
        case .shipped: .green
        case .delivered: .gray
        }
    }
}

struct Order: Identifiable, Hashable {
    let id: Int
    let customer: String
    let items: [String]
    let total: Double
    let date: Date
    var status: OrderStatus
}

struct DailySales: Identifiable {
    let day: String
    let total: Double
    var id: String { day }
}`;
const SHOP_SAMPLES = `extension Order {
    static let samples: [Order] = [
        Order(id: 1048, customer: "Amara Okafor", items: ["Ceramic mug", "Linen tote bag"],
              total: 42.50, date: .now.addingTimeInterval(-1_800), status: .new),
        Order(id: 1047, customer: "Ben Carter", items: ["Scented candle"],
              total: 18.00, date: .now.addingTimeInterval(-5_400), status: .new),
        Order(id: 1046, customer: "Chen Wei", items: ["Notebook set", "Gel pens"],
              total: 27.90, date: .now.addingTimeInterval(-14_400), status: .packed),
        Order(id: 1045, customer: "Diego Ramos", items: ["Plant pot", "Watering can"],
              total: 64.00, date: .now.addingTimeInterval(-86_400), status: .shipped),
        Order(id: 1044, customer: "Elif Kaya", items: ["Wool scarf"],
              total: 35.00, date: .now.addingTimeInterval(-172_800), status: .delivered)
    ]
}

extension DailySales {
    static let samples: [DailySales] = [
        DailySales(day: "Mon", total: 320), DailySales(day: "Tue", total: 410),
        DailySales(day: "Wed", total: 280), DailySales(day: "Thu", total: 520),
        DailySales(day: "Fri", total: 610), DailySales(day: "Sat", total: 740),
        DailySales(day: "Sun", total: 460)
    ]
}`;
const SHOP_API = `enum ShopError: LocalizedError {
    case offline

    var errorDescription: String? {
        "The shop server did not answer. Check your connection and try again."
    }
}

struct ShopAPI {
    var failureRate = 0.2

    func fetchOrders() async throws -> [Order] {
        try await Task.sleep(for: .seconds(1))
        if Double.random(in: 0..<1) < failureRate {
            throw ShopError.offline
        }
        return Order.samples
    }

    func fetchWeeklySales() async throws -> [DailySales] {
        try await Task.sleep(for: .milliseconds(600))
        return DailySales.samples
    }

    func markShipped(_ id: Int) async throws {
        try await Task.sleep(for: .milliseconds(500))
    }
}`;
const SHOP_MENU_PAGE = `enum MenuPage: String, CaseIterable, Identifiable {
    case products = "Products"
    case customers = "Customers"
    case help = "Help"

    var id: Self { self }

    var icon: String {
        switch self {
        case .products: "tag"
        case .customers: "person.2"
        case .help: "info.circle"
        }
    }
}`;
const SHOP_NOTIFIER_STUB = `enum ShipNotifier {
    static func orderShipped(_ order: Order) async {}
}`;
const SHOP_STORE = `@Observable
final class ShopStore {
    enum LoadState {
        case loading
        case loaded
        case failed(String)
    }

    var orders: [Order] = []
    var weeklySales: [DailySales] = []
    var state = LoadState.loading
    var isMenuOpen = false
    var menuPage: MenuPage?

    private let api: ShopAPI

    init(api: ShopAPI = ShopAPI()) {
        self.api = api
    }

    var newOrderCount: Int { orders.filter { $0.status == .new }.count }
    var openOrderCount: Int { orders.filter { $0.status == .new || $0.status == .packed }.count }
    var customerCount: Int { Set(orders.map(\\.customer)).count }
    var weekTotal: Double { weeklySales.reduce(0) { $0 + $1.total } }
    var todayTotal: Double {
        orders.filter { Calendar.current.isDateInToday($0.date) }
            .reduce(0) { $0 + $1.total }
    }

    func load() async {
        if orders.isEmpty { state = .loading }
        do {
            async let newOrders = api.fetchOrders()
            async let newSales = api.fetchWeeklySales()
            (orders, weeklySales) = try await (newOrders, newSales)
            state = .loaded
        } catch {
            state = .failed(error.localizedDescription)
        }
    }

    func markShipped(_ order: Order) async {
        try? await api.markShipped(order.id)
        guard let index = orders.firstIndex(where: { $0.id == order.id }) else { return }
        orders[index].status = .shipped
        await ShipNotifier.orderShipped(orders[index])
    }
}`;
const SHOP_DATA = [SHOP_MODELS, SHOP_SAMPLES, SHOP_API].join("\n\n");
const SHOP_BASE = [SHOP_DATA, SHOP_MENU_PAGE, SHOP_NOTIFIER_STUB, SHOP_STORE].join("\n\n");
const SHOP_LOADSTATE = `struct LoadStateView<Content: View>: View {
    @Environment(ShopStore.self) private var store
    @ViewBuilder var content: Content

    var body: some View {
        switch store.state {
        case .loaded: content
        default: ProgressView()
        }
    }
}`;
const SHOP_ROWS = `struct StatusPill: View {
    let status: OrderStatus
    var body: some View { Text(status.rawValue).foregroundStyle(status.color) }
}

struct OrderRow: View {
    let order: Order
    var body: some View { Text(order.customer) }
}`;
const SHOP_MENU_BUTTON = `struct MenuButton: View {
    @Environment(ShopStore.self) private var store
    var body: some View {
        Button("Menu", systemImage: "line.3.horizontal") { store.isMenuOpen = true }
    }
}`;
const shopStub = (...names) => names.map((n) => `struct ${n}: View {\n    var body: some View { Text("${n}") }\n}`).join("\n\n");

// Preview HTML for the shop app, built from one list of orders so every screen agrees.
const SHOP_ORDERS = [
  { id: 1048, customer: "Amara Okafor", items: ["Ceramic mug", "Linen tote bag"], total: "$42.50", ago: "30 minutes ago", date: "Dec 30, 2026 at 9:11 AM", status: "New" },
  { id: 1047, customer: "Ben Carter", items: ["Scented candle"], total: "$18.00", ago: "1 hour ago", date: "Dec 30, 2026 at 8:11 AM", status: "New" },
  { id: 1046, customer: "Chen Wei", items: ["Notebook set", "Gel pens"], total: "$27.90", ago: "4 hours ago", date: "Dec 30, 2026 at 5:41 AM", status: "Packed" },
  { id: 1045, customer: "Diego Ramos", items: ["Plant pot", "Watering can"], total: "$64.00", ago: "yesterday", date: "Dec 29, 2026 at 9:41 AM", status: "Shipped" },
  { id: 1044, customer: "Elif Kaya", items: ["Wool scarf"], total: "$35.00", ago: "2 days ago", date: "Dec 28, 2026 at 9:41 AM", status: "Delivered" }
];
const SHOP_PILL = (s) => ({
  New: '<span class="ios-pill blue">New</span>',
  Packed: '<span class="ios-pill orange">Packed</span>',
  Shipped: '<span class="ios-pill green">Shipped</span>',
  Delivered: '<span class="ios-pill" style="color:var(--ios-gray)">Delivered</span>'
})[s];
const SHOP_CAN_SHIP = (o) => o.status === "New" || o.status === "Packed";
const SHOP_MENU_BTN = `<button class="navbtn" data-open="menu" aria-label="Menu"><i class="sym lg" data-s="line.3.horizontal"></i></button>`;
const SHOP_NAV = (title, menu) => `<div class="ios-nav"><div class="bar"><div class="lead">${menu ? SHOP_MENU_BTN : ""}</div><div class="title"></div><div class="trail"></div></div><div class="large">${title}</div></div>`;
const SHOP_STATS = `<div class="ios-grid" style="--cols:2">${[
  ["dollarsign", "c-green", "Today", "$88.40"],
  ["shippingbox", "c-orange", "Open orders", "3"],
  ["chart.line.uptrend", "c-blue", "This week", "$3,340"],
  ["person.2", "c-purple", "Customers", "5"]
].map(([icon, colour, key, value]) => `<div class="ios-card flat" style="border-radius:16px"><div class="ios-stat"><span class="k"><i class="sym ${colour}" data-s="${icon}"></i>${key}</span><span class="v">${value}</span></div></div>`).join("")}</div>`;
const SHOP_CHART = `<div class="ios-card flat" style="border-radius:16px"><div class="t-headline">Sales this week</div>
<div class="ios-bars" style="height:150px;margin-top:12px">${[0.40, 0.51, 0.35, 0.65, 0.76, 0.93, 0.58].map((v) => `<i style="--v:${v}"></i>`).join("")}</div>
<div class="ios-axis" style="margin-top:6px">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => `<span>${d}</span>`).join("")}</div></div>`;
const SHOP_RECENT = `<div class="ios-card flat" style="border-radius:16px"><div class="vstack stretch" style="--gap:12px"><div class="t-headline">Recent orders</div>${SHOP_ORDERS.slice(0, 3).map((o) => `<div class="hstack" style="--gap:12px"><div class="vstack leading grow" style="--gap:2px"><span class="medium">${o.customer}</span><span class="t-footnote secondary">#${o.id} · ${o.ago}</span></div><div class="vstack trailing" style="--gap:4px"><span>${o.total}</span>${SHOP_PILL(o.status)}</div></div>`).join("")}</div></div>`;
const SHOP_DASH = (menu, chart) => `${SHOP_NAV("Dashboard", menu)}<div class="pad-h vstack stretch" style="--gap:20px;padding-bottom:16px">${SHOP_STATS}${chart ? SHOP_CHART : ""}${SHOP_RECENT}</div>`;
const SHOP_ROW_INNER = (o) => `<span class="label"><span class="medium">${o.customer}</span><span class="sub" style="font-size:13px">#${o.id} · ${o.ago}</span></span><span class="vstack trailing" style="--gap:4px"><span>${o.total}</span>${SHOP_PILL(o.status)}</span>`;
const SHOP_ORDER_LIST = (menu, push) => `${SHOP_NAV("Orders", menu)}<div class="ios-list"><div class="ios-group">${SHOP_ORDERS.map((o) => push
  ? `<button class="ios-row" data-go="o${o.id}">${SHOP_ROW_INNER(o)}<i class="sym chev" data-s="chevron.right"></i></button>`
  : `<div class="ios-row">${SHOP_ROW_INNER(o)}<i class="sym chev" data-s="chevron.right"></i></div>`).join("")}</div></div>`;
const SHOP_DETAIL = (o) => `<div class="ios-screen" data-screen="o${o.id}">
<div class="ios-nav inline"><div class="bar"><div class="lead"><button class="navbtn" data-go="back"><i class="sym" data-s="chevron.left"></i>Orders</button></div><div class="title">Order #${o.id}</div><div class="trail"></div></div></div>
<div class="ios-list">
  <div class="ios-group" style="margin-top:8px">
    <div class="ios-row"><span class="label">Customer</span><span class="value">${o.customer}</span></div>
    <div class="ios-row"><span class="label">Date</span><span class="value">${o.date}</span></div>
    <div class="ios-row"><span class="label">Status</span>${SHOP_PILL(o.status)}</div>
  </div>
  <div class="ios-header">Items</div>
  <div class="ios-group">${o.items.map((i) => `<div class="ios-row"><span class="label">${i}</span></div>`).join("")}<div class="ios-row"><span class="label">Total</span><span class="semibold">${o.total}</span></div></div>
  ${SHOP_CAN_SHIP(o) ? `<div class="ios-group" style="margin-top:24px"><button class="ios-row action" data-open="ship${o.id}">Mark as Shipped</button></div>` : ""}
</div></div>`;
const SHOP_ORDER_SCREENS = (menu) => `<div class="ios-screen" data-screen="orders">${SHOP_ORDER_LIST(menu, true)}</div>${SHOP_ORDERS.map(SHOP_DETAIL).join("")}`;
const SHOP_NOTIFS = (linked) => SHOP_ORDERS.filter(SHOP_CAN_SHIP).map((o) => `<div class="ios-layer notif" data-layer="ship${o.id}" data-autoclose="3500"${linked ? ' data-show="notify"' : ""}><div class="ios-notif" data-close><div class="ios-appicon sm" style="--img:var(--ios-indigo)"><i class="sym" data-s="shippingbox.fill"></i></div><div><div class="n-title">Order #${o.id} shipped</div><div class="n-body">${o.customer}'s parcel is on its way.</div></div><span class="n-time">now</span></div></div>`).join("");
const SHOP_SETTINGS = (menu) => `${SHOP_NAV("Settings", menu)}
<div class="ios-list">
  <div class="ios-header">Notifications</div>
  <div class="ios-group">
    <div class="ios-row"><span class="label">When an order ships</span><button class="ios-toggle" role="switch" aria-checked="true" aria-label="When an order ships" data-bind="notify"></button></div>
    <div class="ios-row"><span class="label">Daily summary</span><button class="ios-toggle" role="switch" aria-checked="false" aria-label="Daily summary"></button></div>
  </div>
  <div class="ios-header">Stock</div>
  <div class="ios-group">
    <div class="ios-row" style="flex-direction:column;align-items:stretch;gap:6px"><div class="hstack"><span class="grow">Low stock warning</span><span class="secondary"><span data-out="low">5</span> items</span></div><input type="range" class="ios-slider" min="1" max="20" step="1" value="5" data-bind="low" aria-label="Low stock warning"></div>
  </div>
  <div class="ios-footer">Warn me when a product has fewer items than this.</div>
  <div class="ios-header">About</div>
  <div class="ios-group"><div class="ios-row"><span class="label">Version</span><span class="value">1.0</span></div></div>
</div>`;
const SHOP_TABBAR = (live) => `<div class="ios-tabbar"><button${live ? ' data-tab="dash"' : ""} aria-selected="true"><i class="sym" data-s="chart.bar.fill"></i>Dashboard</button><button${live ? ' data-tab="orders"' : ""} aria-selected="false"><i class="sym" data-s="shippingbox.fill"></i>Orders<span class="ios-badge">2</span></button><button${live ? ' data-tab="settings"' : ""} aria-selected="false"><i class="sym" data-s="gear.fill"></i>Settings</button></div>`;
const SHOP_PAGES = [["products", "tag", "Products"], ["customers", "person.2", "Customers"], ["help", "info.circle", "Help"]];
const SHOP_DRAWER = `<div class="ios-layer drawer" data-layer="menu"><div class="ios-drawer">
<div class="hstack" style="--gap:12px;justify-content:flex-start;padding:0 24px 16px"><span class="ios-avatar" style="--img:var(--ios-indigo);width:48px;height:48px">CS</span><div class="vstack leading" style="--gap:0"><span class="t-headline">Corner Shop</span><span class="t-subheadline secondary">Sam Taylor</span></div></div>
${SHOP_PAGES.map(([id, icon, name]) => `<button class="d-item" data-open="page-${id}" data-close><i class="sym" data-s="${icon}"></i>${name}</button>`).join("")}
</div></div>
${SHOP_PAGES.map(([id, icon, name]) => `<div class="ios-layer sheet" data-layer="page-${id}"><div class="ios-sheet large"><div class="grabber"></div><div class="ios-nav"><div class="bar"><div class="lead"></div><div class="title">${name}</div><div class="trail"><button class="navbtn" data-close><span class="semibold">Done</span></button></div></div></div><div class="ios-empty" style="padding-top:120px"><i class="sym" data-s="${icon}"></i><b>${name}</b><span>Nothing here yet.</span></div></div></div>`).join("")}`;
const SHOP_SPLASH = `<div class="ios-layer splash open" data-layer="splash" data-autoclose="1600"><div class="ios-splash" style="--splash:var(--ios-indigo)"><div class="vstack c-white" style="--gap:12px"><i class="sym" data-s="shippingbox.fill" style="width:64px;height:64px"></i><span class="t-title bold">Corner Shop</span></div></div></div>`;

GUIDE.add({
  id: "project-dashboard",
  section: "reference",
  order: 3,
  title: "Project: Dashboard app",
  navTitle: "Project: Dashboard app",
  rn: ["Tabs", "Drawer", "FlatList", "Link", "zustand", "victory-native", "Slider", "expo-notifications", "expo-splash-screen"],
  swift: ["TabView", "Tab", "@Observable", "Swift Charts", "NavigationLink", "navigationDestination", "Form", "@AppStorage", "UNUserNotificationCenter"],
  summary: "Build a small shop-owner app step by step: tabs, stat cards, a Swift Charts bar chart, an orders list with a detail screen, a side drawer, a settings form, a mock API with loading and error states, a notification and a splash screen.",
  minutes: 60,
  blocks: [
    { t: "h", text: "What you will build" },
    { t: "p", text: "In this project you build an app for the owner of a small online shop called **Corner Shop**. The owner checks today's sales, looks at new orders and marks them as shipped.\n\nThe app uses a **mock API**: a fake server written in Swift that waits a moment and returns sample data. It sometimes fails on purpose, so you can see the error state. Later you can swap it for real `URLSession` calls from [fetch → URLSession](#networking)." },
    {
      t: "list",
      items: [
        "A tab bar with **Dashboard**, **Orders** and **Settings**, and a badge with the number of new orders.",
        "A dashboard with four stat cards, a bar chart of the week and the three most recent orders.",
        "An orders list. Tap an order to push a detail screen, then mark it as shipped.",
        "A side drawer menu that opens from the top-left button.",
        "A settings form with toggles and a slider that are saved on the device.",
        "Loading and error states, with a **Try Again** button and pull to refresh.",
        "A local notification when an order ships, and a splash screen at launch."
      ]
    },
    {
      t: "table",
      head: ["File", "What it holds", "Step"],
      rows: [
        ["`Models.swift`, `SampleData.swift`", "`Order`, `OrderStatus`, `DailySales` and sample data", "1"],
        ["`ShopAPI.swift`", "The mock API", "1"],
        ["`ShopStore.swift`", "The app's shared state", "2, 6, 7, 9"],
        ["`LoadStateView.swift`", "Loading and error screens", "2"],
        ["`RootView.swift`, `ShopApp.swift`", "The tab bar, the drawer and the app entry point", "3, 7, 9, 10"],
        ["`StatCard.swift`, `RecentOrders.swift`, `DashboardView.swift`", "The dashboard", "4"],
        ["`SalesChart.swift`", "The bar chart", "5"],
        ["`OrdersView.swift`, `OrderDetailView.swift`", "The orders list and the detail screen", "6"],
        ["`SideMenu.swift`", "The drawer and its pages", "7"],
        ["`SettingsView.swift`", "The settings form", "8"],
        ["`ShipNotifier.swift`", "The shipped notification", "9"],
        ["`SplashView.swift`", "The splash screen", "10"]
      ]
    },
    { t: "p", text: "Create a new iOS App project in Xcode called **Shop**, with SwiftUI and no storage. This app keeps its data in memory and saves only the settings. The finished app is at the end of the page, as one file and as an interactive preview." },
    { t: "rn", title: "No packages again", text: "In Expo this app needs expo-router tabs and drawer, a chart library, a slider, AsyncStorage, expo-notifications and expo-splash-screen. In SwiftUI the tabs, charts (Swift Charts), slider, settings storage and notifications are all part of iOS." },

    { t: "h", text: "Step 1: Models and a mock API" },
    { t: "p", text: "Start with the data. A TypeScript union of strings becomes an **enum** with a raw value. A raw value is the plain value behind each case, here a `String`, so `OrderStatus.new.rawValue` is `\"New\"`. The enum can also hold the colour for each status.\n\n`Order` is a struct. It conforms to `Identifiable` so lists can tell orders apart, and to `Hashable` so it can be a navigation value in step 6. Hashable means Swift can turn the value into a number to compare it fast." },
    {
      t: "compare",
      title: "The data types",
      rnFile: "types.ts",
      swiftFile: "Models.swift",
      rn: `export type OrderStatus = "New" | "Packed" | "Shipped" | "Delivered";

export const statusColor: Record<OrderStatus, string> = {
  New: "#007AFF",
  Packed: "#FF9500",
  Shipped: "#34C759",
  Delivered: "#8E8E93",
};

export type Order = {
  id: number;
  customer: string;
  items: string[];
  total: number;
  date: string; // ISO date string
  status: OrderStatus;
};

export type DailySales = { day: string; total: number };`,
      swift: `import SwiftUI

enum OrderStatus: String, CaseIterable {
    case new = "New"
    case packed = "Packed"
    case shipped = "Shipped"
    case delivered = "Delivered"

    var color: Color {
        switch self {
        case .new: .blue
        case .packed: .orange
        case .shipped: .green
        case .delivered: .gray
        }
    }
}

struct Order: Identifiable, Hashable {
    let id: Int
    let customer: String
    let items: [String]
    let total: Double
    let date: Date
    var status: OrderStatus
}

struct DailySales: Identifiable {
    let day: String
    let total: Double
    var id: String { day }
}`,
      check: "ios",
      note: "`status` is a `var` because it changes when the order ships. Everything else is a `let`. `DailySales` uses the day name as its `id`, because each day appears once."
    },
    { t: "p", text: "Now the mock API. In TypeScript you wait with a `Promise` and `setTimeout`. In Swift you write `try await Task.sleep(for:)`. Errors are an enum that conforms to `LocalizedError`, which lets you give each error a message for the user." },
    {
      t: "compare",
      title: "A fake server that is sometimes offline",
      rnFile: "api.ts",
      swiftFile: "ShopAPI.swift",
      ctx: SHOP_MODELS + "\n\n" + SHOP_SAMPLES,
      rn: `const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const api = {
  failureRate: 0.2,

  async fetchOrders(): Promise<Order[]> {
    await wait(1000);
    if (Math.random() < api.failureRate) {
      throw new Error("The shop server did not answer.");
    }
    return SAMPLE_ORDERS;
  },

  async fetchWeeklySales(): Promise<DailySales[]> {
    await wait(600);
    return SAMPLE_SALES;
  },

  async markShipped(id: number): Promise<void> {
    await wait(500);
  },
};`,
      swift: `import Foundation

enum ShopError: LocalizedError {
    case offline

    var errorDescription: String? {
        "The shop server did not answer. Check your connection and try again."
    }
}

struct ShopAPI {
    var failureRate = 0.2

    func fetchOrders() async throws -> [Order] {
        try await Task.sleep(for: .seconds(1))
        if Double.random(in: 0..<1) < failureRate {
            throw ShopError.offline
        }
        return Order.samples
    }

    func fetchWeeklySales() async throws -> [DailySales] {
        try await Task.sleep(for: .milliseconds(600))
        return DailySales.samples
    }

    func markShipped(_ id: Int) async throws {
        try await Task.sleep(for: .milliseconds(500))
    }
}`,
      check: "ios",
      note: "`failureRate` is a property, so a preview can make an API that never fails: `ShopAPI(failureRate: 0)`."
    },
    {
      t: "code",
      file: "SampleData.swift",
      check: "ios",
      ctx: SHOP_MODELS,
      code: "import Foundation\n\n" + SHOP_SAMPLES,
      note: "`.now.addingTimeInterval(-1_800)` is 30 minutes ago. The underscore in `1_800` is only there to help you read the number."
    },

    { t: "h", text: "Step 2: A store with loading and error states" },
    { t: "p", text: "Every screen needs the same orders, so they live in one shared **store**. In Expo you might use zustand. In SwiftUI you write an `@Observable` class. Any view that reads one of its properties redraws when that property changes.\n\nThe load state is an enum with an **associated value**: `failed` carries the error message, like a discriminated union in TypeScript. `async let` starts both requests at the same time, like `Promise.all`." },
    {
      t: "compare",
      title: "Shared state that loads itself",
      rnFile: "store/shop.ts",
      swiftFile: "ShopStore.swift",
      ctx: SHOP_DATA,
      rn: `type LoadState =
  | { kind: "loading" }
  | { kind: "loaded" }
  | { kind: "failed"; message: string };

export const useShop = create<ShopState>((set, get) => ({
  orders: [],
  weeklySales: [],
  state: { kind: "loading" },

  load: async () => {
    if (get().orders.length === 0) set({ state: { kind: "loading" } });
    try {
      const [orders, weeklySales] = await Promise.all([
        api.fetchOrders(),
        api.fetchWeeklySales(),
      ]);
      set({ orders, weeklySales, state: { kind: "loaded" } });
    } catch (e) {
      set({ state: { kind: "failed", message: (e as Error).message } });
    }
  },
}));

// derived values, used with useShop(selector)
export const newOrderCount = (s: ShopState) =>
  s.orders.filter((o) => o.status === "New").length;`,
      swift: `import Foundation
import Observation

@Observable
final class ShopStore {
    enum LoadState {
        case loading
        case loaded
        case failed(String)
    }

    var orders: [Order] = []
    var weeklySales: [DailySales] = []
    var state = LoadState.loading

    private let api: ShopAPI

    init(api: ShopAPI = ShopAPI()) {
        self.api = api
    }

    var newOrderCount: Int { orders.filter { $0.status == .new }.count }
    var openOrderCount: Int { orders.filter { $0.status == .new || $0.status == .packed }.count }
    var customerCount: Int { Set(orders.map(\\.customer)).count }
    var weekTotal: Double { weeklySales.reduce(0) { $0 + $1.total } }
    var todayTotal: Double {
        orders.filter { Calendar.current.isDateInToday($0.date) }
            .reduce(0) { $0 + $1.total }
    }

    func load() async {
        if orders.isEmpty { state = .loading }
        do {
            async let newOrders = api.fetchOrders()
            async let newSales = api.fetchWeeklySales()
            (orders, weeklySales) = try await (newOrders, newSales)
            state = .loaded
        } catch {
            state = .failed(error.localizedDescription)
        }
    }
}`,
      check: "ios",
      note: "The derived values are computed properties, so they are never out of date. Views that read `newOrderCount` redraw when `orders` changes. Read more on [Context & stores → @Observable](#shared-state)."
    },
    { t: "p", text: "Each tab shows the same three states: a spinner, an error with a retry button, or the content. Write that once, as a view that takes other views. `@ViewBuilder var content: Content` works like `children` in React: the caller passes views in a closure." },
    {
      t: "code",
      file: "LoadStateView.swift",
      check: "ios",
      ctx: SHOP_BASE,
      code: `import SwiftUI

struct LoadStateView<Content: View>: View {
    @Environment(ShopStore.self) private var store
    @ViewBuilder var content: Content

    var body: some View {
        switch store.state {
        case .loading:
            ProgressView("Loading your shop...")
                .frame(maxWidth: .infinity, maxHeight: .infinity)
        case .failed(let message):
            ContentUnavailableView {
                Label("Could not load", systemImage: "wifi.exclamationmark")
            } description: {
                Text(message)
            } actions: {
                Button("Try Again") {
                    Task { await store.load() }
                }
                .buttonStyle(.borderedProminent)
            }
        case .loaded:
            content
        }
    }
}`,
      note: "`case .failed(let message)` pulls the message out of the enum. You use it like `LoadStateView { MyList() }`."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="vstack" style="--gap:10px;padding:36px 0"><div class="ios-progress"></div><span class="secondary">Loading your shop...</span></div>`,
      caption: "`ProgressView(\"Loading your shop...\")`: the spinner with its label under it."
    },
    {
      t: "preview",
      height: 560,
      html: `${SHOP_NAV("Dashboard", false)}
<div class="ios-empty" style="padding-top:90px"><i class="sym" data-s="wifi"></i><b>Could not load</b><span>The shop server did not answer. Check your connection and try again.</span><span style="margin-top:12px"><button class="ios-btn prominent">Try Again</button></span></div>`,
      caption: "The error state from `ContentUnavailableView`, with the message from `ShopError` and a prominent retry button."
    },
    { t: "warn", title: "Do not hide data on refresh", text: "`load()` only switches to `.loading` when there are no orders yet. On a pull to refresh, the old orders stay on screen while the new ones load. A list that turns into a spinner on every refresh feels broken. See [Loading, empty & error states](#loading)." },

    { t: "h", text: "Step 3: The tab bar" },
    { t: "p", text: "In expo-router, tabs are a `(tabs)` folder with a `_layout.tsx` file. In SwiftUI they are a `TabView` with one `Tab` for each screen. Each `Tab` has a title, an SF Symbol and its content. `.badge` shows a red count, and a count of 0 hides it." },
    {
      t: "compare",
      title: "Three tabs with a badge",
      rnFile: "app/(tabs)/_layout.tsx",
      swiftFile: "RootView.swift",
      ctx: SHOP_BASE + "\n\n" + shopStub("DashboardView", "OrdersView", "SettingsView"),
      rn: `export default function TabsLayout() {
  const newOrders = useShop(newOrderCount);

  return (
    <Tabs>
      <Tabs.Screen name="index" options={{
        title: "Dashboard",
        tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart" color={color} size={size} />,
      }} />
      <Tabs.Screen name="orders" options={{
        title: "Orders",
        tabBarBadge: newOrders || undefined,
        tabBarIcon: ({ color, size }) => <Ionicons name="cube" color={color} size={size} />,
      }} />
      <Tabs.Screen name="settings" options={{
        title: "Settings",
        tabBarIcon: ({ color, size }) => <Ionicons name="settings" color={color} size={size} />,
      }} />
    </Tabs>
  );
}`,
      swift: `import SwiftUI

struct RootView: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        TabView {
            Tab("Dashboard", systemImage: "chart.bar") {
                DashboardView()
            }
            Tab("Orders", systemImage: "shippingbox") {
                OrdersView()
            }
            .badge(store.newOrderCount)
            Tab("Settings", systemImage: "gear") {
                SettingsView()
            }
        }
    }
}`,
      check: "ios",
      note: "Each tab keeps its own navigation stack and scroll position when you switch away and back, like React Navigation tabs."
    },
    { t: "p", text: "Create the store once in the app and put it into the environment. `.environment(store)` is like a context `Provider` at the root. `.task` starts the first load when the window appears." },
    {
      t: "code",
      file: "ShopApp.swift",
      check: "ios",
      ctx: SHOP_BASE + "\n\n" + shopStub("RootView"),
      code: `import SwiftUI

@main
struct ShopApp: App {
    @State private var store = ShopStore()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
                .task { await store.load() }
        }
    }
}`,
      note: "`@State` keeps the store alive for the whole life of the app. Step 10 moves the first load into the splash screen."
    },
    {
      t: "preview",
      height: 700,
      html: `<div data-pane="dash" class="with-tabbar">${SHOP_DASH(false, false)}</div>
<div data-pane="orders" class="with-tabbar" hidden>${SHOP_ORDER_LIST(false, false)}</div>
<div data-pane="settings" class="with-tabbar" hidden>${SHOP_SETTINGS(false)}</div>
${SHOP_TABBAR(true)}`,
      caption: "Tap the tabs. The screens inside are the ones you build in the next steps. On iOS 26 the tab bar floats on a glass background."
    },
    { t: "rn", title: "The store is not a hook", text: "`@Environment(ShopStore.self)` reads the object that `.environment(store)` put in. Any view can read it, at any depth, with no selector. SwiftUI still redraws only the views that read a property that changed. See [Bottom tabs → TabView](#tabs) for more about tabs." },

    { t: "h", text: "Step 4: Stat cards and recent orders" },
    { t: "p", text: "A stat card is a small reusable view with four inputs. In React these are props. In SwiftUI they are `let` properties, and Swift writes the initialiser for you.\n\nFor the 2 × 2 grid, React Native needs `flexWrap` and a width of 48%. In SwiftUI, `LazyVGrid` with two flexible columns does the job." },
    {
      t: "compare",
      title: "A card and a grid",
      rnFile: "components/StatCard.tsx",
      swiftFile: "StatCard.swift",
      ctx: SHOP_BASE,
      rn: `function StatCard({ title, value, icon, tint }: StatCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <Ionicons name={icon} size={13} color={tint} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export function StatGrid() {
  const s = useShop();
  return (
    <View style={styles.grid}>
      <StatCard title="Today" value={money(todayTotal(s))} icon="cash" tint="#34C759" />
      <StatCard title="Open orders" value={String(openOrderCount(s))} icon="cube" tint="#FF9500" />
      <StatCard title="This week" value={money(weekTotal(s), 0)} icon="trending-up" tint="#007AFF" />
      <StatCard title="Customers" value={String(customerCount(s))} icon="people" tint="#AF52DE" />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: { width: "48%", padding: 16, borderRadius: 16, backgroundColor: "#fff" },
  value: { fontSize: 28, fontWeight: "700", fontVariant: ["tabular-nums"] },
  // ...titleRow and title
});`,
      swift: `import SwiftUI

struct StatCard: View {
    let title: String
    let value: String
    let systemImage: String
    let tint: Color

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 6) {
                Image(systemName: systemImage)
                    .foregroundStyle(tint)
                Text(title)
            }
            .font(.footnote)
            .foregroundStyle(.secondary)

            Text(value)
                .font(.title.bold())
                .monospacedDigit()
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding()
        .background(Color(.secondarySystemGroupedBackground), in: .rect(cornerRadius: 16))
    }
}

struct StatGrid: View {
    @Environment(ShopStore.self) private var store
    private let columns = [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)]

    var body: some View {
        LazyVGrid(columns: columns, spacing: 12) {
            StatCard(title: "Today", value: store.todayTotal.formatted(.currency(code: "USD")),
                     systemImage: "dollarsign", tint: .green)
            StatCard(title: "Open orders", value: "\\(store.openOrderCount)",
                     systemImage: "shippingbox", tint: .orange)
            StatCard(title: "This week",
                     value: store.weekTotal.formatted(.currency(code: "USD").precision(.fractionLength(0))),
                     systemImage: "chart.line.uptrend.xyaxis", tint: .blue)
            StatCard(title: "Customers", value: "\\(store.customerCount)",
                     systemImage: "person.2", tint: .purple)
        }
    }
}

#Preview {
    StatCard(title: "Today", value: "$88.40", systemImage: "dollarsign", tint: .green)
        .padding()
        .background(Color(.systemGroupedBackground))
}`,
      check: "ios",
      note: "`.secondarySystemGroupedBackground` is white in light mode and dark grey in dark mode. A plain white card would disappear on a black background. See [Card design](#cards)."
    },
    { t: "p", text: "The recent orders card shows the first three orders. `OrderRow` and `StatusPill` are reused in the orders list in step 6." },
    {
      t: "code",
      file: "RecentOrders.swift",
      check: "ios",
      ctx: SHOP_BASE,
      code: `import SwiftUI

struct StatusPill: View {
    let status: OrderStatus

    var body: some View {
        Text(status.rawValue)
            .font(.caption.weight(.semibold))
            .foregroundStyle(status.color)
            .padding(.horizontal, 8)
            .padding(.vertical, 3)
            .background(status.color.opacity(0.15), in: .capsule)
    }
}

struct OrderRow: View {
    let order: Order

    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(order.customer)
                    .font(.body.weight(.medium))
                Text("#\\(String(order.id)) · \\(order.date.formatted(.relative(presentation: .named)))")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
            Spacer()
            VStack(alignment: .trailing, spacing: 4) {
                Text(order.total, format: .currency(code: "USD"))
                    .monospacedDigit()
                StatusPill(status: order.status)
            }
        }
    }
}

struct RecentOrders: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Recent orders")
                .font(.headline)
            ForEach(store.orders.prefix(3)) { order in
                OrderRow(order: order)
            }
        }
        .padding()
        .background(Color(.secondarySystemGroupedBackground), in: .rect(cornerRadius: 16))
    }
}`,
      note: "`String(order.id)` shows the number as plain digits. An `Int` put straight into `Text` can get a thousands separator, so 1048 could show as \"1,048\". `.relative(presentation: .named)` gives text like \"30 minutes ago\" or \"yesterday\"."
    },
    {
      t: "code",
      file: "DashboardView.swift",
      check: "ios",
      ctx: SHOP_BASE + "\n\n" + SHOP_LOADSTATE + "\n\n" + shopStub("StatGrid", "RecentOrders"),
      code: `import SwiftUI

struct DashboardView: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        NavigationStack {
            LoadStateView {
                ScrollView {
                    VStack(spacing: 20) {
                        StatGrid()
                        // step 5 adds the chart here
                        RecentOrders()
                    }
                    .padding()
                }
                .refreshable { await store.load() }
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Dashboard")
        }
    }
}`,
      note: "`.refreshable` adds pull to refresh, like a `RefreshControl`. The spinner stays until the async closure returns."
    },
    {
      t: "preview",
      height: 640,
      html: SHOP_DASH(false, false),
      caption: "The dashboard with the sample data. Scroll down to see the recent orders."
    },

    { t: "h", text: "Step 5: A bar chart with Swift Charts" },
    { t: "p", text: "In React Native you add a chart library. On iOS, **Swift Charts** is part of the system. You describe the chart with **marks**: a `BarMark` for each day, with an `x` value and a `y` value. Swift Charts draws the axes, the labels and the spacing for you.\n\n`.value(\"Day\", day.day)` gives each value a name. VoiceOver reads these names, so the chart is accessible with no extra work." },
    {
      t: "compare",
      title: "Sales for each day of the week",
      rnFile: "components/SalesChart.tsx",
      swiftFile: "SalesChart.swift",
      ctx: SHOP_MODELS + "\n\n" + SHOP_SAMPLES,
      rn: `import { BarChart } from "react-native-gifted-charts";

export function SalesChart({ days }: { days: DailySales[] }) {
  const data = days.map((d) => ({ value: d.total, label: d.day }));

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Sales this week</Text>
      <BarChart
        data={data}
        height={150}
        barWidth={24}
        frontColor="#007AFF"
        yAxisLabelPrefix="$"
      />
    </View>
  );
}`,
      swift: `import SwiftUI
import Charts

struct SalesChart: View {
    let days: [DailySales]

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Sales this week")
                .font(.headline)
            Chart(days) { day in
                BarMark(
                    x: .value("Day", day.day),
                    y: .value("Sales", day.total)
                )
                .foregroundStyle(.blue.gradient)
            }
            .chartYAxis {
                AxisMarks(format: .currency(code: "USD").precision(.fractionLength(0)))
            }
            .frame(height: 180)
        }
        .padding()
        .background(Color(.secondarySystemGroupedBackground), in: .rect(cornerRadius: 16))
    }
}

#Preview {
    SalesChart(days: DailySales.samples)
        .padding()
        .background(Color(.systemGroupedBackground))
}`,
      check: "ios",
      note: "`import Charts` is the only change to the project. There is nothing to install. `.blue.gradient` gives each bar a soft vertical gradient."
    },
    { t: "p", text: "In `DashboardView`, replace the comment with `SalesChart(days: store.weeklySales)`." },
    {
      t: "preview",
      frame: "bare",
      html: SHOP_CHART,
      caption: "The chart card. Swift Charts also adds the dollar values on the y-axis, which this drawing leaves out."
    },
    { t: "tip", title: "Other chart types", text: "Swap `BarMark` for `LineMark`, `AreaMark`, `PointMark` or `SectorMark` (a pie or donut chart, iOS 17 and later). You can put several marks in one chart, for example bars with a `RuleMark` for the average. See [Dashboard screen](#dashboard)." },

    { t: "h", text: "Step 6: Orders list and order detail" },
    { t: "p", text: "In expo-router a detail screen is a file like `orders/[id].tsx`, and you open it with a `Link` to a URL. In SwiftUI you push a **value**: `NavigationLink(value: order)`. Then `.navigationDestination(for: Order.self)` says which screen shows an `Order`. The detail screen gets the whole order, not an id in a string." },
    {
      t: "compare",
      title: "Push a detail screen",
      rnFile: "app/(tabs)/orders/index.tsx",
      swiftFile: "OrdersView.swift",
      ctx: SHOP_BASE + "\n\n" + SHOP_LOADSTATE + "\n\n" + SHOP_ROWS + "\n\n" + SHOP_MENU_BUTTON + "\n\n" + `struct OrderDetailView: View {
    let order: Order
    var body: some View { Text(order.customer) }
}`,
      rn: `export default function Orders() {
  const orders = useShop((s) => s.orders);

  return (
    <FlatList
      data={orders}
      keyExtractor={(o) => String(o.id)}
      renderItem={({ item }) => (
        <Link href={\`/orders/\${item.id}\`} asChild>
          <Pressable>
            <OrderRow order={item} />
          </Pressable>
        </Link>
      )}
    />
  );
}

// app/(tabs)/orders/[id].tsx
export function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useShop((s) => s.orders.find((o) => o.id === Number(id)));
  return order ? <OrderDetail order={order} /> : null;
}`,
      swift: `import SwiftUI

struct OrdersView: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        NavigationStack {
            LoadStateView {
                List(store.orders) { order in
                    NavigationLink(value: order) {
                        OrderRow(order: order)
                    }
                }
                .refreshable { await store.load() }
            }
            .navigationTitle("Orders")
            .navigationDestination(for: Order.self) { order in
                OrderDetailView(order: order)
            }
        }
    }
}`,
      check: "ios",
      note: "Add the same `.navigationDestination` to `DashboardView`, and wrap each row in `RecentOrders` in a `NavigationLink(value: order)` with `.buttonStyle(.plain)`. Then the recent orders open the detail screen too."
    },
    { t: "p", text: "The detail screen reads the current order from the store. The pushed `order` is a copy from the moment you tapped. When the status changes, `current` finds the new version. `LabeledContent` draws a row with a label on the left and a value on the right." },
    {
      t: "code",
      file: "OrderDetailView.swift",
      check: "ios",
      ctx: SHOP_BASE + "\n\n" + SHOP_ROWS,
      code: `import SwiftUI

struct OrderDetailView: View {
    let order: Order
    @Environment(ShopStore.self) private var store
    @State private var isShipping = false

    private var current: Order {
        store.orders.first { $0.id == order.id } ?? order
    }

    var body: some View {
        List {
            Section {
                LabeledContent("Customer", value: current.customer)
                LabeledContent("Date", value: current.date.formatted(date: .abbreviated, time: .shortened))
                LabeledContent("Status") {
                    StatusPill(status: current.status)
                }
            }
            Section("Items") {
                ForEach(current.items, id: \\.self) { item in
                    Text(item)
                }
                LabeledContent("Total") {
                    Text(current.total, format: .currency(code: "USD"))
                        .bold()
                }
            }
            if current.status == .new || current.status == .packed {
                Section {
                    Button {
                        Task {
                            isShipping = true
                            await store.markShipped(current)
                            isShipping = false
                        }
                    } label: {
                        HStack {
                            Text("Mark as Shipped")
                            Spacer()
                            if isShipping {
                                ProgressView()
                            }
                        }
                    }
                    .disabled(isShipping)
                }
            }
        }
        .navigationTitle("Order #\\(String(order.id))")
        .navigationBarTitleDisplayMode(.inline)
    }
}`
    },
    { t: "p", text: "Add `markShipped` to the store. It calls the API, then changes the status in the `orders` array. Because `orders` is a property of an `@Observable` class, the list, the badge and the detail screen all update." },
    {
      t: "code",
      file: "ShopStore.swift",
      check: "ios",
      ctx: SHOP_DATA,
      code: `import Foundation
import Observation

@Observable
final class ShopStore {
    var orders: [Order] = []
    // ...weeklySales, state and the computed values from step 2

    private let api: ShopAPI

    init(api: ShopAPI = ShopAPI()) {
        self.api = api
    }

    func markShipped(_ order: Order) async {
        try? await api.markShipped(order.id)
        guard let index = orders.firstIndex(where: { $0.id == order.id }) else { return }
        orders[index].status = .shipped
    }
}`
    },
    {
      t: "preview",
      height: 700,
      html: SHOP_ORDER_SCREENS(false),
      caption: "Tap an order to push its detail screen, and **Orders** to go back. Only new and packed orders have the **Mark as Shipped** button."
    },
    { t: "rn", title: "Values, not URLs", text: "expo-router passes strings in the URL, so the detail screen looks the order up again. SwiftUI passes the real `Order` value. That is why `Order` is `Hashable`. For deep links, you turn the URL into a value yourself. See [Stack navigation](#stack) and [Deep links](#deep-links)." },

    { t: "h", text: "Step 7: A side drawer menu" },
    { t: "p", text: "expo-router has a `Drawer` layout. iOS has no built-in drawer, because iOS apps usually use tabs. When you need one, you build it in a few lines: a `ZStack` with the app at the back, a dimmed layer, and the menu in front. `.transition(.move(edge: .leading))` slides the menu in from the left.\n\nIn this app the drawer holds extra pages that do not need a tab: **Products**, **Customers** and **Help**. Each opens as a sheet." },
    {
      t: "compare",
      title: "The drawer over the tabs",
      rnFile: "app/_layout.tsx",
      swiftFile: "RootView.swift",
      ctx: SHOP_BASE + "\n\n" + shopStub("DashboardView", "OrdersView", "SettingsView", "SideMenu") + `

struct MenuPageView: View {
    let page: MenuPage
    var body: some View { Text(page.rawValue) }
}`,
      rn: `import { Drawer } from "expo-router/drawer";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer drawerContent={(props) => <ShopMenu {...props} />}>
        <Drawer.Screen name="(tabs)" options={{ headerShown: false }} />
      </Drawer>
    </GestureHandlerRootView>
  );
}

// in a tab screen's header
const navigation = useNavigation();
<Pressable onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
  <Ionicons name="menu" size={24} />
</Pressable>`,
      swift: `import SwiftUI

struct RootView: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        @Bindable var store = store

        ZStack(alignment: .leading) {
            TabView {
                // ...the three tabs from step 3
            }

            if store.isMenuOpen {
                Color.black.opacity(0.3)
                    .ignoresSafeArea()
                    .onTapGesture { store.isMenuOpen = false }
                    .transition(.opacity)
                SideMenu()
                    .transition(.move(edge: .leading))
            }
        }
        .animation(.snappy, value: store.isMenuOpen)
        .sheet(item: $store.menuPage) { page in
            MenuPageView(page: page)
        }
    }
}`,
      check: "ios",
      note: "`@Bindable var store = store` lets you make a binding like `$store.menuPage` from an object in the environment. `.sheet(item:)` opens when `menuPage` gets a value and sets it back to `nil` when the sheet closes."
    },
    { t: "p", text: "Add two properties to `ShopStore`: `var isMenuOpen = false` and `var menuPage: MenuPage?`. Then write the menu itself. `MenuButton` opens the drawer. Add it to the Dashboard, Orders and Settings screens with `.toolbar { ToolbarItem(placement: .topBarLeading) { MenuButton() } }`." },
    {
      t: "code",
      file: "SideMenu.swift",
      check: "ios",
      ctx: [SHOP_DATA, SHOP_NOTIFIER_STUB, SHOP_STORE].join("\n\n"),
      code: `import SwiftUI

enum MenuPage: String, CaseIterable, Identifiable {
    case products = "Products"
    case customers = "Customers"
    case help = "Help"

    var id: Self { self }

    var icon: String {
        switch self {
        case .products: "tag"
        case .customers: "person.2"
        case .help: "info.circle"
        }
    }
}

struct MenuButton: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        Button("Menu", systemImage: "line.3.horizontal") {
            store.isMenuOpen = true
        }
    }
}

struct SideMenu: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack(spacing: 12) {
                Text("CS")
                    .font(.headline)
                    .foregroundStyle(.white)
                    .frame(width: 48, height: 48)
                    .background(.indigo, in: .circle)
                VStack(alignment: .leading) {
                    Text("Corner Shop")
                        .font(.headline)
                    Text("Sam Taylor")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
            }
            .padding(.bottom, 16)

            ForEach(MenuPage.allCases) { page in
                Button {
                    store.isMenuOpen = false
                    store.menuPage = page
                } label: {
                    Label(page.rawValue, systemImage: page.icon)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.vertical, 12)
                        .contentShape(.rect)
                }
                .buttonStyle(.plain)
            }
            Spacer()
        }
        .padding(24)
        .frame(width: 290)
        .frame(maxHeight: .infinity, alignment: .top)
        .background(Color(.systemBackground))
    }
}

struct MenuPageView: View {
    let page: MenuPage
    @Environment(\\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ContentUnavailableView(page.rawValue, systemImage: page.icon,
                                   description: Text("Nothing here yet."))
                .navigationTitle(page.rawValue)
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Done") { dismiss() }
                    }
                }
        }
    }
}`,
      note: "`.contentShape(.rect)` makes the whole row tappable, not only the text and the icon. You build the real Products page in the first exercise."
    },
    {
      t: "preview",
      height: 700,
      html: `<div class="with-tabbar">${SHOP_DASH(true, true)}</div>${SHOP_TABBAR(false)}${SHOP_DRAWER}`,
      caption: "Tap the menu button at the top left. Tap a page to open its sheet, or tap the dimmed area to close the drawer."
    },
    { t: "warn", title: "Think before you add a drawer", text: "A drawer hides its items. Users find tabs faster, so keep the main screens in the tab bar and use the drawer for less common pages. On iPad, `NavigationSplitView` gives you a real sidebar. See [Side drawer](#drawer)." },

    { t: "h", text: "Step 8: Settings with toggles and a slider" },
    { t: "p", text: "In Expo you keep each setting in state and save it to AsyncStorage. In SwiftUI, `@AppStorage(\"key\")` does both: it reads the value from `UserDefaults` (the iOS settings store), saves every change, and redraws the view. A `Form` with `Section`s gives you the grouped iOS look." },
    {
      t: "compare",
      title: "Saved settings",
      rnFile: "app/(tabs)/settings.tsx",
      swiftFile: "SettingsView.swift",
      ctx: SHOP_BASE + "\n\n" + SHOP_MENU_BUTTON,
      rn: `import Slider from "@react-native-community/slider";

export default function Settings() {
  // useStoredState: a small hook that reads and writes AsyncStorage
  const [notifyOnShip, setNotifyOnShip] = useStoredState("notifyOnShip", true);
  const [dailySummary, setDailySummary] = useStoredState("dailySummary", false);
  const [lowStock, setLowStock] = useStoredState("lowStockLevel", 5);

  return (
    <ScrollView style={styles.screen}>
      <Text style={styles.header}>NOTIFICATIONS</Text>
      <Row label="When an order ships">
        <Switch value={notifyOnShip} onValueChange={setNotifyOnShip} />
      </Row>
      <Row label="Daily summary">
        <Switch value={dailySummary} onValueChange={setDailySummary} />
      </Row>
      <Text style={styles.header}>STOCK</Text>
      <Row label="Low stock warning"><Text>{lowStock} items</Text></Row>
      <Slider minimumValue={1} maximumValue={20} step={1}
        value={lowStock} onValueChange={setLowStock} />
      <Text style={styles.footer}>Warn me when a product has fewer items than this.</Text>
    </ScrollView>
  );
}`,
      swift: `import SwiftUI

struct SettingsView: View {
    @AppStorage("notifyOnShip") private var notifyOnShip = true
    @AppStorage("dailySummary") private var dailySummary = false
    @AppStorage("lowStockLevel") private var lowStockLevel = 5.0

    private var appVersion: String {
        Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0"
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Notifications") {
                    Toggle("When an order ships", isOn: $notifyOnShip)
                    Toggle("Daily summary", isOn: $dailySummary)
                }
                Section {
                    VStack(alignment: .leading) {
                        LabeledContent("Low stock warning", value: "\\(Int(lowStockLevel)) items")
                        Slider(value: $lowStockLevel, in: 1...20, step: 1)
                    }
                } header: {
                    Text("Stock")
                } footer: {
                    Text("Warn me when a product has fewer items than this.")
                }
                Section("About") {
                    LabeledContent("Version", value: appVersion)
                }
            }
            .navigationTitle("Settings")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    MenuButton()
                }
            }
        }
    }
}`,
      check: "ios",
      note: "A `Slider` works with a `Double`, so `lowStockLevel` is `5.0`, not `5`. `Int(lowStockLevel)` shows it without a decimal point."
    },
    {
      t: "preview",
      height: 700,
      html: SHOP_SETTINGS(true) + SHOP_DRAWER,
      caption: "Flip the toggles and drag the slider. The number of items follows the slider."
    },
    { t: "tip", title: "Read a setting outside a view", text: "`@AppStorage` only works inside views. In other code, read the same key from `UserDefaults.standard`. Step 9 does this in the store. More about settings on [Building a form](#forms) and [Slider & Stepper](#slider)." },

    { t: "h", text: "Step 9: A notification when an order ships" },
    { t: "p", text: "When the owner marks an order as shipped, the app posts a local notification one second later. In Expo you call `scheduleNotificationAsync` with a time trigger, and `setNotificationHandler` so the banner also shows while the app is open.\n\nIn Swift you add a request with a `UNTimeIntervalNotificationTrigger`. To show the banner while the app is open, you give the notification center a **delegate**: an object that iOS asks what to do. Its `willPresent` method returns `.banner`." },
    {
      t: "compare",
      title: "Post a notification, even in the foreground",
      rnFile: "lib/notify.ts",
      swiftFile: "ShipNotifier.swift",
      ctx: [SHOP_DATA, SHOP_MENU_PAGE, SHOP_STORE].join("\n\n"),
      rn: `import * as Notifications from "expo-notifications";

// Show banners while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function notifyShipped(order: Order) {
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: \`Order #\${order.id} shipped\`,
      body: \`\${order.customer}'s parcel is on its way.\`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 1,
    },
  });
}`,
      swift: `import Foundation
import UserNotifications

enum ShipNotifier {
    static func orderShipped(_ order: Order) async {
        let center = UNUserNotificationCenter.current()
        guard (try? await center.requestAuthorization(options: [.alert, .sound])) == true else { return }

        let content = UNMutableNotificationContent()
        content.title = "Order #\\(order.id) shipped"
        content.body = "\\(order.customer)'s parcel is on its way."
        content.sound = .default

        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 1, repeats: false)
        let request = UNNotificationRequest(identifier: "shipped-\\(order.id)", content: content, trigger: trigger)
        try? await center.add(request)
    }
}

final class NotificationDelegate: NSObject, UNUserNotificationCenterDelegate {
    static let shared = NotificationDelegate()

    nonisolated func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification
    ) async -> UNNotificationPresentationOptions {
        [.banner, .sound]
    }
}`,
      check: "ios",
      note: "`requestAuthorization` shows the permission alert only the first time. After that it returns the user's answer straight away. `nonisolated` lets iOS call the delegate method from any thread."
    },
    { t: "p", text: "Now connect it. The store checks the setting from step 8 and posts the notification. `@AppStorage` does not save its default value, so read the key with a fallback of `true`. Then set the delegate when the app starts." },
    {
      t: "code",
      file: "ShopStore.swift",
      check: "ios",
      ctx: SHOP_DATA + "\n\n" + SHOP_NOTIFIER_STUB,
      code: `import Foundation
import Observation

@Observable
final class ShopStore {
    var orders: [Order] = []
    // ...everything else from steps 2 and 7

    private let api: ShopAPI

    init(api: ShopAPI = ShopAPI()) {
        self.api = api
    }

    func markShipped(_ order: Order) async {
        try? await api.markShipped(order.id)
        guard let index = orders.firstIndex(where: { $0.id == order.id }) else { return }
        orders[index].status = .shipped

        let notify = UserDefaults.standard.object(forKey: "notifyOnShip") as? Bool ?? true
        if notify {
            await ShipNotifier.orderShipped(orders[index])
        }
    }
}`
    },
    {
      t: "code",
      file: "ShopApp.swift",
      check: "ios",
      ctx: SHOP_BASE + "\n\n" + shopStub("RootView") + `

import UserNotifications

final class NotificationDelegate: NSObject, UNUserNotificationCenterDelegate {
    static let shared = NotificationDelegate()
}`,
      code: `import SwiftUI
import UserNotifications

@main
struct ShopApp: App {
    @State private var store = ShopStore()

    init() {
        UNUserNotificationCenter.current().delegate = NotificationDelegate.shared
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
                .task { await store.load() }
        }
    }
}`,
      note: "The notification center keeps only a weak reference to its delegate. A weak reference does not keep the object alive, so `static let shared` holds on to it for the life of the app."
    },
    {
      t: "preview",
      height: 700,
      html: `${SHOP_ORDER_SCREENS(true)}${SHOP_DRAWER}${SHOP_NOTIFS(false)}`,
      caption: "Open **Amara Okafor** and tap **Mark as Shipped**. The banner slides down a moment later. In the app the status also changes to **Shipped** and the button goes away."
    },
    { t: "p", text: "Push notifications from a server use the same framework, plus APNs (Apple's push service) and an app delegate. See [Notifications](#notifications)." },

    { t: "h", text: "Step 10: A splash screen" },
    { t: "p", text: "A splash screen on iOS has two parts.\n\nFirst, the **launch screen**. iOS shows it before any of your code runs. It is set in Info.plist: a background colour and an optional image from the asset catalog. You cannot animate it. In Xcode, open the target, then the **Info** tab, and edit **Launch Screen**. In the raw Info.plist it looks like this:" },
    {
      t: "code",
      lang: "plist",
      file: "Info.plist",
      code: `<key>UILaunchScreen</key>
<dict>
    <key>UIColorName</key>
    <string>LaunchBackground</string>
    <key>UIImageName</key>
    <string>LaunchLogo</string>
</dict>`,
      note: "`LaunchBackground` is a Color Set and `LaunchLogo` is an image in `Assets.xcassets`. Make the colour the same indigo as the SwiftUI splash below, so the switch from one to the other is invisible."
    },
    { t: "p", text: "Second, a **SwiftUI splash view**. Your code shows it on top of the app while the first load runs, then fades it out. This is what `preventAutoHideAsync` and `hideAsync` do in expo-splash-screen." },
    {
      t: "compare",
      title: "Keep the splash until the data is ready",
      rnFile: "app/_layout.tsx",
      swiftFile: "SplashView.swift",
      ctx: SHOP_BASE + "\n\n" + shopStub("RootView"),
      rn: `import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const load = useShop((s) => s.load);

  useEffect(() => {
    load().finally(() => SplashScreen.hideAsync());
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}

// app.json
// "plugins": [["expo-splash-screen", {
//   "backgroundColor": "#5856D6",
//   "image": "./assets/logo.png"
// }]]`,
      swift: `import SwiftUI

struct SplashView: View {
    var body: some View {
        ZStack {
            Color.indigo
                .ignoresSafeArea()
            VStack(spacing: 12) {
                Image(systemName: "shippingbox.fill")
                    .font(.system(size: 64))
                Text("Corner Shop")
                    .font(.title.bold())
            }
            .foregroundStyle(.white)
        }
    }
}

struct AppRootView: View {
    @Environment(ShopStore.self) private var store
    @State private var showSplash = true

    var body: some View {
        ZStack {
            RootView()
            if showSplash {
                SplashView()
                    .transition(.opacity)
                    .zIndex(1)
            }
        }
        .task {
            await store.load()
            withAnimation(.easeOut(duration: 0.4)) {
                showSplash = false
            }
        }
    }
}`,
      check: "ios",
      note: "`.zIndex(1)` keeps the splash on top while it fades out. Without it, the fading view can jump behind `RootView`."
    },
    { t: "p", text: "In `ShopApp`, show `AppRootView()` instead of `RootView()`, and remove the `.task`, because `AppRootView` now runs the first load. More ideas are on [Splash screen](#splash)." },
    {
      t: "preview",
      height: 700,
      html: `<div class="with-tabbar">${SHOP_DASH(true, true)}</div>${SHOP_TABBAR(false)}${SHOP_DRAWER}${SHOP_SPLASH}`,
      caption: "The splash shows while the first load runs, then fades out to the dashboard."
    },

    { t: "h", text: "The complete app" },
    { t: "p", text: "Here is the whole app in one file. Create a new iOS App project, delete `ContentView.swift`, replace `ShopApp.swift` with this code and press ⌘R. About one launch in five shows the error state on purpose. Tap **Try Again**." },
    {
      t: "code",
      file: "ShopApp.swift",
      check: "ios",
      code: `import SwiftUI
import Charts
import UserNotifications

// MARK: - Models

enum OrderStatus: String, CaseIterable {
    case new = "New"
    case packed = "Packed"
    case shipped = "Shipped"
    case delivered = "Delivered"

    var color: Color {
        switch self {
        case .new: .blue
        case .packed: .orange
        case .shipped: .green
        case .delivered: .gray
        }
    }
}

struct Order: Identifiable, Hashable {
    let id: Int
    let customer: String
    let items: [String]
    let total: Double
    let date: Date
    var status: OrderStatus
}

struct DailySales: Identifiable {
    let day: String
    let total: Double
    var id: String { day }
}

${SHOP_SAMPLES}

// MARK: - Mock API

${SHOP_API}

// MARK: - Store

${SHOP_MENU_PAGE}

@Observable
final class ShopStore {
    enum LoadState {
        case loading
        case loaded
        case failed(String)
    }

    var orders: [Order] = []
    var weeklySales: [DailySales] = []
    var state = LoadState.loading
    var isMenuOpen = false
    var menuPage: MenuPage?

    private let api: ShopAPI

    init(api: ShopAPI = ShopAPI()) {
        self.api = api
    }

    var newOrderCount: Int { orders.filter { $0.status == .new }.count }
    var openOrderCount: Int { orders.filter { $0.status == .new || $0.status == .packed }.count }
    var customerCount: Int { Set(orders.map(\\.customer)).count }
    var weekTotal: Double { weeklySales.reduce(0) { $0 + $1.total } }
    var todayTotal: Double {
        orders.filter { Calendar.current.isDateInToday($0.date) }
            .reduce(0) { $0 + $1.total }
    }

    func load() async {
        if orders.isEmpty { state = .loading }
        do {
            async let newOrders = api.fetchOrders()
            async let newSales = api.fetchWeeklySales()
            (orders, weeklySales) = try await (newOrders, newSales)
            state = .loaded
        } catch {
            state = .failed(error.localizedDescription)
        }
    }

    func markShipped(_ order: Order) async {
        try? await api.markShipped(order.id)
        guard let index = orders.firstIndex(where: { $0.id == order.id }) else { return }
        orders[index].status = .shipped

        let notify = UserDefaults.standard.object(forKey: "notifyOnShip") as? Bool ?? true
        if notify {
            await ShipNotifier.orderShipped(orders[index])
        }
    }
}

// MARK: - Notifications

enum ShipNotifier {
    static func orderShipped(_ order: Order) async {
        let center = UNUserNotificationCenter.current()
        guard (try? await center.requestAuthorization(options: [.alert, .sound])) == true else { return }

        let content = UNMutableNotificationContent()
        content.title = "Order #\\(order.id) shipped"
        content.body = "\\(order.customer)'s parcel is on its way."
        content.sound = .default

        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 1, repeats: false)
        let request = UNNotificationRequest(identifier: "shipped-\\(order.id)", content: content, trigger: trigger)
        try? await center.add(request)
    }
}

final class NotificationDelegate: NSObject, UNUserNotificationCenterDelegate {
    static let shared = NotificationDelegate()

    nonisolated func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification
    ) async -> UNNotificationPresentationOptions {
        [.banner, .sound]
    }
}

// MARK: - Shared views

struct LoadStateView<Content: View>: View {
    @Environment(ShopStore.self) private var store
    @ViewBuilder var content: Content

    var body: some View {
        switch store.state {
        case .loading:
            ProgressView("Loading your shop...")
                .frame(maxWidth: .infinity, maxHeight: .infinity)
        case .failed(let message):
            ContentUnavailableView {
                Label("Could not load", systemImage: "wifi.exclamationmark")
            } description: {
                Text(message)
            } actions: {
                Button("Try Again") {
                    Task { await store.load() }
                }
                .buttonStyle(.borderedProminent)
            }
        case .loaded:
            content
        }
    }
}

struct StatusPill: View {
    let status: OrderStatus

    var body: some View {
        Text(status.rawValue)
            .font(.caption.weight(.semibold))
            .foregroundStyle(status.color)
            .padding(.horizontal, 8)
            .padding(.vertical, 3)
            .background(status.color.opacity(0.15), in: .capsule)
    }
}

struct OrderRow: View {
    let order: Order

    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(order.customer)
                    .font(.body.weight(.medium))
                Text("#\\(String(order.id)) · \\(order.date.formatted(.relative(presentation: .named)))")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
            Spacer()
            VStack(alignment: .trailing, spacing: 4) {
                Text(order.total, format: .currency(code: "USD"))
                    .monospacedDigit()
                StatusPill(status: order.status)
            }
        }
    }
}

struct MenuButton: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        Button("Menu", systemImage: "line.3.horizontal") {
            store.isMenuOpen = true
        }
    }
}

// MARK: - Dashboard

struct StatCard: View {
    let title: String
    let value: String
    let systemImage: String
    let tint: Color

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 6) {
                Image(systemName: systemImage)
                    .foregroundStyle(tint)
                Text(title)
            }
            .font(.footnote)
            .foregroundStyle(.secondary)

            Text(value)
                .font(.title.bold())
                .monospacedDigit()
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding()
        .background(Color(.secondarySystemGroupedBackground), in: .rect(cornerRadius: 16))
    }
}

struct StatGrid: View {
    @Environment(ShopStore.self) private var store
    private let columns = [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)]

    var body: some View {
        LazyVGrid(columns: columns, spacing: 12) {
            StatCard(title: "Today", value: store.todayTotal.formatted(.currency(code: "USD")),
                     systemImage: "dollarsign", tint: .green)
            StatCard(title: "Open orders", value: "\\(store.openOrderCount)",
                     systemImage: "shippingbox", tint: .orange)
            StatCard(title: "This week",
                     value: store.weekTotal.formatted(.currency(code: "USD").precision(.fractionLength(0))),
                     systemImage: "chart.line.uptrend.xyaxis", tint: .blue)
            StatCard(title: "Customers", value: "\\(store.customerCount)",
                     systemImage: "person.2", tint: .purple)
        }
    }
}

struct SalesChart: View {
    let days: [DailySales]

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Sales this week")
                .font(.headline)
            Chart(days) { day in
                BarMark(
                    x: .value("Day", day.day),
                    y: .value("Sales", day.total)
                )
                .foregroundStyle(.blue.gradient)
            }
            .chartYAxis {
                AxisMarks(format: .currency(code: "USD").precision(.fractionLength(0)))
            }
            .frame(height: 180)
        }
        .padding()
        .background(Color(.secondarySystemGroupedBackground), in: .rect(cornerRadius: 16))
    }
}

struct RecentOrders: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Recent orders")
                .font(.headline)
            ForEach(store.orders.prefix(3)) { order in
                NavigationLink(value: order) {
                    OrderRow(order: order)
                }
                .buttonStyle(.plain)
            }
        }
        .padding()
        .background(Color(.secondarySystemGroupedBackground), in: .rect(cornerRadius: 16))
    }
}

struct DashboardView: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        NavigationStack {
            LoadStateView {
                ScrollView {
                    VStack(spacing: 20) {
                        StatGrid()
                        SalesChart(days: store.weeklySales)
                        RecentOrders()
                    }
                    .padding()
                }
                .refreshable { await store.load() }
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Dashboard")
            .navigationDestination(for: Order.self) { order in
                OrderDetailView(order: order)
            }
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    MenuButton()
                }
            }
        }
    }
}

// MARK: - Orders

struct OrdersView: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        NavigationStack {
            LoadStateView {
                List(store.orders) { order in
                    NavigationLink(value: order) {
                        OrderRow(order: order)
                    }
                }
                .refreshable { await store.load() }
            }
            .navigationTitle("Orders")
            .navigationDestination(for: Order.self) { order in
                OrderDetailView(order: order)
            }
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    MenuButton()
                }
            }
        }
    }
}

struct OrderDetailView: View {
    let order: Order
    @Environment(ShopStore.self) private var store
    @State private var isShipping = false

    private var current: Order {
        store.orders.first { $0.id == order.id } ?? order
    }

    var body: some View {
        List {
            Section {
                LabeledContent("Customer", value: current.customer)
                LabeledContent("Date", value: current.date.formatted(date: .abbreviated, time: .shortened))
                LabeledContent("Status") {
                    StatusPill(status: current.status)
                }
            }
            Section("Items") {
                ForEach(current.items, id: \\.self) { item in
                    Text(item)
                }
                LabeledContent("Total") {
                    Text(current.total, format: .currency(code: "USD"))
                        .bold()
                }
            }
            if current.status == .new || current.status == .packed {
                Section {
                    Button {
                        Task {
                            isShipping = true
                            await store.markShipped(current)
                            isShipping = false
                        }
                    } label: {
                        HStack {
                            Text("Mark as Shipped")
                            Spacer()
                            if isShipping {
                                ProgressView()
                            }
                        }
                    }
                    .disabled(isShipping)
                }
            }
        }
        .navigationTitle("Order #\\(String(order.id))")
        .navigationBarTitleDisplayMode(.inline)
    }
}

// MARK: - Settings

struct SettingsView: View {
    @AppStorage("notifyOnShip") private var notifyOnShip = true
    @AppStorage("dailySummary") private var dailySummary = false
    @AppStorage("lowStockLevel") private var lowStockLevel = 5.0

    private var appVersion: String {
        Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0"
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Notifications") {
                    Toggle("When an order ships", isOn: $notifyOnShip)
                    Toggle("Daily summary", isOn: $dailySummary)
                }
                Section {
                    VStack(alignment: .leading) {
                        LabeledContent("Low stock warning", value: "\\(Int(lowStockLevel)) items")
                        Slider(value: $lowStockLevel, in: 1...20, step: 1)
                    }
                } header: {
                    Text("Stock")
                } footer: {
                    Text("Warn me when a product has fewer items than this.")
                }
                Section("About") {
                    LabeledContent("Version", value: appVersion)
                }
            }
            .navigationTitle("Settings")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    MenuButton()
                }
            }
        }
    }
}

// MARK: - Drawer

struct SideMenu: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack(spacing: 12) {
                Text("CS")
                    .font(.headline)
                    .foregroundStyle(.white)
                    .frame(width: 48, height: 48)
                    .background(.indigo, in: .circle)
                VStack(alignment: .leading) {
                    Text("Corner Shop")
                        .font(.headline)
                    Text("Sam Taylor")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
            }
            .padding(.bottom, 16)

            ForEach(MenuPage.allCases) { page in
                Button {
                    store.isMenuOpen = false
                    store.menuPage = page
                } label: {
                    Label(page.rawValue, systemImage: page.icon)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.vertical, 12)
                        .contentShape(.rect)
                }
                .buttonStyle(.plain)
            }
            Spacer()
        }
        .padding(24)
        .frame(width: 290)
        .frame(maxHeight: .infinity, alignment: .top)
        .background(Color(.systemBackground))
    }
}

struct MenuPageView: View {
    let page: MenuPage
    @Environment(\\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ContentUnavailableView(page.rawValue, systemImage: page.icon,
                                   description: Text("Nothing here yet."))
                .navigationTitle(page.rawValue)
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Done") { dismiss() }
                    }
                }
        }
    }
}

// MARK: - Root, splash and app

struct RootView: View {
    @Environment(ShopStore.self) private var store

    var body: some View {
        @Bindable var store = store

        ZStack(alignment: .leading) {
            TabView {
                Tab("Dashboard", systemImage: "chart.bar") {
                    DashboardView()
                }
                Tab("Orders", systemImage: "shippingbox") {
                    OrdersView()
                }
                .badge(store.newOrderCount)
                Tab("Settings", systemImage: "gear") {
                    SettingsView()
                }
            }

            if store.isMenuOpen {
                Color.black.opacity(0.3)
                    .ignoresSafeArea()
                    .onTapGesture { store.isMenuOpen = false }
                    .transition(.opacity)
                SideMenu()
                    .transition(.move(edge: .leading))
            }
        }
        .animation(.snappy, value: store.isMenuOpen)
        .sheet(item: $store.menuPage) { page in
            MenuPageView(page: page)
        }
    }
}

struct SplashView: View {
    var body: some View {
        ZStack {
            Color.indigo
                .ignoresSafeArea()
            VStack(spacing: 12) {
                Image(systemName: "shippingbox.fill")
                    .font(.system(size: 64))
                Text("Corner Shop")
                    .font(.title.bold())
            }
            .foregroundStyle(.white)
        }
    }
}

struct AppRootView: View {
    @Environment(ShopStore.self) private var store
    @State private var showSplash = true

    var body: some View {
        ZStack {
            RootView()
            if showSplash {
                SplashView()
                    .transition(.opacity)
                    .zIndex(1)
            }
        }
        .task {
            await store.load()
            withAnimation(.easeOut(duration: 0.4)) {
                showSplash = false
            }
        }
    }
}

@main
struct ShopApp: App {
    @State private var store = ShopStore()

    init() {
        UNUserNotificationCenter.current().delegate = NotificationDelegate.shared
    }

    var body: some Scene {
        WindowGroup {
            AppRootView()
                .environment(store)
        }
    }
}

#Preview {
    AppRootView()
        .environment(ShopStore(api: ShopAPI(failureRate: 0)))
}`,
      note: "The preview at the bottom uses `ShopAPI(failureRate: 0)`, so the canvas never shows the error state."
    },
    {
      t: "preview",
      height: 760,
      html: `<div data-pane="dash" class="with-tabbar">${SHOP_DASH(true, true)}</div>
<div data-pane="orders" class="with-tabbar" hidden>${SHOP_ORDER_SCREENS(true)}</div>
<div data-pane="settings" class="with-tabbar" hidden>${SHOP_SETTINGS(true)}</div>
${SHOP_TABBAR(true)}
${SHOP_DRAWER}
${SHOP_NOTIFS(true)}
${SHOP_SPLASH}`,
      caption: "The finished app. Switch tabs, open the drawer, push an order and mark it as shipped. Turn off **When an order ships** in Settings and the banner no longer appears."
    },
    {
      t: "exercise",
      title: "Build the Products page",
      prompt: "Replace the **Products** placeholder from the drawer with a real page. Make a `Product` struct with a `name` and a `stock` count, and a `ProductsView` that lists some sample products. Show the stock on the right. When the stock is below the **Low stock warning** level from Settings, show it in red with the word **Low**.",
      hint: "Read the same setting with `@AppStorage(\"lowStockLevel\") private var lowStockLevel = 5.0`. Compare with `Double(product.stock) < lowStockLevel`. In `MenuPageView`, use a `switch page` and show `ProductsView()` for `.products`.",
      solution: `import SwiftUI

struct Product: Identifiable {
    let id = UUID()
    let name: String
    let stock: Int
}

struct ProductsView: View {
    @AppStorage("lowStockLevel") private var lowStockLevel = 5.0

    private let products = [
        Product(name: "Ceramic mug", stock: 24),
        Product(name: "Linen tote bag", stock: 3),
        Product(name: "Scented candle", stock: 11),
        Product(name: "Plant pot", stock: 2)
    ]

    var body: some View {
        List(products) { product in
            let isLow = Double(product.stock) < lowStockLevel
            HStack {
                Text(product.name)
                Spacer()
                Text(isLow ? "Low: \\(product.stock)" : "\\(product.stock) in stock")
                    .foregroundStyle(isLow ? .red : .secondary)
                    .monospacedDigit()
            }
        }
        .navigationTitle("Products")
    }
}

#Preview {
    NavigationStack {
        ProductsView()
    }
}`,
      check: "ios",
      explain: "Two views can use `@AppStorage` with the same key. When you move the slider in Settings, the Products page updates too, because both read the same value from `UserDefaults`."
    },
    {
      t: "exercise",
      title: "Make the daily summary work",
      prompt: "The **Daily summary** toggle is saved, but it does nothing yet. When the user turns it on, schedule a notification that repeats every day at 6 PM with the title *Today at Corner Shop*. When they turn it off, remove it.",
      hint: "Use `.onChange(of: dailySummary) { _, isOn in ... }`. A `UNCalendarNotificationTrigger(dateMatching: DateComponents(hour: 18), repeats: true)` fires every day at 18:00. Give the request a fixed identifier, so you can remove it later.",
      solution: `import SwiftUI
import UserNotifications

enum DailySummary {
    static let id = "daily-summary"

    static func update(isOn: Bool) async {
        let center = UNUserNotificationCenter.current()
        guard isOn else {
            center.removePendingNotificationRequests(withIdentifiers: [id])
            return
        }
        guard (try? await center.requestAuthorization(options: [.alert, .sound])) == true else { return }

        let content = UNMutableNotificationContent()
        content.title = "Today at Corner Shop"
        content.body = "Open the app to see today's sales and new orders."

        let trigger = UNCalendarNotificationTrigger(dateMatching: DateComponents(hour: 18), repeats: true)
        let request = UNNotificationRequest(identifier: id, content: content, trigger: trigger)
        try? await center.add(request)
    }
}

struct SummarySetting: View {
    @AppStorage("dailySummary") private var dailySummary = false

    var body: some View {
        Form {
            Toggle("Daily summary", isOn: $dailySummary)
                .onChange(of: dailySummary) { _, isOn in
                    Task { await DailySummary.update(isOn: isOn) }
                }
        }
    }
}

#Preview {
    SummarySetting()
}`,
      check: "ios",
      explain: "Adding a request with an identifier that already exists replaces the old one, so turning the toggle on twice never makes two daily notifications. In the real app, put the `.onChange` on the toggle in `SettingsView`."
    },
    {
      t: "quiz",
      q: "Why does `Order` conform to `Hashable` in this app?",
      options: [
        "So `NavigationLink(value:)` and `.navigationDestination(for:)` can use it",
        "So Swift Charts can draw it",
        "So `@Observable` can watch it for changes",
        "So it can be saved with `@AppStorage`"
      ],
      answer: 0,
      why: "Navigation values must be `Hashable`. SwiftUI uses the hash to tell screens apart and to match each value with its destination. Charts and `@Observable` do not need it."
    }
  ]
});
})();
