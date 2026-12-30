# Writing pages for Expo to SwiftUI

A study site that teaches **SwiftUI to a React Native / Expo developer**. Every topic shows the React Native code they know next to the SwiftUI code that does the same job, plus an iPhone preview drawn in HTML/CSS.

Read `content/switch.js` first. It is the model page. Match its depth, tone and structure.

## The reader

- Builds apps with React Native and Expo every day (expo-router, hooks, StyleSheet, FlatList, Reanimated, expo-notifications, EAS). Knows TypeScript well.
- New to Swift and SwiftUI.
- English is their second language. **Write plain, short sentences.** One idea per sentence. No idioms, no jokes, no slang, no clever phrasing. Explain every new word the first time (for example "A binding is a two-way connection to a piece of state").
- Use "you". Be direct and warm. Never say "simply", "just", "easy" or "obviously".
- No em dashes (—) anywhere in prose. The checker rejects them. Use a full stop or a comma instead.
- British or American spelling is fine, but be consistent inside a page.

## Files

- Each writer owns one file in `content/`. Only edit your own file.
- A file calls `GUIDE.add({...})` once per page. Pages are sorted by `section`, then `order`.
- Pages link to each other with `[text](#page-id)`. The full page list is at the bottom of this file. Linking to a page another writer is still writing is fine.

## Page fields

```js
GUIDE.add({
  id: "flatlist",                 // URL hash. lowercase-with-hyphens. Must be unique.
  section: "lists",               // start | swift | basics | state | inputs | lists | patterns | navigation | device | ship | reference
  order: 2,                       // position inside the section (given to you in your brief)
  title: "FlatList → List",       // shown as the H1. Use the arrow form "RN thing → SwiftUI thing" for component pages.
  navTitle: "FlatList → List",    // optional shorter title for the menu
  rn: ["FlatList", "keyExtractor"],   // React Native names this page replaces (chips + search)
  swift: ["List", "ForEach", "Identifiable"], // SwiftUI names it teaches (chips + search)
  summary: "One or two plain sentences: what this page teaches.",
  minutes: 14,                    // honest reading + typing time
  blocks: [ ... ]                 // see below
});
```

## Blocks

Inline text in any text field supports: `` `code` ``, `**bold**`, `*italic*`, `[link](#page-id)` and `[link](https://...)`. In `p`, `tip`, `warn`, `rn`, `prompt`, `hint`, `explain`: a blank line (`\n\n`) starts a new paragraph.

| type | fields | use it for |
|---|---|---|
| `h` | `text` | A section heading (H2). Goes into the "On this page" menu. Every page needs at least 4. |
| `h3` | `text` | A smaller heading inside a section. |
| `p` | `text` | Paragraphs. |
| `list` / `steps` | `items: [string]` | Bullets / numbered steps. |
| `tip` | `title?`, `text` | Good practice or a shortcut. |
| `warn` | `title?`, `text` | A common mistake or trap. |
| `rn` | `title?`, `text` | "Coming from React Native": what is different from their habit. Use these often. |
| `compare` | `title?`, `rn`, `swift`, `check`, `rnFile?`, `swiftFile?`, `rnLang?`, `note?`, `ctx?`, `why?`, `legacy?` | **The core block.** React Native code on the left, SwiftUI on the right. `rnLang` defaults to `"tsx"`. |
| `code` | `code`, `lang` (default `"swift"`), `check` (Swift only), `file?`, `label?`, `note?`, `output?`, `ctx?`, `why?`, `expect?`, `legacy?` | A single code block. `lang` can be `swift`, `tsx`, `ts`, `bash`, `json`, `xml`, `plist`, `text`. |
| `preview` | `html`, `frame?` (`"phone"` default or `"bare"`), `height?` (phone screen height in points, default 760), `caption?`, `screen?` (`"lock"`), `plain?` | An iPhone (or a bare iOS panel) drawn in HTML/CSS. Put one after most compares that draw UI. |
| `map` | `title?`, `rows: [[rn, swiftui, note]]` | The "prop by prop" table. Every component page ends its teaching with one. |
| `table` | `title?`, `head: [..]`, `rows: [[..]]` | Any other table. |
| `exercise` | `title`, `prompt`, `hint?`, `solution`, `check`, `explain?`, `lang?` | "Try it". 1 or 2 per page, near the end. The solution must compile. |
| `quiz` | `q`, `options: [..]`, `answer` (index), `why` | Quick check. 1 or 2 per page, at the end. |

## Swift checks (every Swift snippet is compiled)

Run `node tools/check.js content/<your-file>.js` (add a page id to check one page). It compiles each Swift block with the same settings as a **new Xcode 27 iOS app**: Swift 5 language mode, default actor isolation `MainActor`, approachable concurrency, iOS 27 SDK. Fix every error it reports.

Set `check` on every Swift block:

- `"ios"`: a complete Swift file. `import SwiftUI` is added if the code has no `import` line. Use this for most code. Include `#Preview { ... }` in the main examples, like a real file.
- `"view"`: a fragment that is the inside of a `body`. It is wrapped like this:
  ```swift
  import SwiftUI
  struct __Snippet: View {
  <ctx goes here, for example "    @State private var name = \"\"">
      var body: some View {
  <your code>
      }
  }
  ```
  Indent fragment code by 8 spaces so it reads well. Use `ctx` for any `@State` the fragment needs.
- `"run"`: plain Swift (no SwiftUI) that is compiled and run on the Mac. If you give `output`, the program's printed output must match it exactly. Use this for the Swift language pages and for logic examples.
- `"error"`: code that must **fail** to compile, to show a compiler error on purpose. Give `expect` with a piece of the error message.
- `"none"`: not compiled. Only when it truly cannot be (Expo module code that needs `ExpoModulesCore`, an `Info.plist` snippet, a line of pseudo-code, code that needs an app delegate with entitlements). You must give `why`.

The checker also rejects soft-deprecated APIs that the compiler does not warn about. Use the modern API:
`NavigationStack` (not `NavigationView`), `.foregroundStyle` (not `.foregroundColor`), `.clipShape(.rect(cornerRadius:))` (not `.cornerRadius`), `@Observable` + `@State`/`@Environment`/`@Bindable` (not `ObservableObject`/`@Published`/`@StateObject`/`@ObservedObject`/`@EnvironmentObject`), `Tab("Title", systemImage:) { }` inside `TabView` (not `.tabItem`), `.navigationTitle`, `.toolbar`, `NavigationLink(value:)` + `.navigationDestination`, `.tint`, `#Preview`, `.ignoresSafeArea`, `.confirmationDialog`, the modern `.alert("Title", isPresented:)`, `.textInputAutocapitalization`, `.task` (not `.onAppear { Task { } }`), and the two-parameter `.onChange(of:) { old, new in }`. If a block must show an old API on purpose (for example "you will see this in old tutorials"), set `legacy: true` on that block.

Other Swift rules:
- Write idiomatic, current SwiftUI (iOS 17+ APIs are fine; iOS 26/27 APIs like `.glassEffect()` or `.buttonStyle(.glass)` are fine if they compile, and you should say they need iOS 26+).
- 4-space indentation, no tabs.
- Keep examples realistic but short: a weather row, a profile card, a shopping list, a settings screen, an order tracker. Generic topics only. Never mention any real company.
- Every type name used across separate blocks must be defined inside that block (each block is compiled on its own).

## React Native code (left side)

Not compiled, so be careful. Write correct, current Expo / React Native code: function components, hooks, TypeScript, `StyleSheet.create`, expo-router (`Stack`, `Tabs`, `Link`, `router.push`, `useLocalSearchParams`), `expo-image`, `expo-notifications`, `expo-secure-store`, `@react-native-async-storage/async-storage`, `react-native-reanimated`, `@gorhom/bottom-sheet`, `expo-haptics` and so on. Keep the RN side the same length as the Swift side where you can: trim imports and styles with a comment like `// ...styles` if they are not the point.

## iPhone previews (HTML/CSS kit)

A preview should show what the SwiftUI code on the page draws, as closely as the kit allows. Use the iOS kit classes below; the checker rejects unknown classes. Small inline `style` attributes are fine for one-off sizes, gaps and colours (for example `style="--gap:12px"`, `style="height:140px"`, `style="--img:linear-gradient(...)"`). Do not write `<script>`, `on*=` attributes or external URLs.

The phone frame (status bar, Dynamic Island, home bar) is added for you. Your `html` is the screen content under the status bar. The screen is 390 points wide. Sizes are iOS points, so use real iOS sizes (17px body text, 44px tap targets, 16px side margins).

**Frames.** `frame: "phone"` for whole screens. `frame: "bare"` for one control or a small group (it draws a rounded iOS panel). `plain: true` makes the background white/black instead of grouped grey. `screen: "lock"` draws a lock screen wallpaper with white text (for notifications).

**Text:** `t-large-title`, `t-title`, `t-title2`, `t-title3`, `t-headline`, `t-body`, `t-callout`, `t-subheadline`, `t-footnote`, `t-caption`, `t-caption2`; weights `bold`, `semibold`, `medium`, `italic`, `mono`, `rounded-font`; colours `secondary`, `tertiary`, `c-blue`, `c-green`, `c-red`, `c-orange`, `c-purple`, `c-pink`, `c-teal`, `c-indigo`, `c-yellow`, `c-gray`, `c-white`; `center`, `lines-1`, `lines-2`.

**Backgrounds:** `bg-blue`, `bg-green`, `bg-red`, `bg-orange`, `bg-purple`, `bg-pink`, `bg-teal`, `bg-indigo`, `bg-yellow`, `bg-gray`, `bg-mint`, `bg-card` (row/card colour), `bg-fill` (light grey fill).

**Layout:** `vstack` (centred by default; add `leading`, `trailing` or `stretch`), `hstack` (add `top`, `bottom` or `baseline`), `zstack`, `spacer`, `divider`, `vdivider`, `grow`, `fill-w`, `pad`, `pad-h`, `pad-v`, `pad-sm`, `pad-lg`, `box` (a coloured demo box, use with a `bg-*`), `frame-dbg` (dashed red outline to show a frame). Gap: `style="--gap:12px"`. `ios-grid` with `style="--cols:3"`. `ios-hscroll` for a horizontal scroller.

**Navigation bar:** `<div class="ios-nav"><div class="bar"><div class="lead">…</div><div class="title">Inline title</div><div class="trail">…</div></div><div class="large">Large Title</div></div>`. Use only the parts you need. `navbtn` for blue bar buttons (`<button class="navbtn"><i class="sym" data-s="chevron.left"></i>Back</button>`), `glass-btn` for round iOS 26 toolbar buttons.

**Lists and forms (inset grouped):**
```html
<div class="ios-list">
  <div class="ios-header">Section title</div>
  <div class="ios-group">
    <div class="ios-row"><span class="label">Name</span><span class="value">Ada</span></div>
    <button class="ios-row"><span class="label">Account</span><i class="sym chev" data-s="chevron.right"></i></button>
    <div class="ios-row has-icon"><span class="ios-icon bg-orange"><i class="sym" data-s="bell"></i></span><span class="label">Notifications</span></div>
  </div>
  <div class="ios-footer">Footer text.</div>
</div>
```
Row extras: `<span class="sub">` inside `label` for a subtitle line, `ios-row destructive`, `ios-row action` (blue text), `ios-row center`. `has-icon` moves the separator to start after a 30pt icon. `ios-group r10` gives smaller corners. For a plain list (`.listStyle(.plain)`) wrap rows in `<div class="ios-plain">` instead of `ios-list`/`ios-group`. Swipe actions: `<div class="swipe-row"><div class="ios-row">…</div><div class="swipe-actions"><span class="bg-orange">Flag</span><span class="bg-red">Delete</span></div></div>`.

**Controls:** `ios-toggle` (`<button class="ios-toggle" role="switch" aria-checked="true" aria-label="…"></button>`, add `tint-blue`), `ios-slider` (`<input type="range" class="ios-slider" min="0" max="100" value="40">`), `ios-stepper` (two buttons inside), `ios-seg` (segmented: buttons with `aria-pressed="true"` on the selected one), `ios-menu-picker` (`Value <i class="sym" data-s="chevron.up"></i>`... use `chevron.down`), `ios-wheel` (children divs, one with class `sel`), `ios-date` (spans), `ios-field` (an `<input>`, add `rounded` or `filled`; also works on `<textarea>`), `ios-search` (a div with an icon and an `<input>`), `ios-check` (+ `on`) for checkboxes, `ios-progress` (spinner, add `lg`), `ios-progress-bar` (`<div class="ios-progress-bar" style="--p:60%"><i></i></div>`), `ios-gauge` (`style="--p:.7" data-label="70%"`), `ios-badge`, `ios-pill` (+ `blue`, `green`, `orange`, `red`), `ios-label` (icon + text, like `Label`).

**Buttons:** `ios-btn` (plain blue text), add `bordered`, `prominent`, `glass`, `gray`, `destructive`, `large`, `full`, `small`, `disabled`. `icon-btn` (round grey icon button), `fab` (floating action button, positioned bottom right), `pressable` (any element that shrinks a little when pressed).

**Images and icons:** photos are stood in by gradients: `<div class="ios-img img-sky wide"></div>` with `img-sky`, `img-sunset`, `img-forest`, `img-ocean`, `img-dusk`, `img-sand`, `img-night`, `img-food`; shape `square`, `wide`, `tall`, `round`, `r0`; add `mountains` for a photo-like silhouette. Avatars: `ios-avatar` (+ `sm`, `lg`, `xl`) with initials inside. App icons: `ios-appicon` (+ `sm`, `lg`). Icons: `<i class="sym" data-s="house"></i>`. Names match SF Symbols (`Image(systemName:)`); add `.fill` for filled (`heart.fill`). Sizes `sm`, `lg`, `xl`; weights `thin`, `heavy`. The icon list is in `icons.js`.

**Cards, dashboards, states:** `ios-card` (+ `flat`, `p0`, `r12`, `outline`, `tint` with `style="--tint:var(--ios-purple)"`), `ios-stat` with children `k` (label), `v` (big value), `d` (delta, use `c-green` / `c-red`), `ios-bars` with `<i style="--v:.6"></i>` children (+ `dim`, or `style="--c:var(--ios-green)"`), `ios-axis` with spans, `ios-spark` (an inline `<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path class="area" d="…"/><path d="…"/></svg>`), `skeleton` (+ `line`, `block`) for loading placeholders, `ios-empty` (empty state: an icon, a `<b>` title and a line of text).

**Accordion:** `<details class="ios-disclosure"><summary class="ios-row"><span class="label">Shipping</span><i class="sym disc" data-s="chevron.right"></i></summary><div class="disc-body">Text…</div></details>`. Put several inside an `ios-group`.

**Tab bar:** `<div class="ios-tabbar"><button data-tab="home" aria-selected="true"><i class="sym" data-s="house.fill"></i>Home</button>…</div>` with panes `<div data-pane="home">…</div><div data-pane="search" hidden>…</div>`. Give panes the class `with-tabbar` so content clears the bar. A badge: `<span class="ios-badge">3</span>` inside a tab button.

**Navigation push:** wrap screens in `ios-screen` divs: `<div class="ios-screen" data-screen="list">…<button class="ios-row" data-go="detail">…</button></div><div class="ios-screen" data-screen="detail">…<button class="navbtn" data-go="back">…</button></div>`. The first screen shows first; `data-go="id"` pushes, `data-go="back"` pops, `data-go="root"` pops to the first.

**Layers (sheets, alerts, dialogs, drawers, notifications, toasts, splash):** a layer is `<div class="ios-layer KIND" data-layer="name">PANEL</div>`. Add `open` to the class list to show it from the start. Any element with `data-open="name"` opens it; `data-close` closes the layer it is inside (or `data-close="name"`). Tapping the dimmed background closes sheets, alerts, dialogs and drawers. Add `data-autoclose="1500"` to close it after 1.5 s (good for splash screens and toasts).
- `sheet` with `<div class="ios-sheet medium"><div class="grabber"></div>…</div>` (`small`, `medium`, `large`)
- `cover` with `<div class="ios-cover">…</div>` (full-screen cover)
- `alert` with `<div class="ios-alert"><div class="a-title">Delete photo?</div><div class="a-msg">…</div><div class="a-actions"><button data-close>Cancel</button><button class="destructive" data-close>Delete</button></div></div>` (`a-actions stacked`, button `primary`)
- `dialog` with `<div class="ios-dialog"><div class="d-group"><div class="d-title">…</div><button class="destructive" data-close>Delete</button></div><div class="d-group"><button class="cancel" data-close>Cancel</button></div></div>`
- `drawer` with `<div class="ios-drawer"><button class="d-item on"><i class="sym" data-s="house"></i>Home</button>…</div>`
- `notif` with `<div class="ios-notif"><div class="ios-appicon sm">…</div><div><div class="n-title">…</div><div class="n-body">…</div></div><span class="n-time">now</span></div>`
- `toast` with `<div class="ios-toast"><i class="sym" data-s="checkmark.circle"></i>Saved</div>`
- `splash` with `<div class="ios-splash" style="--splash:var(--ios-indigo)">…</div>`
- Lock screen (with `screen: "lock"`): `<div class="lock-clock"><div class="date">Tuesday 9 June</div><div class="time">9:41</div></div><div class="lock-stack"><div class="ios-notif">…</div></div>`

**Live behaviour hooks (no JavaScript needed):**
- `data-bind="key"` on a toggle, slider, text input or `ios-seg` writes its value into every `[data-out="key"]` element. `data-empty="…"` on the output shows text when the input is empty. Sliders: `data-suffix="%"`. Toggles: `data-on`/`data-off` set the words (default On/Off).
- `data-show="key"` / `data-hide="key"` show or hide an element when the toggle `key` is on.
- `data-case="key:Value"` shows an element only when the segmented control `key` has that value.
- `data-inc="key"` / `data-dec="key"` (with optional `data-step`) add to or subtract from the number in `[data-out="key"]` (`data-min`/`data-max` on the output).
- `data-swap="A|B"` swaps a button's text (or the text of a child with `data-swap-label`) each tap; `data-swap-class="classA|classB"` swaps classes too.
- `data-check` on a row toggles the `ios-check` inside it.
- `data-tab`, `data-pane`, `data-go`, `data-open`, `data-close` as above.

Make previews interactive when the page is about interaction (toggles, sliders, tabs, sheets, drawers, accordions, navigation, notifications). A preview should never claim to show something the code does not do.

## Page recipe

1. **First `h` + `p`:** what the RN thing is, what the SwiftUI thing is, the one big difference.
2. **Basic `compare`** (RN left, Swift right, both complete and runnable), then a **`preview`**, then an **`rn`** callout explaining the mental shift.
3. **3 to 6 more sections**, each teaching one real need (styling, a common variation, events, performance, accessibility, a realistic screen). Each with a `compare` or `code`, and a `preview` where it draws UI.
4. A **`map`** table: every RN prop or API → the SwiftUI way, with a note.
5. One or two **`warn`** blocks for common traps.
6. **`exercise`** (1 or 2), then **`quiz`** (1 or 2).

Aim for 5 to 8 `h` sections, 4 to 10 code blocks (most of them `compare`), 2 to 4 previews per UI page. Pages on Swift basics, architecture, release and tooling need fewer previews and more `code` / `table` blocks.

Accuracy matters more than length. If you are not sure an API exists or behaves a certain way, compile it or leave it out. For things that cannot be compiled (Info.plist keys, Xcode menus, App Store steps), only state what you are sure about.

## Definition of done

- `node tools/check.js content/<your-file>.js` prints `OK` with no errors. Warnings about links to pages that do not exist yet are fine.
- Every page in your brief exists, follows the recipe and the voice rules.
- You did not edit any other file.

## Swift language pages

The `swift` section teaches the Swift programming language from zero, before any SwiftUI. On these pages the left side is **TypeScript**, not React Native: set `rnLang: "ts"` on each `compare` (the pane is then labelled TypeScript). Use `check: "run"` with an exact `output` for almost every Swift block, so the reader sees what the code prints. Use `check: "error"` with `expect` to show the compiler stopping a mistake (for example adding an `Int` to a `Double`, or using an optional without unwrapping). No previews are needed on these pages; use `table` and `map` blocks instead (for `map` on these pages, the "React Native" column holds the TypeScript way). Each Swift page still needs exercises (with `check: "run"` and `output`) and quizzes.

## All pages (id: title, writer file)

start: `setup` (1) Xcode, Simulator & your first app (start.js)
swift: `swift-basics` (1) Variables, constants & types · `swift-control-flow` (2) Operators & control flow · `swift-functions` (3) Functions & closures · `swift-collections` (4) Arrays, dictionaries & sets (start.js) · `swift-optionals` (5) Optionals · `swift-structs` (6) Structs, classes & extensions · `swift-enums` (7) Enums & pattern matching · `swift-protocols` (8) Protocols & generics · `swift-async` (9) Errors & async/await (swift.js)
basics: `view` (1) View → stacks · `text` (2) Text · `styling` (3) StyleSheet → modifiers · `images` (4) Images & icons · `buttons` (5) Pressable → Button (all basics.js)
state: `state` (1) useState → @State · `shared-state` (2) Context & stores → @Observable · `effects` (3) useEffect → .task & .onChange (state.js)
inputs: `text-input` (1) TextInput → TextField (state.js) · `switch` (2) Switch → Toggle (switch.js, done) · `slider` (3) Slider & Stepper · `pickers` (4) Pickers & dates · `forms` (5) Building a form (inputs.js)
lists: `scrollview` (1) ScrollView · `flatlist` (2) FlatList → List · `sectionlist` (3) SectionList & grids (inputs.js)
patterns: `cards` (1) Card design · `accordion` (2) Accordion → DisclosureGroup · `dashboard` (3) Dashboard screen · `modals` (4) Modals, sheets & alerts · `loading` (5) Loading, empty & error states · `splash` (6) Splash screen (patterns.js)
navigation: `stack` (1) Stack navigation · `tabs` (2) Bottom tabs → TabView · `drawer` (3) Side drawer · `deep-links` (4) Deep links (navigation.js)
device: `networking` (1) fetch → URLSession (navigation.js) · `storage` (2) AsyncStorage, SecureStore & SwiftData · `notifications` (3) Notifications · `device-apis` (4) Camera, photos, location & haptics · `animations` (5) Animations & gestures (device.js)
ship: `architecture` (1) Project structure · `debugging` (2) Debugging & testing · `release` (3) Build & release · `expo-native` (4) SwiftUI inside Expo (ship.js)
reference: `cheatsheet` (1) Cheat sheet · `project-todo` (2) Project: Todo app · `project-dashboard` (3) Project: Dashboard app (reference.js)
