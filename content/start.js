GUIDE.add({
  id: "setup",
  section: "start",
  order: 1,
  title: "Xcode, Simulator & your first app",
  navTitle: "Xcode & your first app",
  rn: ["Expo Go", "development build", "Metro", "Fast Refresh", "app.json", "npx expo run:ios"],
  swift: ["Xcode", "Simulator", "#Preview", "@main", "WindowGroup", "Info.plist"],
  summary: "Install Xcode 27, create a new SwiftUI app and learn what each file does compared to an Expo project. Then run the app in the Simulator, in the preview canvas and on your own iPhone.",
  minutes: 25,
  blocks: [
    { t: "h", text: "The tools, compared to Expo" },
    { t: "p", text: "In Expo you use several tools together: a code editor, the Expo CLI, the Metro bundler, Expo Go or a development build, and the iOS Simulator.\n\nFor a SwiftUI app, one app does almost all of this: **Xcode**. Xcode is Apple's IDE (integrated development environment). It has the code editor, the Swift compiler, the preview canvas, the debugger and the tools to send your app to the App Store. It also installs the **Simulator**, the same iPhone simulator that Expo opens when you press `i`." },
    {
      t: "table",
      title: "Expo tools and their Xcode equivalents",
      head: ["In Expo", "In Xcode", "What is different"],
      rows: [
        ["Expo Go", "No equivalent", "Expo Go is a ready-made app that loads your JavaScript. A SwiftUI app is compiled into its own app, so there is no host app."],
        ["Development build (`npx expo run:ios`)", "Build and run with **⌘R**", "`npx expo run:ios` already uses Xcode's tools to build the native part. Now you build everything this way."],
        ["Metro bundler", "The Swift compiler and Xcode's build system", "No server runs while you work. Xcode compiles your code into an app before the app starts."],
        ["Fast Refresh", "The preview canvas (`#Preview`)", "A preview redraws one screen while you type. To see the whole app, you build and run again."],
        ["iOS Simulator", "The same Simulator app", "Xcode installs it. You choose which iPhone model to run."],
        ["Red error screen and LogBox", "Errors and warnings in the editor", "Most mistakes appear when you build, before the app runs."],
        ["`console.log` in the terminal", "`print` in Xcode's debug console", "The console is at the bottom of the Xcode window."],
        ["EAS Build and EAS Submit", "Product > Archive, then App Store Connect", "See [Build & release](#release)."]
      ]
    },
    { t: "rn", title: "No JavaScript at runtime", text: "In Expo, your code is JavaScript. It runs inside a JavaScript engine (Hermes) on the phone, and Metro can send new code at any time.\n\nSwift is different. The compiler turns your code into machine code for the iPhone's processor before the app starts. That is why there is no bundler and no reload. It is also why the compiler can catch so many mistakes before you run the app." },

    { t: "h", text: "Install Xcode 27" },
    {
      t: "steps",
      items: [
        "Open the **App Store** app on your Mac, search for **Xcode** and click **Get**. Xcode and its simulators need tens of gigabytes of disk space, so free some space first.",
        "Open Xcode from the **Applications** folder. The first time, it asks you to accept the license and to install extra components. Your Mac asks for your password to do this.",
        "Xcode asks which platforms you want. Keep **iOS** selected. Xcode then downloads the iOS Simulator runtime. You can add other platforms later in **Xcode > Settings > Components**.",
        "Open Terminal and check that the command line tools point to this Xcode (see the commands below)."
      ]
    },
    {
      t: "code",
      lang: "bash",
      label: "Terminal",
      code: `# Which Xcode do command line tools use?
xcode-select -p
# /Applications/Xcode.app/Contents/Developer

# Which version is it?
xcodebuild -version
# Xcode 27.x

# If xcode-select printed a different path, point it to Xcode:
sudo xcode-select -s /Applications/Xcode.app`
    },
    { t: "tip", title: "You may already have it", text: "If you ran `npx expo run:ios` or an EAS local build on this Mac, Xcode is already installed. Check the version in **Xcode > About Xcode**. This guide uses Xcode 27 and the iOS 27 SDK. An SDK (software development kit) is the set of Apple frameworks your code is built against." },

    { t: "h", text: "Create your first project" },
    {
      t: "steps",
      items: [
        "Open Xcode. In the welcome window, click **Create New Project…**. You can also use **File > New > Project…** (**⇧⌘N**).",
        "At the top of the template window, choose **iOS**. Select the **App** template and click **Next**.",
        "Fill in the options from the table below and click **Next**.",
        "Choose a folder for the project. Keep **Create Git repository on my Mac** checked if you want Git. Click **Create**."
      ]
    },
    {
      t: "table",
      title: "The new project options",
      head: ["Option", "What to choose", "The Expo idea"],
      rows: [
        ["Product Name", "`MyFirstApp`", "`name` in app.json"],
        ["Team", "None for now. You add your Personal Team later.", "The Apple team in your EAS credentials"],
        ["Organization Identifier", "A reverse domain, for example `com.yourname`", "The first part of `ios.bundleIdentifier`"],
        ["Bundle Identifier", "Filled in for you: `com.yourname.MyFirstApp`", "`ios.bundleIdentifier`"],
        ["Interface", "**SwiftUI**", "Your UI layer (React Native)"],
        ["Language", "**Swift**", "TypeScript"],
        ["Testing System", "Keep the default", "Jest"],
        ["Storage", "**None**", "AsyncStorage or SQLite. See [Storage](#storage)."]
      ]
    },
    { t: "warn", title: "Interface must be SwiftUI", text: "If you choose **Storyboard**, you get a UIKit project. UIKit is the older way to build iOS screens, with view controllers. Everything in this guide uses SwiftUI." },

    { t: "h", text: "A tour of the files" },
    { t: "p", text: "Xcode opens the project. The column on the left is the **Project navigator** (**⌘1**). It lists your files, like the Explorer in VS Code. The folders you see there are real folders on disk.\n\nHere is what each part of the template does, next to the Expo file with the same job." },
    {
      t: "table",
      head: ["Xcode project", "Expo project", "What it does"],
      rows: [
        ["`MyFirstAppApp.swift`", "`app/_layout.tsx`, or `App.tsx` with `registerRootComponent`", "The entry point. It has `@main` and shows the first screen."],
        ["`ContentView.swift`", "`app/index.tsx`", "The first screen. In SwiftUI a screen, or any piece of UI, is called a *view*."],
        ["`Assets.xcassets`", "the `assets/` folder and `icon` in app.json", "Images, colors and the app icon."],
        ["Target settings (General, Signing & Capabilities, Info)", "`app.json` or `app.config.ts`", "Display name, version, bundle ID, permissions and capabilities."],
        ["Info.plist (generated when you build)", "`ios.infoPlist` in app.json", "Keys that iOS reads, such as permission messages."],
        ["`MyFirstApp.xcodeproj`", "`package.json` and the generated `ios/` folder", "The project file. It lists files, targets, settings and packages. You change it through Xcode, not by hand."],
        ["Swift packages (**File > Add Package Dependencies…**)", "`npm install` and `node_modules`", "Third-party code."]
      ]
    },
    { t: "rn", title: "There is no ios/ folder to hide", text: "With Expo prebuild, the `ios/` folder is generated from app.json, and you try not to edit it by hand. In a SwiftUI app, the Xcode project is the source of truth. You change settings directly in Xcode, and you commit the project to Git." },

    { t: "h3", text: "The app entry point" },
    { t: "p", text: "Open `MyFirstAppApp.swift`. Xcode adds the word \"App\" to your product name, so the name has \"App\" twice. This is normal." },
    {
      t: "compare",
      title: "The app entry point",
      rnFile: "app/_layout.tsx",
      swiftFile: "MyFirstAppApp.swift",
      rn: `// package.json has  "main": "expo-router/entry"
import { Stack } from "expo-router";

export default function RootLayout() {
  // Shows app/index.tsx as the first screen
  return <Stack />;
}`,
      swift: String.raw`import SwiftUI

@main
struct MyFirstAppApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}`,
      check: "ios",
      ctx: "struct ContentView: View { var body: some View { Text(\"Hello, world!\") } }",
      note: "`WindowGroup` has no navigation built in. You add a `NavigationStack` inside your views when you need a stack of screens. See [Stack navigation](#stack)."
    },
    {
      t: "list",
      items: [
        "`import SwiftUI` loads Apple's UI framework. It is like `import { View, Text } from \"react-native\"`, but you get the whole framework with one line.",
        "`@main` marks the entry point, the place where the app starts. Only one type in the app can have it. In Expo, the `\"main\"` field in package.json does this job.",
        "`struct MyFirstAppApp: App` creates a new type that follows the `App` protocol. A protocol is a list of things a type promises to have, like a TypeScript interface. See [Protocols & generics](#swift-protocols).",
        "`var body: some Scene` is the content of the app. A *scene* is a part of the app that the system shows, such as a window. `some Scene` means \"one kind of scene, and the compiler knows which\".",
        "`WindowGroup { ContentView() }` creates the app's window and puts `ContentView` inside it. On iPhone the window is the whole screen."
      ]
    },

    { t: "h3", text: "The first screen: ContentView" },
    { t: "p", text: "Now open `ContentView.swift`. This is the template screen. Here it is next to an Expo screen that draws the same thing." },
    {
      t: "compare",
      title: "The template screen",
      rnFile: "app/index.tsx",
      swiftFile: "ContentView.swift",
      rn: `import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

export default function Index() {
  return (
    <View style={styles.container}>
      <Ionicons name="globe-outline" size={28} color="#007AFF" />
      <Text>Hello, world!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8, padding: 16 },
});`,
      swift: String.raw`import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack {
            Image(systemName: "globe")
                .imageScale(.large)
                .foregroundStyle(.tint)
            Text("Hello, world!")
        }
        .padding()
    }
}

#Preview {
    ContentView()
}`,
      check: "ios",
      note: "SwiftUI centers the `VStack` on the screen by default. You do not need `flex: 1` or `justifyContent`."
    },
    {
      t: "preview",
      plain: true,
      height: 620,
      html: `<div class="vstack" style="height:100%;justify-content:center;--gap:8px"><i class="sym lg c-blue" data-s="globe"></i><span>Hello, world!</span></div>`,
      caption: "What the template draws: a globe symbol in the accent color (blue by default) and one line of text."
    },
    {
      t: "list",
      items: [
        "`struct ContentView: View` is a view. It is like a function component, but it is a *struct*: a type that holds data. See [Structs, classes & extensions](#swift-structs).",
        "`var body: some View` is what the view draws. It is like the JSX that your component returns.",
        "`VStack { ... }` stacks its children from top to bottom, like a `View` with `flexDirection: \"column\"`.",
        "`Image(systemName: \"globe\")` shows an icon from **SF Symbols**, Apple's built-in icon set. You do not need `@expo/vector-icons`.",
        "`.imageScale(.large)` and `.foregroundStyle(.tint)` are *modifiers*. A modifier is a method that returns a changed copy of the view. Modifiers replace `style` props. `.tint` is the app's accent color.",
        "`.padding()` adds the standard system padding on every side.",
        "`#Preview { ContentView() }` tells Xcode what to draw in the preview canvas. It is not part of the running app."
      ]
    },
    { t: "rn", title: "No StyleSheet, no flex by default", text: "In React Native every `View` is a flex column. In SwiftUI you choose the layout with the container: `VStack` (vertical), `HStack` (horizontal) or `ZStack` (layered). Styles are modifiers chained after the view, not objects in a `style` prop. See [View → stacks](#view) and [StyleSheet → modifiers](#styling)." },

    { t: "h3", text: "Assets and the app icon" },
    { t: "p", text: "`Assets.xcassets` is an *asset catalog*: a folder that Xcode manages for images, colors and icons. A new project has two items in it.\n\n**AppIcon** is the app icon. Drag one 1024 × 1024 pixel PNG into it, and Xcode makes every size the system needs. This replaces the `icon` field in app.json.\n\n**AccentColor** is the main color of your app. Buttons, links and `.tint` use it. If you leave it empty, the system blue is used.\n\nTo add an image, drag it into the asset catalog and give it a name. Then show it with `Image(\"name\")`, with no file extension. See [Images & icons](#images)." },

    { t: "h3", text: "Target settings and Info.plist" },
    { t: "p", text: "A *target* is one thing Xcode builds, such as your app or its tests. To see the app target's settings, click the blue project icon at the top of the Project navigator, then select your app under **TARGETS**. The tabs at the top (**General**, **Signing & Capabilities**, **Info**, **Build Settings** and more) hold what app.json holds in Expo." },
    {
      t: "table",
      head: ["app.json", "Where it lives in Xcode"],
      rows: [
        ["`name`", "General > Identity > **Display Name**"],
        ["`version`", "General > Identity > **Version**"],
        ["`ios.buildNumber`", "General > Identity > **Build**"],
        ["`ios.bundleIdentifier`", "General > Identity > **Bundle Identifier**"],
        ["`ios.supportsTablet`", "General > **Supported Destinations**"],
        ["the minimum iOS version (`expo-build-properties`)", "General > **Minimum Deployments**"],
        ["`icon`", "`Assets.xcassets` > **AppIcon**"],
        ["`ios.infoPlist`, for example `NSCameraUsageDescription`", "Info > **Custom iOS Target Properties**"],
        ["`ios.entitlements` and config plugins that add capabilities", "Signing & Capabilities > **+ Capability**"],
        ["`scheme` (for deep links)", "Info > **URL Types**. See [Deep links](#deep-links)."]
      ]
    },
    { t: "p", text: "**Info.plist** is a file of settings that iOS reads when it installs and opens your app. A new project does not show an Info.plist file in the navigator. Xcode creates it during the build, from the **Info** tab and your build settings. To add a key, hover over a row in the Info tab, click **+**, and choose a key such as **Privacy - Camera Usage Description**." },

    { t: "h", text: "Run the app in the Simulator" },
    {
      t: "steps",
      items: [
        "At the top of the Xcode window, find the **run destination** menu. It shows your app name and a device name. Click it and choose an iPhone simulator.",
        "Press **⌘R**, or click the **Run** button (the triangle). Xcode builds the app, opens the Simulator and starts the app.",
        "Change `\"Hello, world!\"` in `ContentView.swift` to another text. Press **⌘R** again. Xcode compiles only what changed, then starts the app again.",
        "Press **⌘.** to stop the app."
      ]
    },
    { t: "p", text: "The first build takes the longest. Later builds are faster because Xcode reuses the parts that did not change.\n\nWhen your code calls `print(\"Tapped\")`, the text appears in the **debug area** at the bottom of Xcode. Press **⇧⌘Y** to show or hide it. This is where your `console.log` output used to appear in the Metro terminal." },
    { t: "rn", title: "⌘R is a new build, not a reload", text: "In Expo, Metro sends new JavaScript and the app updates in about a second, often without losing state. In Xcode, **⌘R** compiles, installs and launches a new copy of the app, so the app starts from the beginning each time. For fast work on one screen, use the preview canvas instead." },

    { t: "h", text: "Previews: the closest thing to Fast Refresh" },
    { t: "p", text: "The `#Preview { ... }` block at the bottom of a file tells Xcode what to draw in the **canvas**, a panel next to your code. Open or close the canvas with **⌥⌘↩** (**Editor > Canvas**).\n\nWhen you type, the canvas updates after a moment. Xcode builds only what the preview needs, so this is much faster than running the whole app." },
    {
      t: "list",
      items: [
        "The preview is live. You can tap buttons, flip toggles and type in text fields inside the canvas.",
        "If the preview pauses, for example after a large change, click the refresh button in the canvas or press **⌥⌘P**.",
        "A file can have more than one `#Preview`. Give each one a name. Each preview shows as its own tab in the canvas.",
        "A preview draws one view by itself, with the data you give it. It is a good place to try long text, empty data and dark mode."
      ]
    },
    {
      t: "code",
      file: "GreetingView.swift",
      check: "ios",
      code: String.raw`import SwiftUI

struct GreetingView: View {
    var name: String

    var body: some View {
        Text("Hello, \(name)!")
            .font(.title)
    }
}

#Preview("Short name") {
    GreetingView(name: "Ada")
}

#Preview("Long name, dark") {
    GreetingView(name: "Maximilian Alexander")
        .preferredColorScheme(.dark)
}`,
      note: "`\\(name)` puts the value of `name` inside the string, like `${name}` in a template literal. You learn this in [Variables, constants & types](#swift-basics)."
    },
    { t: "rn", title: "Previews and Fast Refresh are not the same", text: "Fast Refresh changes the running app and tries to keep its state. A preview draws a single view outside the app, and it often starts that view again from its first state when you edit code.\n\nUse previews to build and check one screen at a time. Use **⌘R** when you need the whole app: navigation between screens, saved data, or real device features." },
    { t: "warn", title: "When the canvas shows an error", text: "A preview can only draw code that compiles. If the canvas shows an error, press **⌘B** to build. Fix the errors that Xcode shows in the editor, then refresh the preview." },

    { t: "h", text: "Run on your own iPhone for free" },
    { t: "p", text: "You do not need a paid developer account to run your app on your own iPhone. A free Apple ID gives you a **Personal Team**. Xcode uses it to sign the app. *Signing* attaches a certificate to the app, so the iPhone knows who made it." },
    {
      t: "steps",
      items: [
        "In Xcode, open **Xcode > Settings** (**⌘,**), go to **Accounts**, click **+** and sign in with your Apple ID.",
        "Select the app target and open **Signing & Capabilities**. Keep **Automatically manage signing** on. In **Team**, choose **Your Name (Personal Team)**.",
        "If Xcode says the bundle identifier is not available, change it to something unique, for example `com.yourname.myfirstapp.demo`.",
        "Connect your iPhone to the Mac with a cable. Unlock the phone and tap **Trust** when it asks about this computer.",
        "Turn on **Developer Mode** on the iPhone: **Settings > Privacy & Security > Developer Mode**. This switch appears after the phone has been connected to Xcode. The phone restarts and asks you to confirm.",
        "Choose your iPhone in the run destination menu and press **⌘R**.",
        "The first time, the iPhone may refuse to open the app because it does not trust your developer certificate yet. On the iPhone, open **Settings > General > VPN & Device Management**, tap your Apple ID under **Developer App**, and tap **Trust**. Then press **⌘R** again."
      ]
    },
    { t: "warn", title: "Limits of a free Personal Team", text: "An app signed with a free Personal Team stops opening after 7 days. Run it from Xcode again to renew it. Some capabilities, such as push notifications, need the paid Apple Developer Program. You also need the paid program for TestFlight and the App Store." },
    { t: "tip", title: "No cable after the first time", text: "After the first connection with a cable, Xcode can usually run the app on your iPhone over Wi-Fi when both are on the same network. **Window > Devices and Simulators** (**⇧⌘2**) shows your connected devices." },

    { t: "h", text: "Reading compiler errors" },
    { t: "p", text: "In JavaScript, many mistakes show up only when that line runs. You see the red error screen in the app. Swift checks your types when you build. If the code has an error, the build fails and the app does not start at all.\n\nHere is a common first mistake: adding a number to a string." },
    {
      t: "code",
      file: "ContentView.swift",
      check: "error",
      expect: "cannot convert value of type 'Int' to expected argument type 'String'",
      code: String.raw`import SwiftUI

struct ContentView: View {
    let count = 5

    var body: some View {
        Text("Count: " + count)
    }
}`,
      note: "Xcode shows: *Cannot convert value of type 'Int' to expected argument type 'String'*. Swift never turns a number into text for you."
    },
    {
      t: "list",
      items: [
        "A **red** icon on the line is an **error**. The build fails until you fix it.",
        "A **yellow** triangle is a **warning**. The app still builds, but read it. Warnings often point to real bugs.",
        "Click the icon to see the full message. Some errors offer a **Fix** button that changes the code for you.",
        "The **Issue navigator** in the left column lists every error and warning in the project. Press **⌘'** to jump to the next one."
      ]
    },
    {
      t: "code",
      file: "ContentView.swift",
      check: "ios",
      code: String.raw`import SwiftUI

struct ContentView: View {
    let count = 5

    var body: some View {
        Text("Count: \(count)")
    }
}`,
      note: "The fix: put the number inside the string with `\\(count)`."
    },
    { t: "tip", title: "Fix the first error first", text: "One mistake can cause several errors further down the file. Fix the first error, build again with **⌘B**, and look at what is left." },
    { t: "warn", title: "\"Unable to type-check this expression\"", text: "In a long `body` you may see: *The compiler is unable to type-check this expression in reasonable time*. This usually means there is a small mistake somewhere in a large view. Move parts of the view into smaller views. The real error message then appears." },
    { t: "p", text: "Some mistakes can only happen while the app runs, for example reading item 10 of a list that has 3 items. Then Xcode pauses the app, highlights the line in the editor, and prints a message such as `Fatal error: Index out of range` in the console. This is the Xcode version of the red screen. Press **⌘.** to stop the app." },
    {
      t: "table",
      title: "Where problems show up",
      head: ["Problem", "In Expo", "In Xcode"],
      rows: [
        ["Type mistake", "A red underline from TypeScript. The app may still run.", "A red error. The build fails and the app does not start."],
        ["Crash while running", "Red screen with a JavaScript stack trace", "Xcode pauses on the line and prints the message in the console"],
        ["Warning", "Yellow LogBox message in the app", "Yellow triangle in the editor when you build"],
        ["Your own log line", "`console.log` in the terminal", "`print` in the debug area (**⇧⌘Y**)"]
      ]
    },

    { t: "h", text: "Useful Xcode shortcuts" },
    { t: "p", text: "In macOS menus, ⌘ is Command, ⇧ is Shift, ⌥ is Option and ⌃ is Control. ↩ is the Return key." },
    {
      t: "table",
      title: "Xcode",
      head: ["Shortcut", "What it does", "Your old habit"],
      rows: [
        ["**⌘R**", "Build and run", "`npx expo run:ios`"],
        ["**⌘.**", "Stop the running app", "Ctrl+C in the terminal"],
        ["**⌘B**", "Build only, to find errors", "`tsc --noEmit`"],
        ["**⇧⌘K**", "Clean the build folder (when builds act strangely)", "`npx expo start --clear`"],
        ["**⌘U**", "Run the tests", "`npm test`"],
        ["**⌥⌘↩**", "Show or hide the preview canvas", "Fast Refresh"],
        ["**⌥⌘P**", "Refresh the preview", "Reload (`r` in the Expo CLI)"],
        ["**⇧⌘O**", "Open Quickly: find a file or type by name", "⌘P in VS Code"],
        ["**⇧⌘F**", "Find in the whole project", "⇧⌘F in VS Code"],
        ["**⌘1**", "Show the Project navigator (your files)", "The Explorer"],
        ["**⌘0** / **⌥⌘0**", "Hide or show the left navigator / the right inspector", "⌘B in VS Code"],
        ["**⇧⌘Y**", "Hide or show the debug area and console", "The Metro terminal"],
        ["**⌘/**", "Comment or uncomment the selected lines", "⌘/"],
        ["**⌃I**", "Fix the indentation of the selected lines", "Format Document"],
        ["**⌃⌘E**", "Rename a name everywhere in its scope", "F2 (Rename Symbol)"],
        ["**⌃⌘J**", "Jump to the definition", "F12"],
        ["**⌥**-click a name", "Show its documentation (Quick Help)", "Hover"],
        ["**⇧⌘L**", "Open the Library of views, modifiers and SF Symbols", "Searching the docs"],
        ["**⌘'**", "Jump to the next error or warning", "F8"]
      ]
    },
    {
      t: "table",
      title: "Simulator",
      head: ["Shortcut", "What it does"],
      rows: [
        ["**⇧⌘H**", "Go to the Home Screen"],
        ["**⌘←** / **⌘→**", "Rotate the device left or right"],
        ["**⇧⌘A**", "Switch between light and dark appearance"],
        ["**⌘K**", "Show or hide the on-screen keyboard"],
        ["**⌃⌘Z**", "Shake gesture (in Expo this opened the developer menu)"],
        ["**⌘S**", "Save a screenshot to the desktop"]
      ]
    },

    { t: "h", text: "Try plain Swift without an app" },
    { t: "p", text: "The next pages teach the Swift language itself, before any SwiftUI. You can run those examples without making an app. There are three ways." },
    {
      t: "list",
      items: [
        "**A Playground.** Choose **File > New > Playground…** (**⌥⇧⌘N**) and pick **Blank**. Type Swift code and press **⇧⌘↩** to run it. Xcode shows the value of each line on the right.",
        "**The `#Playground` macro** (Xcode 26 and later). In any Swift file of your project, add `import Playgrounds` and write your code inside `#Playground { }`. The canvas shows the results, like it shows a preview.",
        "**Terminal.** Save the code in a file such as `hello.swift` and run `swift hello.swift`. For an interactive prompt, run `swift repl`, type a line and press Return. Type `:quit` to leave."
      ]
    },
    {
      t: "code",
      file: "hello.swift",
      check: "run",
      code: String.raw`let name = "Ada"
let lessons = 5
print("Hello, \(name)!")
print("You have \(lessons) Swift lessons to go.")`,
      output: "Hello, Ada!\nYou have 5 Swift lessons to go."
    },
    {
      t: "code",
      lang: "bash",
      label: "Terminal",
      code: `swift hello.swift
# Hello, Ada!
# You have 5 Swift lessons to go.

swift repl
# 1> let total = 4.5 * 3
# total: Double = 13.5
# 2> :quit`
    },
    {
      t: "code",
      file: "Scratch.swift",
      check: "ios",
      code: String.raw`import Playgrounds

#Playground {
    let price = 4.5
    let total = price * 3
    print(total)
}`,
      note: "The `#Playground` macro works inside an app project, so you can test a piece of logic next to the code that uses it."
    },
    { t: "rn", title: "Like running a script with Node", text: "`swift hello.swift` is like `node hello.js` or `npx tsx hello.ts`. The code outside any function runs from top to bottom.\n\nIn an app, code like this must live inside a function or a type. Only scripts, Playgrounds and a file named `main.swift` allow loose statements at the top level. That is why the error examples on the Swift pages sometimes sit inside a small function." },

    {
      t: "exercise",
      title: "Make the template your own",
      prompt: "Change `ContentView` so it shows:\n\n1. The SF Symbol `sun.max` in orange, at large scale.\n\n2. The text **Good morning** in the `.title` font and bold.\n\n3. Under it, the text *Ready to learn Swift?* in gray.\n\nKeep the `#Preview` so you can see your changes in the canvas while you type.",
      hint: "Keep the `VStack`. Use `.foregroundStyle(.orange)` on the image. For the title, chain `.font(.title)` and `.bold()`. Gray text is `.foregroundStyle(.secondary)`.",
      solution: String.raw`import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack(spacing: 8) {
            Image(systemName: "sun.max")
                .imageScale(.large)
                .foregroundStyle(.orange)
            Text("Good morning")
                .font(.title)
                .bold()
            Text("Ready to learn Swift?")
                .foregroundStyle(.secondary)
        }
        .padding()
    }
}

#Preview {
    ContentView()
}`,
      check: "ios",
      explain: "`VStack(spacing: 8)` sets the gap between the children, like `gap: 8` in a React Native style. `.secondary` is a system gray that also adapts to dark mode."
    },
    {
      t: "exercise",
      title: "Your first Swift script",
      prompt: "Create a file `trip.swift` with a constant `city` set to `\"Lisbon\"` and a constant `days` set to `4`. Print exactly this:\n\n`Trip to Lisbon`\n\n`4 days`\n\nRun it in Terminal with `swift trip.swift`.",
      hint: "Use `let` for both constants and `\\(...)` inside the strings.",
      solution: String.raw`let city = "Lisbon"
let days = 4
print("Trip to \(city)")
print("\(days) days")`,
      check: "run",
      output: "Trip to Lisbon\n4 days",
      explain: "Swift figures out that `city` is a `String` and `days` is an `Int`. You learn more about this on the next page."
    },
    {
      t: "quiz",
      q: "Which line makes `MyFirstAppApp` the place where the app starts?",
      options: ["`@main`", "`WindowGroup { ... }`", "`import SwiftUI`", "`#Preview { ... }`"],
      answer: 0,
      why: "`@main` marks the entry point. `WindowGroup` decides what the first window shows, and `#Preview` is only for the canvas."
    },
    {
      t: "quiz",
      q: "You are changing colors and spacing on one screen and want to see each change quickly. What is the best tool?",
      options: ["The preview canvas with `#Preview`", "Press ⌘R after every change", "Expo Go", "A Playground"],
      answer: 0,
      why: "The canvas redraws the view while you type. ⌘R builds and starts the whole app each time, which is slower."
    }
  ]
});

GUIDE.add({
  id: "swift-basics",
  section: "swift",
  order: 1,
  title: "Variables, constants & types",
  navTitle: "Variables & types",
  rn: ["const", "let", "number", "string", "boolean", "template literals", "console.log", "type"],
  swift: ["let", "var", "Int", "Double", "Bool", "String", "Character", "print", "typealias"],
  summary: "How Swift stores values: `let` and `var`, type inference, the basic types, strings, tuples and `typealias`. Swift is strict about types, so you also see the errors the compiler shows and how to fix them.",
  minutes: 30,
  blocks: [
    { t: "h", text: "let and var" },
    { t: "p", text: "Swift has two keywords to store a value. `let` makes a **constant**: a value that cannot change after it is set. `var` makes a **variable**: a value that can change.\n\nTypeScript has the same idea with `const` and `let`. But be careful: the word `let` means the opposite in the two languages." },
    {
      t: "compare",
      title: "A constant and a variable",
      rnLang: "ts",
      rn: `const city = "Lagos";   // cannot be reassigned
let temperature = 31;   // can change
temperature = 29;

console.log(city, temperature);
// Lagos 29`,
      swift: String.raw`let city = "Lagos"      // constant
var temperature = 31    // variable
temperature = 29

print(city, temperature)
// Lagos 29`,
      check: "run",
      note: "No semicolons and no `console.`. `print` writes a line to the console, and puts a space between the values you pass."
    },
    { t: "rn", title: "Swift's let is TypeScript's const", text: "In TypeScript, `let` is a variable. In Swift, `let` is a constant, like `const`.\n\nUse `let` by default. Change it to `var` only when the value must change. If you write `var` and never change the value, Xcode shows a warning: *Variable 'x' was never mutated; consider changing to 'let' constant*." },
    { t: "p", text: "If you try to change a constant, the build fails. The compiler tells you which name is a `let`." },
    {
      t: "code",
      check: "error",
      expect: "cannot assign to value: 'city' is a 'let' constant",
      code: String.raw`func moveCity() {
    let city = "Lagos"
    city = "Accra"
}`,
      note: "Error: *Cannot assign to value: 'city' is a 'let' constant*. The error examples on these pages sit inside a small function, because app files do not allow loose statements. [Functions & closures](#swift-functions) explains `func`."
    },
    { t: "tip", title: "let is stronger than const", text: "A `const` array in TypeScript can still `push` new items. A `let` array in Swift cannot change at all: no new items, no removed items. The same is true for a `let` struct. You see why in [Arrays, dictionaries & sets](#swift-collections)." },

    { t: "h", text: "Type inference and type annotations" },
    { t: "p", text: "Every value in Swift has exactly one type, and the type never changes. Most of the time you do not write the type. Swift looks at the first value and *infers* the type, like TypeScript does.\n\nYou can also write the type yourself with a **type annotation**: a colon and the type name after the name. The syntax is the same as in TypeScript." },
    {
      t: "compare",
      title: "Inferred and written types",
      rnLang: "ts",
      rn: `const age = 30;            // number
const price: number = 5;   // annotation
let nickname: string;      // declared now, set later
nickname = "Ace";

console.log(typeof age, typeof price);
console.log(nickname);
// number number
// Ace`,
      swift: String.raw`let age = 30               // Int
let price: Double = 5      // annotation: 5 becomes a Double
let nickname: String       // declared now, set later
nickname = "Ace"

print(type(of: age), type(of: price))
print(nickname)
// Int Double
// Ace`,
      check: "run",
      note: "`type(of:)` gives you the type of a value. It is useful while you learn, like `typeof` in TypeScript."
    },
    {
      t: "list",
      items: [
        "Write the type when the inferred type is not the one you want: `let price: Double = 5`.",
        "Write the type when you declare a name now and set it later: `let nickname: String`.",
        "Write the type when the value gives no clue, such as an empty list: `var names: [String] = []`.",
        "Otherwise, leave it out. Swift code usually lets the compiler infer the type."
      ]
    },
    { t: "p", text: "Because the type is fixed, a variable cannot hold a different kind of value later. In JavaScript this is allowed. In Swift it stops the build." },
    {
      t: "code",
      check: "error",
      expect: "cannot assign value of type 'String' to type 'Int'",
      code: String.raw`func updateScore() {
    var score = 10
    score = "ten"
}`,
      note: "Error: *Cannot assign value of type 'String' to type 'Int'*. `score` became an `Int` on the first line, and it stays an `Int`."
    },

    { t: "h", text: "The basic types" },
    { t: "p", text: "TypeScript has one `number` type. Swift has separate types for whole numbers and for decimal numbers. Here are the types you use every day." },
    {
      t: "table",
      head: ["Swift type", "Example values", "TypeScript", "Notes"],
      rows: [
        ["`Int`", "`42`, `-7`, `1_000_000`", "`number`", "Whole numbers. 64-bit on every iPhone. You can put `_` in long numbers so they are clearer to read."],
        ["`Double`", "`3.14`, `5.0`, `-0.5`", "`number`", "Decimal numbers (64-bit). A number with a decimal point is a `Double` by default."],
        ["`Float`", "`Float(3.14)`", "`number`", "Smaller decimal numbers (32-bit). You rarely need it."],
        ["`Bool`", "`true`, `false`", "`boolean`", "Only these two values. Nothing else counts as true or false."],
        ["`String`", "`\"Hello\"`", "`string`", "Text. Always in double quotes."],
        ["`Character`", "`\"A\"`, `\"é\"`, `\"👍\"`", "a string of length 1", "One character as you see it. Write `: Character`, or Swift infers `String`."]
      ]
    },
    {
      t: "code",
      check: "run",
      code: String.raw`let steps = 8_500                // Int
let distance = 6.2               // Double
let goalReached = steps > 8_000  // Bool
let unit = "km"                  // String
let grade: Character = "A"       // Character needs the annotation

print(steps, distance, goalReached, unit, grade)
print(Int.max)
print(type(of: grade))`,
      output: "8500 6.2 true km A\n9223372036854775807\nCharacter",
      note: "`Int.max` is the largest number an `Int` can hold. If a calculation goes past it, the app stops with a crash instead of giving you a wrong number."
    },
    { t: "rn", title: "One number type becomes two", text: "In TypeScript, `5` and `5.0` are the same value. In Swift, `5` is an `Int` and `5.0` is a `Double`, and they are different types.\n\nUse `Int` for counts, indexes and IDs. Use `Double` for measurements such as distance, size and progress. In SwiftUI you also meet `CGFloat` for sizes on the screen. Swift converts between `Double` and `CGFloat` for you, so you can usually treat it like a `Double`." },
    { t: "warn", title: "Strings use double quotes only", text: "Single quotes do not make a string in Swift. `let greeting = 'Hello'` stops the build with *Single-quoted string literal found, use '\"'*. Xcode offers a **Fix** button that changes the quotes for you." },
    {
      t: "code",
      check: "error",
      expect: "single-quoted string literal found",
      code: String.raw`let greeting = 'Hello'`
    },

    { t: "h", text: "No automatic number conversion" },
    { t: "p", text: "JavaScript mixes numbers freely, and `+` turns a number into text when one side is a string. Swift never changes a value into another type by itself. If two values have different types, you must convert one of them." },
    {
      t: "code",
      check: "error",
      expect: "binary operator '*' cannot be applied to operands of type 'Int' and 'Double'",
      code: String.raw`let apples = 3
let pricePerApple = 0.5
let total = apples * pricePerApple`,
      note: "Error: `binary operator '*' cannot be applied to operands of type 'Int' and 'Double'`. An *operator* is a symbol such as `+` or `*`. *Operands* are the values on each side of it."
    },
    { t: "p", text: "To convert, use the name of the type you want, like a function: `Double(x)`, `Int(x)` or `String(x)`." },
    {
      t: "compare",
      title: "Converting between types",
      rnLang: "ts",
      rn: `const apples = 3;
const pricePerApple = 0.5;
const total = apples * pricePerApple;
console.log(total);                 // 1.5

const rating = 4.8;
console.log(Math.trunc(rating));    // 4
console.log(Math.round(rating));    // 5
console.log("Apples: " + apples);   // Apples: 3`,
      swift: String.raw`let apples = 3
let pricePerApple = 0.5
let total = Double(apples) * pricePerApple
print(total)                        // 1.5

let rating = 4.8
print(Int(rating))                  // 4 (drops the decimals)
print(Int(rating.rounded()))        // 5
print("Apples: " + String(apples))  // Apples: 3`,
      check: "run",
      note: "`Int(4.8)` does not round. It cuts off everything after the decimal point. Call `.rounded()` first if you want the nearest whole number."
    },
    { t: "p", text: "A number written directly in the code, such as `2`, is a *literal*. A literal has no fixed type until Swift sees how you use it. So `price * 2` works when `price` is a `Double`: the `2` becomes a `Double`. A named `Int` constant does not change like this." },
    {
      t: "code",
      check: "run",
      code: String.raw`let price = 2.5
print(price * 2)                 // the literal 2 becomes a Double

let quantity = 2
print(price * Double(quantity))  // quantity is an Int, so convert it

let typed = "42"
let number = Int(typed) ?? 0           // text to number
let notANumber = Int("forty-two") ?? 0 // cannot convert, so 0
print(number, notANumber)`,
      output: "5.0\n5.0\n42 0",
      note: "`Int(\"42\")` might fail, so it does not give you an `Int`. It gives you an `Int?`, an *optional*: a value that can be missing. `?? 0` means \"or 0 if it is missing\", like `??` in TypeScript. See [Optionals](#swift-optionals)."
    },
    { t: "tip", title: "A Double always prints a decimal point", text: "`print(5.0)` shows `5.0`, not `5` like JavaScript. When you show numbers in an app, you choose the format yourself, for example with `Text(price, format: .number)`." },

    { t: "h", text: "Strings and interpolation" },
    { t: "p", text: "To put a value inside a string, TypeScript uses a template literal with `${name}`. Swift uses **string interpolation**: a backslash and parentheses, `\\(name)`, inside a normal string. You can put any expression inside the parentheses. Swift turns the result into text for you." },
    {
      t: "compare",
      title: "Building a string",
      rnLang: "ts",
      rn: `const name = "Ada";
const items = 3;
const price = 4.5;

console.log(\`Hi \${name}, you have \${items} items.\`);
console.log(\`Total: \${items * price}\`);
// Hi Ada, you have 3 items.
// Total: 13.5`,
      swift: String.raw`let name = "Ada"
let items = 3
let price = 4.5

print("Hi \(name), you have \(items) items.")
print("Total: \(Double(items) * price)")
// Hi Ada, you have 3 items.
// Total: 13.5`,
      check: "run",
      note: "Interpolation is the normal way to build text in Swift. `+` also joins strings, but only when both sides are already strings."
    },
    { t: "h3", text: "Multiline strings" },
    { t: "p", text: "For text over several lines, put it between three double quotes: `\"\"\"`. The opening `\"\"\"` ends its line, and the closing `\"\"\"` sits on its own line. The closing quotes also set the indentation: Swift removes the spaces to the left of them from every line." },
    {
      t: "compare",
      rnLang: "ts",
      rn: `const orderNumber = 1042;
const receipt = \`Order #\${orderNumber}
Status: "Shipped"
  Arrives Friday\`;

console.log(receipt);`,
      swift: String.raw`let orderNumber = 1042
let receipt = """
    Order #\(orderNumber)
    Status: "Shipped"
      Arrives Friday
    """

print(receipt)`,
      check: "run",
      note: "Both print three lines: *Order #1042*, *Status: \"Shipped\"* and *Arrives Friday* with two spaces in front. In Swift you can indent the text with your code. Only the spaces past the closing `\"\"\"` stay. Double quotes inside a multiline string need no backslash."
    },
    { t: "h3", text: "Special characters" },
    {
      t: "code",
      check: "run",
      code: String.raw`print("Line one\nLine two")       // \n starts a new line
print("Name:\tAda")                // \t is a tab
print("She said \"hi\"")          // \" is a double quote
print("A backslash: \\")           // \\ is one backslash
print(#"Raw: \n stays as it is"#)  // a raw string`,
      output: "Line one\nLine two\nName:\tAda\nShe said \"hi\"\nA backslash: \\\nRaw: \\n stays as it is",
      note: "A *raw string* starts with `#\"` and ends with `\"#`. Backslashes inside it are normal characters. This is useful for regular expressions and file paths."
    },

    { t: "h", text: "Common String methods" },
    { t: "p", text: "Most string methods have a TypeScript twin with a slightly different name. Methods that return a new string use a past-tense name, such as `uppercased()`. Properties such as `count` have no parentheses." },
    {
      t: "compare",
      title: "Asking questions about a string",
      rnLang: "ts",
      rn: `const title = "Swift for React Native";

title.length;               // 22
title.length === 0;         // false
title.toUpperCase();        // "SWIFT FOR REACT NATIVE"
title.toLowerCase();        // "swift for react native"
title.includes("React");    // true
title.startsWith("Swift");  // true
title.endsWith("Native");   // true
title.split(" ");           // ["Swift", "for", "React", "Native"]`,
      swift: String.raw`let title = "Swift for React Native"

print(title.count)                  // 22
print(title.isEmpty)                // false
print(title.uppercased())           // SWIFT FOR REACT NATIVE
print(title.lowercased())           // swift for react native
print(title.contains("React"))      // true
print(title.hasPrefix("Swift"))     // true
print(title.hasSuffix("Native"))    // true
print(title.split(separator: " "))  // ["Swift", "for", "React", "Native"]`,
      check: "run",
      note: "`split(separator:)` gives you `Substring` values. A *substring* is a piece of a string that shares memory with the original. Wrap it in `String(...)` when you want to keep it."
    },
    { t: "p", text: "You can add to a `var` string with `+=` or `append`. Strings are values, so changing one copy never changes another." },
    {
      t: "code",
      check: "run",
      code: String.raw`var greeting = "Hello"
greeting += ", Ada"
greeting.append("!")
print(greeting)

let word = "café"
let thumbsUp = "👍🏽"
print(word.count, thumbsUp.count)
print(word.prefix(3), word.dropFirst())
print(String(word.reversed()))`,
      output: "Hello, Ada!\n4 1\ncaf afé\néfac",
      note: "`count` counts characters the way a person sees them. The thumbs-up with a skin tone is one character in Swift. In JavaScript, `\"👍🏽\".length` is 4."
    },
    { t: "p", text: "There is one big difference from JavaScript: you cannot read a character with a number index like `name[0]`." },
    {
      t: "code",
      check: "error",
      expect: "cannot subscript String with an Int",
      code: String.raw`let name = "Ada"
let firstLetter = name[0]`,
      note: "Error: *'subscript(_:)' is unavailable: cannot subscript String with an Int*. Characters can use different amounts of memory (an emoji needs more than a letter), so Swift does not let you jump to a position by number. Use `name.first`, `name.prefix(1)`, `name.last` or `name.dropFirst()` instead."
    },

    { t: "h", text: "print and comments" },
    {
      t: "compare",
      rnLang: "ts",
      rn: `console.log("Score:", 42);
console.log(["a", "b", "c"].join("-"));
process.stdout.write("Loading...");
console.log("done");

// A one-line comment
/* A block comment */

/** A JSDoc comment */
const maxRetries = 3;`,
      swift: String.raw`print("Score:", 42)
print("a", "b", "c", separator: "-")
print("Loading", terminator: "...")
print("done")

// A one-line comment
/* A block comment.
   /* Block comments can be nested. */ */

/// A documentation comment. Option-click the name to read it.
let maxRetries = 3`,
      check: "run",
      note: "Both print *Score: 42*, then *a-b-c*, then *Loading...done*. `separator:` changes the space between values. `terminator:` changes the new line at the end."
    },
    { t: "tip", title: "MARK and TODO comments", text: "Write `// MARK: - Networking` to add a heading to the jump bar at the top of the editor. This helps you find your way in long files. `// TODO:` and `// FIXME:` comments also appear in the jump bar." },

    { t: "h", text: "Naming, semicolons and style" },
    {
      t: "list",
      items: [
        "Use **camelCase** for constants, variables and functions: `userName`, `orderCount`, `fetchOrders()`.",
        "Use **UpperCamelCase** for types: `String`, `OrderRow`, `ContentView`.",
        "Constants are camelCase too. Swift does not use `MAX_RETRIES`. Write `let maxRetries = 3`.",
        "Name a `Bool` like a yes or no question: `isLoading`, `hasPhoto`, `canSubmit`.",
        "Use full words: `button`, not `btn`. Swift code prefers clear names over short names.",
        "No semicolons at the end of lines. You only need one to put two statements on one line: `let a = 1; let b = 2`. Most Swift code never does this.",
        "Xcode indents with 4 spaces by default. Select code and press **⌃I** to fix the indentation.",
        "Names are case-sensitive: `total` and `Total` are two different names."
      ]
    },
    { t: "warn", title: "Spaces around operators must match", text: "Put spaces on both sides of an operator, or on neither side: `a + b` or `a+b`. A space on one side only, such as `a +b`, confuses Swift. It reads `+b` as a separate statement and shows *Consecutive statements on a line must be separated by ';'*." },

    { t: "h", text: "Tuples and typealias" },
    { t: "p", text: "A **tuple** groups a few values into one value, inside parentheses. The values can have different types. You can name each part, or read parts by position with `.0`, `.1` and so on.\n\nTuples are good for small, short-lived groups, such as two values returned from a function. For data you pass around your app, use a `struct` instead. See [Structs, classes & extensions](#swift-structs)." },
    {
      t: "compare",
      title: "Tuples",
      rnLang: "ts",
      rn: `const size: [number, number] = [1920, 1080];
console.log(size[0]);              // 1920

const [width, height] = size;      // destructuring
console.log(width, height);        // 1920 1080

const point = { x: 3, y: 4 };
console.log(point.x + point.y);    // 7

const [, second] = size;           // skip a part
console.log(second);               // 1080`,
      swift: String.raw`let size = (1920, 1080)            // a tuple of two Ints
print(size.0)                      // 1920

let (width, height) = size         // destructuring
print(width, height)               // 1920 1080

let point = (x: 3, y: 4)           // named parts
print(point.x + point.y)           // 7
print(point)                       // (x: 3, y: 4)

let (_, second) = size             // _ ignores a part
print(second)                      // 1080`,
      check: "run",
      note: "`_` means \"I do not need this value\". You see it in many places in Swift."
    },
    { t: "p", text: "A **typealias** gives a new name to a type that already exists. It is like `type` in TypeScript when you use it to name another type. It does not create a new type: a `Celsius` value is still a `Double`." },
    {
      t: "compare",
      rnLang: "ts",
      rn: `type Celsius = number;
type Coordinates = { latitude: number; longitude: number };

const today: Celsius = 21.5;
const office: Coordinates = { latitude: 6.45, longitude: 3.39 };
console.log(today, office.latitude);   // 21.5 6.45`,
      swift: String.raw`typealias Celsius = Double
typealias Coordinates = (latitude: Double, longitude: Double)

let today: Celsius = 21.5
let office: Coordinates = (latitude: 6.45, longitude: 3.39)
print(today, office.latitude)          // 21.5 6.45`,
      check: "run"
    },

    { t: "h", text: "Constants must be set before use" },
    { t: "p", text: "A `let` does not need its value on the same line. You can declare it first and set it later, but only once. The compiler checks every path through your code. Each path must set the constant exactly once before you read it." },
    {
      t: "code",
      check: "run",
      code: String.raw`let hour = 14
let greeting: String

if hour < 12 {
    greeting = "Good morning"
} else {
    greeting = "Good afternoon"
}

print(greeting)`,
      output: "Good afternoon"
    },
    {
      t: "list",
      items: [
        "Remove the `else` branch, and the build fails with *Constant 'greeting' used before being initialized*. When `hour` is 12 or more, nothing sets `greeting`.",
        "Set it a second time, and the build fails with *Immutable value 'greeting' may only be initialized once*.",
        "A `var` follows the same first rule: you must give it a value before you read it."
      ]
    },
    { t: "rn", title: "There is no undefined", text: "In TypeScript, a declared variable without a value is `undefined`. Swift has no `undefined`. A `String` always holds a string, and an `Int` always holds a number. When a value can really be missing, you say so in the type with an optional, such as `String?`. You learn this in [Optionals](#swift-optionals)." },

    { t: "h", text: "TypeScript to Swift, line by line" },
    {
      t: "map",
      rows: [
        ["`const x = 1`", "`let x = 1`", "Cannot change. Use it by default."],
        ["`let x = 1`", "`var x = 1`", "Can change. Xcode warns if it never does."],
        ["`number`", "`Int` and `Double`", "Whole numbers and decimals are separate types."],
        ["`boolean`", "`Bool`", "Only `true` and `false`."],
        ["`string`", "`String`", "Double quotes only."],
        ["a one-letter string", "`Character`", "Write `: Character`, or Swift infers `String`."],
        ["template literal with `${name}`", "`\"Hi \\(name)\"`", "Any expression can go inside `\\( )`."],
        ["multiline template literal", "`\"\"\"` on its own lines", "The closing quotes set the indentation."],
        ["`Number(text)`", "`Int(text)` or `Double(text)`", "Returns an optional, because the text may not be a number."],
        ["automatic number mixing", "`Double(count) * price`", "Always convert yourself."],
        ["`str.length`", "`str.count`", "Counts characters as people see them."],
        ["`includes`, `startsWith`, `endsWith`", "`contains`, `hasPrefix`, `hasSuffix`", ""],
        ["`toUpperCase()`, `toLowerCase()`", "`uppercased()`, `lowercased()`", "Past-tense names return a new string."],
        ["`str.split(\" \")`", "`str.split(separator: \" \")`", "Returns `Substring` values."],
        ["`str[0]`", "`str.first` or `str.prefix(1)`", "No number indexes on strings."],
        ["`console.log(a, b)`", "`print(a, b)`", "Options: `separator:` and `terminator:`."],
        ["`[number, number]`", "`(Int, Int)` or `(x: Int, y: Int)`", "Read parts with `.0` or by name."],
        ["`type Celsius = number`", "`typealias Celsius = Double`", "A second name for the same type."],
        ["`typeof x`", "`type(of: x)`", "Useful for learning and debugging."]
      ]
    },

    {
      t: "exercise",
      title: "A running summary",
      prompt: "You ran `5` kilometers in `27` minutes. Write a program that:\n\n1. Stores the distance as an `Int` constant `kilometers` and the time as an `Int` constant `minutes`.\n\n2. Works out the minutes per kilometer as a `Double` called `pace`.\n\n3. Prints exactly these two lines:\n\n`Distance: 5 km in 27 min`\n\n`Pace: 5.4 min per km`",
      hint: "Dividing two `Int` values gives an `Int`, so convert both with `Double(...)` before you divide. Use `\\( )` to put the values in the strings.",
      solution: String.raw`let kilometers = 5
let minutes = 27
let pace = Double(minutes) / Double(kilometers)

print("Distance: \(kilometers) km in \(minutes) min")
print("Pace: \(pace) min per km")`,
      check: "run",
      output: "Distance: 5 km in 27 min\nPace: 5.4 min per km",
      explain: "`minutes / kilometers` with two `Int` values would give `5`, because whole-number division drops the remainder. Converting to `Double` first gives `5.4`."
    },
    {
      t: "exercise",
      title: "Clean up a username",
      prompt: "A user typed the name `\"  Ada Lovelace\"` with two spaces in front. Write a program that prints:\n\n`ADA LOVELACE`\n\n`Words: 2`\n\n`Starts with Ada: true`\n\nUse `split(separator:)` to count the words. `split` skips empty pieces, so the spaces in front do not count as a word.",
      hint: "Store `typed.split(separator: \" \")` in a constant `words`, then print `words.count`. For the last line, join the words again with `words.joined(separator: \" \")` and call `hasPrefix(\"Ada\")` on the result.",
      solution: String.raw`let typed = "  Ada Lovelace"
let words = typed.split(separator: " ")
let clean = words.joined(separator: " ")

print(clean.uppercased())
print("Words: \(words.count)")
print("Starts with Ada: \(clean.hasPrefix("Ada"))")`,
      check: "run",
      output: "ADA LOVELACE\nWords: 2\nStarts with Ada: true",
      explain: "`typed.hasPrefix(\"Ada\")` would be `false`, because the original text starts with spaces. Splitting and joining again removes them."
    },
    {
      t: "quiz",
      q: "Which line compiles in Swift?",
      options: ["`let total = 3 * 0.5`", "`let n = 3; let total = n * 0.5`", "`let label = \"Count: \" + 3`", "`let first = \"Ada\"[0]`"],
      answer: 0,
      why: "In the first line both numbers are literals, so `3` becomes a `Double`. In the second, `n` is already an `Int`, and Swift does not mix `Int` and `Double`. Strings cannot be joined with numbers, and strings have no number index."
    },
    {
      t: "quiz",
      q: "What is the Swift version of TypeScript's `const`?",
      options: ["`let`", "`var`", "`const`", "`static`"],
      answer: 0,
      why: "Swift's `let` makes a constant, like `const`. Swift's `var` is like TypeScript's `let`. Swift has no `const` keyword."
    }
  ]
});

GUIDE.add({
  id: "swift-control-flow",
  section: "swift",
  order: 2,
  title: "Operators & control flow",
  navTitle: "Operators & control flow",
  rn: ["===", "truthy / falsy", "for loop", "for...of", "forEach", "switch", "do...while"],
  swift: ["==", "...", "..<", "if", "switch", "for-in", "stride", "enumerated", "while", "repeat", "guard"],
  summary: "Operators, conditions and loops in Swift. Most of it looks like TypeScript, but there are no truthy values, `switch` has no fall through and must cover every case, and ranges such as `1...5` replace the classic `for` loop.",
  minutes: 30,
  blocks: [
    { t: "h", text: "Arithmetic operators" },
    { t: "p", text: "The math operators are the same as in TypeScript: `+`, `-`, `*`, `/` and `%`. There are two differences. Dividing two `Int` values gives an `Int`, so the remainder is dropped. And Swift has no `++` or `--`. You write `+= 1` and `-= 1` instead." },
    {
      t: "compare",
      title: "Math with numbers",
      rnLang: "ts",
      rn: `console.log(7 + 2, 7 - 2, 7 * 2);  // 9 5 14
console.log(7 / 2);                 // 3.5
console.log(7 % 2);                 // 1
console.log(2 ** 3);                // 8

let count = 0;
count += 5;
count++;
console.log(count);                 // 6`,
      swift: String.raw`print(7 + 2, 7 - 2, 7 * 2)  // 9 5 14
print(7 / 2)                // 3 (Int divided by Int)
print(7.0 / 2)              // 3.5
print(7 % 2)                // 1
print(2 * 2 * 2)            // 8 (Swift has no ** operator)

var count = 0
count += 5
count += 1                  // Swift has no ++
print(count)                // 6`,
      check: "run",
      note: "`7 / 2` is `3` because both values are `Int`. Write `7.0 / 2`, or convert with `Double(...)`, when you want decimals."
    },
    {
      t: "code",
      check: "error",
      expect: "cannot find operator '++' in scope",
      code: String.raw`func addItem() {
    var count = 0
    count++
}`,
      note: "Error: *Cannot find operator '++' in scope; did you mean '+= 1'?*. Swift removed `++` and `--` from the language."
    },
    {
      t: "list",
      items: [
        "`%` works only with whole numbers. For decimals, use `x.truncatingRemainder(dividingBy: y)`.",
        "`+` also joins two strings: `\"Hello, \" + name`. Both sides must be strings.",
        "If an `Int` calculation goes past `Int.max`, the app stops with a crash. JavaScript would quietly give you an inexact number instead.",
        "Swift follows the usual math order: `*` and `/` before `+` and `-`. Use parentheses when you are not sure."
      ]
    },

    { t: "h", text: "Comparison and logical operators" },
    { t: "p", text: "Swift uses `==` and `!=` to compare. There is no `===`, because there is no type conversion to protect you from. `==` compares *values*: two arrays with the same items are equal, even if they are different arrays in memory.\n\nThe logical operators are the same as in TypeScript: `&&` (and), `||` (or) and `!` (not)." },
    {
      t: "compare",
      title: "Comparing values",
      rnLang: "ts",
      rn: `const age = 20;
const hasTicket = true;

console.log(age >= 18 && hasTicket);   // true
console.log(age < 13 || age > 65);     // false
console.log(!hasTicket);               // false

console.log("ada" === "ada");          // true
console.log("apple" < "banana");       // true
console.log([1, 2] === [1, 2]);        // false (two different arrays)`,
      swift: String.raw`let age = 20
let hasTicket = true

print(age >= 18 && hasTicket)   // true
print(age < 13 || age > 65)     // false
print(!hasTicket)               // false

print("ada" == "ada")           // true
print("apple" < "banana")       // true
print([1, 2] == [1, 2])         // true (the same values)`,
      check: "run"
    },
    { t: "p", text: "Comparing two different types does not compile. In JavaScript, `5 == \"5\"` is `true` and `5 === \"5\"` is `false`. In Swift, the question is not allowed at all." },
    {
      t: "code",
      check: "error",
      expect: "binary operator '==' cannot be applied to operands of type 'Int' and 'String'",
      code: String.raw`let typedCode = "5"
let isMatch = 5 == typedCode`,
      note: "Error: *Binary operator '==' cannot be applied to operands of type 'Int' and 'String'*. Convert first: `Int(typedCode) == 5`."
    },
    { t: "rn", title: "Swift has === too, but for something else", text: "In Swift, `===` checks whether two references point to the very same object. It only works with classes. You rarely need it. For everyday comparisons, always use `==`. See [Structs, classes & extensions](#swift-structs)." },

    { t: "h", text: "No truthy or falsy values" },
    { t: "p", text: "In JavaScript, `0`, `\"\"`, `null`, `undefined` and `NaN` count as false in an `if`. Swift has no such rule. A condition must be a `Bool`: `true` or `false`. Nothing else is accepted." },
    {
      t: "code",
      check: "error",
      expect: "type 'Int' cannot be used as a boolean",
      code: String.raw`func showBadge(count: Int) {
    if count {
        print("You have \(count) messages")
    }
}`,
      note: "Error: *Type 'Int' cannot be used as a boolean; test for '!= 0' instead*. Say exactly what you mean: `if count > 0`."
    },
    {
      t: "compare",
      title: "Write the check you mean",
      rnLang: "ts",
      rn: `const count = 3;
const name = "";

if (count) console.log("Has messages");
if (!name) console.log("Name is empty");

const label = name || "Guest";
console.log(label);
// Has messages
// Name is empty
// Guest`,
      swift: String.raw`let count = 3
let name = ""

if count > 0 { print("Has messages") }
if name.isEmpty { print("Name is empty") }

let label = name.isEmpty ? "Guest" : name
print(label)
// Has messages
// Name is empty
// Guest`,
      check: "run",
      note: "In Swift, `&&` and `||` always give a `Bool`. They never return one of the values like `name || \"Guest\"` does in JavaScript. For a value that can be missing, Swift has `??`. See [Optionals](#swift-optionals)."
    },

    { t: "h", text: "Ranges" },
    { t: "p", text: "A **range** is a sequence of values from a start to an end. TypeScript has no range type, so you use loops or `slice`. Swift has two range operators:\n\n`1...5` is a **closed range**: 1, 2, 3, 4 and 5. The end is included.\n\n`1..<5` is a **half-open range**: 1, 2, 3 and 4. The end is not included. This is the one you use with indexes, because the last index of an array is `count - 1`." },
    {
      t: "compare",
      title: "Ranges and slices",
      rnLang: "ts",
      rn: `// No range type in TypeScript
const oneToFive = Array.from({ length: 5 }, (_, i) => i + 1);
console.log(oneToFive);                // [1, 2, 3, 4, 5]
console.log(oneToFive.includes(5));    // true

const letters = ["a", "b", "c", "d", "e"];
console.log(letters.slice(1, 4));      // ["b", "c", "d"]
console.log(letters.slice(2));         // ["c", "d", "e"]
console.log(letters.slice(0, 2));      // ["a", "b"]`,
      swift: String.raw`let oneToFive = 1...5
print(Array(oneToFive))                // [1, 2, 3, 4, 5]
print(oneToFive.contains(5))           // true
print((1..<5).contains(5))             // false

let letters = ["a", "b", "c", "d", "e"]
print(letters[1...3])                  // ["b", "c", "d"]
print(letters[2...])                   // ["c", "d", "e"]
print(letters[..<2])                   // ["a", "b"]`,
      check: "run",
      note: "`2...` and `..<2` are *one-sided* ranges. They go to the end, or start from the beginning."
    },
    { t: "warn", title: "The start must not be bigger than the end", text: "`5...1` is not a range that counts down. It crashes the app with *Range requires lowerBound <= upperBound*. To count down, use `(1...5).reversed()` or `stride`, which you meet below." },

    { t: "h", text: "if, else and the ternary operator" },
    { t: "p", text: "`if` and `else` work like in TypeScript, with two small changes. You do not write parentheses around the condition. And the braces `{ }` are always required, even for one line." },
    {
      t: "compare",
      rnLang: "ts",
      rn: `const temperatures = [31, 20, 9];

for (const temperature of temperatures) {
  if (temperature > 30) {
    console.log(\`\${temperature}: Hot\`);
  } else if (temperature > 15) {
    console.log(\`\${temperature}: Warm\`);
  } else {
    console.log(\`\${temperature}: Cold\`);
  }
}

const today = temperatures[0];
const clothes = today > 25 ? "Shorts" : "Jacket";
console.log(clothes);`,
      swift: String.raw`let temperatures = [31, 20, 9]

for temperature in temperatures {
    if temperature > 30 {
        print("\(temperature): Hot")
    } else if temperature > 15 {
        print("\(temperature): Warm")
    } else {
        print("\(temperature): Cold")
    }
}

let today = temperatures[0]
let clothes = today > 25 ? "Shorts" : "Jacket"
print(clothes)`,
      check: "run",
      note: "Both print *31: Hot*, *20: Warm*, *9: Cold* and *Shorts*. The `for ... in` loop runs the code once for each value. You learn it further down this page. The ternary operator `condition ? a : b` is the same in both languages. Both sides must have the same type."
    },
    {
      t: "code",
      check: "error",
      expect: "expected '{' after 'if' condition",
      code: String.raw`func weatherAlert(temperature: Int) {
    if temperature > 30 print("Hot")
}`,
      note: "Error: *Expected '{' after 'if' condition*. Swift never allows an `if` without braces."
    },
    { t: "p", text: "Two more things you will see in Swift code. A comma in a condition means \"and\": `if age >= 18, hasTicket { }`. And `if` can produce a value, like a ternary with more branches. Each branch must hold a single value." },
    {
      t: "code",
      check: "run",
      code: String.raw`let score = 72
let hasBonus = true

if score >= 70, hasBonus {
    print("Passed with a bonus")
}

let grade = if score >= 90 { "A" } else if score >= 70 { "B" } else { "C" }
print("Grade: \(grade)")`,
      output: "Passed with a bonus\nGrade: B"
    },

    { t: "h", text: "switch" },
    { t: "p", text: "Swift's `switch` looks like the one in TypeScript, but it is safer and much more powerful. The three rules:\n\n1. **No fall through.** Swift runs only the matching case, then leaves the `switch`. You never write `break` at the end of a case.\n\n2. **Several values in one case** go in a list with commas: `case \"rain\", \"storm\":`.\n\n3. **It must be exhaustive.** *Exhaustive* means every possible value is handled. If the cases do not cover everything, you add `default`." },
    {
      t: "compare",
      title: "A basic switch",
      rnLang: "ts",
      rn: `const weather = "rain";

switch (weather) {
  case "sun":
    console.log("Wear sunglasses");
    break;
  case "rain":
  case "storm":
    console.log("Take an umbrella");
    break;
  default:
    console.log("Check the sky");
}
// Take an umbrella`,
      swift: String.raw`let weather = "rain"

switch weather {
case "sun":
    print("Wear sunglasses")
case "rain", "storm":
    print("Take an umbrella")
default:
    print("Check the sky")
}
// Take an umbrella`,
      check: "run",
      note: "Xcode puts `case` at the same indentation as `switch`. This is the normal Swift style."
    },
    { t: "p", text: "Stacking empty cases, as you do in TypeScript, is an error in Swift. Every case needs at least one statement. Use a comma list instead." },
    {
      t: "code",
      check: "error",
      expect: "'case' label in a 'switch' must have at least one executable statement",
      code: String.raw`func advice(for weather: String) {
    switch weather {
    case "rain":
    case "storm":
        print("Take an umbrella")
    default:
        break
    }
}`,
      note: "Error: *'case' label in a 'switch' must have at least one executable statement*. If a case should do nothing, write `break` in it, like in the `default` here."
    },
    {
      t: "code",
      check: "error",
      expect: "switch must be exhaustive",
      code: String.raw`func describe(_ count: Int) -> String {
    switch count {
    case 0:
        return "none"
    case 1:
        return "one"
    }
}`,
      note: "Error: *Switch must be exhaustive*. An `Int` can be any whole number, so two cases are not enough. Add `default: return \"many\"`. With enums, you can list every case and need no `default`. See [Enums & pattern matching](#swift-enums)."
    },
    { t: "h3", text: "Ranges, tuples and where" },
    { t: "p", text: "A case can match much more than one exact value. It can match a range of numbers." },
    {
      t: "code",
      check: "run",
      code: String.raw`for battery in [12, 42, 95] {
    switch battery {
    case 0..<20:
        print("\(battery)%: low, charge soon")
    case 20..<80:
        print("\(battery)%: OK")
    case 80...100:
        print("\(battery)%: full enough")
    default:
        print("\(battery)%: not a valid level")
    }
}`,
      output: "12%: low, charge soon\n42%: OK\n95%: full enough"
    },
    { t: "p", text: "A case can also match a tuple. `_` means \"any value here\". You can match each part with a value, a range or `_`." },
    {
      t: "code",
      check: "run",
      code: String.raw`let points = [(x: 0, y: 0), (x: 0, y: 5), (x: 3, y: 0), (x: 1, y: -2), (x: 7, y: 7)]

for point in points {
    switch point {
    case (0, 0):
        print("\(point): at the center")
    case (0, _):
        print("\(point): on the vertical line")
    case (_, 0):
        print("\(point): on the horizontal line")
    case (-2...2, -2...2):
        print("\(point): near the center")
    default:
        print("\(point): somewhere else")
    }
}`,
      output: "(x: 0, y: 0): at the center\n(x: 0, y: 5): on the vertical line\n(x: 3, y: 0): on the horizontal line\n(x: 1, y: -2): near the center\n(x: 7, y: 7): somewhere else",
      note: "Swift checks the cases from top to bottom and runs the first one that matches."
    },
    { t: "p", text: "`case let` puts the matched value into a new constant that you can use in the case. A `where` clause adds an extra condition to a case." },
    {
      t: "code",
      check: "run",
      code: String.raw`let orders = [(items: 0, total: 0.0), (items: 3, total: 85.0), (items: 2, total: 12.0)]

for order in orders {
    switch order {
    case (0, _):
        print("Your cart is empty")
    case let (items, total) where total >= 50:
        print("\(items) items, free delivery")
    case let (items, _):
        print("\(items) items, delivery costs 4.99")
    }
}`,
      output: "Your cart is empty\n3 items, free delivery\n2 items, delivery costs 4.99",
      note: "No `default` is needed here. The last case, `let (items, _)`, matches every possible tuple, so the `switch` is exhaustive."
    },
    { t: "p", text: "Like `if`, a `switch` can produce a value. Each case then holds one value." },
    {
      t: "code",
      check: "run",
      code: String.raw`let statusCode = 404

let message = switch statusCode {
case 200:
    "OK"
case 404:
    "Not found"
case 500...599:
    "Server error"
default:
    "Unknown status"
}

print(message)`,
      output: "Not found"
    },

    { t: "h", text: "for-in loops" },
    { t: "p", text: "Swift has one main loop: `for item in sequence`. A *sequence* is anything you can step through: a range, an array, a string, a dictionary. There is no C-style loop like `for (let i = 0; i < n; i++)`. You use a range instead." },
    {
      t: "compare",
      title: "Loops over ranges and arrays",
      rnLang: "ts",
      rn: `for (let i = 1; i <= 3; i++) {
  console.log(\`Round \${i}\`);
}

const fruits = ["apple", "pear", "kiwi"];
for (const fruit of fruits) {
  console.log(fruit);
}

fruits.forEach((fruit, index) => {
  console.log(index, fruit);
});`,
      swift: String.raw`for i in 1...3 {
    print("Round \(i)")
}

let fruits = ["apple", "pear", "kiwi"]
for fruit in fruits {
    print(fruit)
}

for (index, fruit) in fruits.enumerated() {
    print(index, fruit)
}`,
      check: "run",
      note: "Both print *Round 1* to *Round 3*, then the three fruits, then *0 apple*, *1 pear* and *2 kiwi*. `enumerated()` gives you pairs of (position, item), and you take the pair apart in the loop."
    },
    { t: "rn", title: "The loop value is a constant", text: "In `for fruit in fruits`, `fruit` is a new `let` constant for each turn of the loop. You cannot change it inside the loop. This is like `for (const fruit of fruits)`, not `for (let fruit of fruits)`." },
    { t: "p", text: "For steps other than 1, use `stride`. `stride(from:to:by:)` stops before the end. `stride(from:through:by:)` includes the end. A negative step counts down." },
    {
      t: "code",
      check: "run",
      code: String.raw`for minute in stride(from: 0, to: 60, by: 15) {
    print("Reminder at \(minute) min")
}

for level in stride(from: 10, through: 0, by: -5) {
    print("Level \(level)")
}

for countdown in (1...3).reversed() {
    print(countdown)
}

for _ in 1...2 {
    print("Ping")
}

for number in 1...10 where number % 4 == 0 {
    print("\(number) is a multiple of 4")
}`,
      output: "Reminder at 0 min\nReminder at 15 min\nReminder at 30 min\nReminder at 45 min\nLevel 10\nLevel 5\nLevel 0\n3\n2\n1\nPing\nPing\n4 is a multiple of 4\n8 is a multiple of 4",
      note: "`for _ in` repeats code when you do not need the number. `where` on a `for` loop skips the items that do not match."
    },

    { t: "h", text: "while and repeat-while" },
    { t: "p", text: "`while` checks the condition first, then runs the body. `repeat { } while` runs the body first, then checks. It is the same as `do { } while` in TypeScript, with a new name. Use these loops when you do not know in advance how many times you need to repeat." },
    {
      t: "compare",
      rnLang: "ts",
      rn: `let battery = 100;
while (battery > 70) {
  battery -= 10;
}
console.log(battery);    // 70

let attempts = 0;
do {
  attempts++;
} while (attempts < 3);
console.log(attempts);   // 3`,
      swift: String.raw`var battery = 100
while battery > 70 {
    battery -= 10
}
print(battery)           // 70

var attempts = 0
repeat {
    attempts += 1
} while attempts < 3
print(attempts)          // 3`,
      check: "run"
    },
    { t: "h3", text: "break and continue" },
    { t: "p", text: "`continue` skips the rest of this turn and goes to the next one. `break` leaves the loop completely. Both work like in TypeScript." },
    {
      t: "code",
      check: "run",
      code: String.raw`let scores = [72, -1, 88, 95, 0, 60]

for score in scores {
    if score < 0 {
        continue    // bad data: skip it and go to the next score
    }
    if score == 0 {
        break       // 0 marks the end of the data: leave the loop
    }
    print("Score: \(score)")
}`,
      output: "Score: 72\nScore: 88\nScore: 95",
      note: "`60` is never printed, because `break` ended the loop at `0`."
    },
    {
      t: "code",
      check: "run",
      code: String.raw`let grid = [[1, 2, 3], [4, 99, 6], [7, 8, 9]]

search: for row in grid {
    for value in row {
        if value == 99 {
            print("Found 99")
            break search    // leaves both loops
        }
    }
}`,
      output: "Found 99",
      note: "A *label* such as `search:` names a loop. `break search` leaves that outer loop, not only the inner one. JavaScript has labels too, but you rarely see them."
    },

    { t: "h", text: "A first look at guard" },
    { t: "p", text: "`guard` checks that something is true, and leaves early if it is not. It is the Swift way to write `if (!ok) return;` at the top of a function.\n\nRead `guard age >= 18 else { ... }` as \"make sure that `age >= 18`, otherwise run the `else` part\". The `else` part must leave the current scope, with `return`, `break`, `continue` or `throw`. After the `guard`, the rest of the function knows the condition is true." },
    {
      t: "compare",
      title: "Early exits",
      rnLang: "ts",
      rn: `function checkIn(age: number, hasTicket: boolean) {
  if (age < 18) {
    console.log("Sorry, adults only");
    return;
  }
  if (!hasTicket) {
    console.log("Please buy a ticket");
    return;
  }
  console.log("Welcome!");
}

checkIn(16, true);
checkIn(30, false);
checkIn(30, true);`,
      swift: String.raw`func checkIn(age: Int, hasTicket: Bool) {
    guard age >= 18 else {
        print("Sorry, adults only")
        return
    }
    guard hasTicket else {
        print("Please buy a ticket")
        return
    }
    print("Welcome!")
}

checkIn(age: 16, hasTicket: true)
checkIn(age: 30, hasTicket: false)
checkIn(age: 30, hasTicket: true)`,
      check: "run",
      note: "Both print *Sorry, adults only*, *Please buy a ticket* and *Welcome!*. With `guard` you write the condition you want, not the opposite of it. The labels in `checkIn(age:hasTicket:)` are explained in [Functions & closures](#swift-functions)."
    },
    { t: "p", text: "If the `else` part does not leave, the build fails with *'guard' body must not fall through, consider using a 'return' or 'throw' to exit the scope*. In a loop, `guard` often uses `continue`." },
    {
      t: "code",
      check: "run",
      code: String.raw`let prices = [12.5, -3.0, 8.0]

for price in prices {
    guard price > 0 else {
        print("Skipped a bad price")
        continue
    }
    print("Price: \(price)")
}`,
      output: "Price: 12.5\nSkipped a bad price\nPrice: 8.0"
    },
    { t: "tip", title: "guard shines with optionals", text: "Most `guard` statements in real apps look like `guard let user else { return }`. They check that an optional value exists and unwrap it for the rest of the function. You learn this in [Optionals](#swift-optionals)." },

    { t: "h", text: "TypeScript to Swift, line by line" },
    {
      t: "map",
      rows: [
        ["`7 / 2` is `3.5`", "`7 / 2` is `3`", "Dividing two `Int` values drops the remainder. Use `Double` for decimals."],
        ["`2 ** 3`", "`2 * 2 * 2`", "Swift has no power operator. `pow` from Foundation works with `Double`."],
        ["`x++`, `x--`", "`x += 1`, `x -= 1`", "`++` and `--` do not exist."],
        ["`7.5 % 2`", "`7.5.truncatingRemainder(dividingBy: 2)`", "`%` only works with whole numbers."],
        ["`===`, `!==`", "`==`, `!=`", "Compares values. No type conversion, so no need for three equals signs."],
        ["`[1, 2] === [1, 2]` is false", "`[1, 2] == [1, 2]` is true", "Arrays compare their items."],
        ["`if (count)`", "`if count > 0`", "A condition must be a `Bool`."],
        ["`if (!name)`", "`if name.isEmpty`", "Strings are never falsy."],
        ["`name || \"Guest\"`", "`name.isEmpty ? \"Guest\" : name`", "`??` is for optionals."],
        ["`if (x > 0) doIt();`", "`if x > 0 { doIt() }`", "No parentheses needed. Braces are always required."],
        ["`slice(1, 4)`", "`array[1..<4]` or `array[1...3]`", "`...` includes the end, `..<` does not."],
        ["`switch` with `break`", "`switch` without `break`", "No fall through. Must cover every value."],
        ["`case \"a\": case \"b\":`", "`case \"a\", \"b\":`", "Empty cases are an error."],
        ["several `if` checks on a pair", "`switch` on a tuple, with `where`", "Each part can be a value, a range or `_`."],
        ["`for (let i = 0; i < n; i++)`", "`for i in 0..<n`", "There is no C-style `for` loop."],
        ["counting by 5", "`stride(from: 0, to: 20, by: 5)`", "`through:` includes the end."],
        ["`for (const x of list)`", "`for x in list`", "The loop value is a constant."],
        ["`list.forEach((x, i) => ...)`", "`for (i, x) in list.enumerated()`", "Gives (position, item) pairs."],
        ["`do { } while (c)`", "`repeat { } while c`", "Runs the body at least once."],
        ["`if (!ok) return;`", "`guard ok else { return }`", "The `else` part must leave the scope."]
      ]
    },

    {
      t: "exercise",
      title: "Ticket prices",
      prompt: "A museum has these ticket prices:\n\n- age 0 to 3: free\n\n- age 4 to 17: 5\n\n- age 18 to 64: 12\n\n- 65 and older: 7\n\nLoop over the ages `[2, 15, 30, 70]`. For each age, use a `switch` with ranges and print exactly:\n\n`Age 2: free`\n\n`Age 15: 5`\n\n`Age 30: 12`\n\n`Age 70: 7`",
      hint: "Use `case 0...3:`, `case 4...17:` and `case 18...64:`. The last group can be `default:`, because a `switch` on an `Int` needs one anyway.",
      solution: String.raw`let ages = [2, 15, 30, 70]

for age in ages {
    switch age {
    case 0...3:
        print("Age \(age): free")
    case 4...17:
        print("Age \(age): 5")
    case 18...64:
        print("Age \(age): 12")
    default:
        print("Age \(age): 7")
    }
}`,
      check: "run",
      output: "Age 2: free\nAge 15: 5\nAge 30: 12\nAge 70: 7",
      explain: "You could also write the last case as `case 65...:`, a one-sided range. You would still need a `default` for negative numbers, because the compiler cannot know that an age is never below 0."
    },
    {
      t: "exercise",
      title: "FizzBuzz with a tuple switch",
      prompt: "Print the numbers from 1 to 15, one per line. For multiples of 3, print `Fizz` instead of the number. For multiples of 5, print `Buzz`. For multiples of both, print `FizzBuzz`.\n\nDo it with one `switch` on the tuple `(number % 3, number % 5)`.",
      hint: "A multiple of 3 has `number % 3 == 0`. So the case for both is `(0, 0)`, the case for 3 only is `(0, _)`, and the case for 5 only is `(_, 0)`. Put `(0, 0)` first, because Swift runs the first case that matches.",
      solution: String.raw`for number in 1...15 {
    switch (number % 3, number % 5) {
    case (0, 0):
        print("FizzBuzz")
    case (0, _):
        print("Fizz")
    case (_, 0):
        print("Buzz")
    default:
        print(number)
    }
}`,
      check: "run",
      output: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz",
      explain: "Tuple patterns let you describe all four situations in one place, without nested `if` statements."
    },
    {
      t: "quiz",
      q: "What does `print(7 / 2)` print in Swift?",
      options: ["`3`", "`3.5`", "`4`", "Nothing. It does not compile."],
      answer: 0,
      why: "`7` and `2` are both `Int`, so the result is an `Int` and the remainder is dropped. `7.0 / 2` prints `3.5`."
    },
    {
      t: "quiz",
      q: "A `switch` on a `String` has `case \"sun\":` and `case \"rain\":` only. What happens?",
      options: ["It does not compile, because the switch is not exhaustive", "It compiles, and nothing happens for other strings", "It compiles, but crashes for other strings", "It falls through to the next case"],
      answer: 0,
      why: "A `switch` must handle every possible value. A `String` can be anything, so you need a `default` case."
    }
  ]
});

GUIDE.add({
  id: "swift-functions",
  section: "swift",
  order: 3,
  title: "Functions & closures",
  navTitle: "Functions & closures",
  rn: ["function", "arrow functions", "default parameters", "rest parameters", "callbacks", "Array.sort"],
  swift: ["func", "argument labels", "inout", "closures", "$0", "trailing closures", "@escaping", "sorted(by:)"],
  summary: "How to write and call functions in Swift: argument labels, default values, `inout` and return values. Then closures, the Swift version of arrow functions, and the trailing closure syntax that SwiftUI uses on almost every line.",
  minutes: 35,
  blocks: [
    { t: "h", text: "Declaring a function" },
    { t: "p", text: "A function starts with the keyword `func`. Each parameter has a name and a type, written like in TypeScript. The return type comes after an arrow `->`, not after a colon. A function that returns nothing has no arrow at all." },
    {
      t: "compare",
      title: "A first function",
      rnLang: "ts",
      rn: `function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

function logVisit(): void {
  console.log("Someone visited");
}

console.log(greet("Ada"));
logVisit();
// Hello, Ada!
// Someone visited`,
      swift: String.raw`func greet(name: String) -> String {
    return "Hello, \(name)!"
}

func logVisit() {
    print("Someone visited")
}

print(greet(name: "Ada"))
logVisit()
// Hello, Ada!
// Someone visited`,
      check: "run",
      note: "Look at the call: `greet(name: \"Ada\")`. In Swift, the caller writes the parameter name too. This name is called an *argument label*."
    },
    { t: "p", text: "The label is part of the call. If you leave it out, the build fails." },
    {
      t: "code",
      check: "error",
      expect: "missing argument label 'name:' in call",
      code: String.raw`func greet(name: String) -> String {
    return "Hello, \(name)!"
}

let message = greet("Ada")`,
      note: "Error: *Missing argument label 'name:' in call*. Xcode offers a **Fix** button that adds `name:` for you."
    },

    { t: "h", text: "Argument labels" },
    { t: "p", text: "Each parameter can have two names:\n\nThe **argument label** is used by the caller, in the call.\n\nThe **parameter name** is used inside the function.\n\nIf you write one name, it is used for both. If you write two names, the first is the label and the second is the parameter name. If the label is `_` (an underscore), the caller writes no label." },
    {
      t: "compare",
      title: "Calls that read like a sentence",
      rnLang: "ts",
      rn: `function send(message: string, to: string, at: string) {
  console.log(\`To \${to} at \${at}: \${message}\`);
}

// Which text is which? The call does not say.
send("Running late", "Sam", "9:05");
// To Sam at 9:05: Running late`,
      swift: String.raw`func send(_ message: String, to person: String, at time: String) {
    print("To \(person) at \(time): \(message)")
}

// The labels explain each value.
send("Running late", to: "Sam", at: "9:05")
// To Sam at 9:05: Running late`,
      check: "run",
      note: "Inside the function, the code uses `person` and `time`. The caller sees `to:` and `at:`. Each name fits its place."
    },
    {
      t: "table",
      head: ["Declaration", "How you call it", "Name inside the function"],
      rows: [
        ["`func greet(name: String)`", "`greet(name: \"Ada\")`", "`name`"],
        ["`func greet(_ name: String)`", "`greet(\"Ada\")`", "`name`"],
        ["`func send(to person: String)`", "`send(to: \"Sam\")`", "`person`"],
        ["`func move(from start: Int, to end: Int)`", "`move(from: 1, to: 5)`", "`start` and `end`"]
      ]
    },
    { t: "p", text: "Apple's own APIs follow this style everywhere: `names.contains(\"Ada\")`, `list.remove(at: 0)`, `Text(\"Hello\")`. The first argument often has no label when the function name already says what it is.\n\nIn documentation and in Xcode, a function's full name includes its labels: `send(_:to:at:)`. Each colon is one parameter, and `_` is a parameter without a label." },
    { t: "rn", title: "Like an options object, without the object", text: "In TypeScript, you might write `send({ message, to: \"Sam\", at: \"9:05\" })` to make a call clear. Swift labels give you the same clarity. The order of the arguments still matters, though: you must write them in the order of the declaration." },

    { t: "h", text: "Default values and variadic parameters" },
    { t: "p", text: "A parameter can have a **default value**. The caller can then leave that argument out. Because every argument has a label, you can leave out any of them, not only the last ones.\n\nA **variadic parameter** accepts any number of values, like a rest parameter (`...numbers`) in TypeScript. You write three dots after the type. Inside the function, the parameter is an array." },
    {
      t: "compare",
      rnLang: "ts",
      rn: `function makeCoffee(size = "medium", sugar = 0): string {
  return \`\${size} coffee, \${sugar} sugar\`;
}
console.log(makeCoffee());
console.log(makeCoffee("large"));
console.log(makeCoffee(undefined, 2));

function average(...numbers: number[]): number {
  const sum = numbers.reduce((a, b) => a + b, 0);
  return sum / numbers.length;
}
console.log(average(4, 8, 6));   // 6`,
      swift: String.raw`func makeCoffee(size: String = "medium", sugar: Int = 0) -> String {
    return "\(size) coffee, \(sugar) sugar"
}
print(makeCoffee())
print(makeCoffee(size: "large"))
print(makeCoffee(sugar: 2))

func average(_ numbers: Double...) -> Double {
    var sum = 0.0
    for number in numbers {
        sum += number
    }
    return sum / Double(numbers.count)
}
print(average(4, 8, 6))          // 6.0`,
      check: "run",
      note: "The three coffee lines print *medium coffee, 0 sugar*, *large coffee, 0 sugar* and *medium coffee, 2 sugar*. In Swift you skip `size` by leaving it out. You never pass `undefined`."
    },

    { t: "h", text: "inout parameters" },
    { t: "p", text: "Inside a function, every parameter is a constant. You cannot change it." },
    {
      t: "code",
      check: "error",
      expect: "cannot assign to value: 'number' is a 'let' constant",
      code: String.raw`func double(_ number: Int) {
    number = number * 2
}`,
      note: "Error: *Cannot assign to value: 'number' is a 'let' constant*."
    },
    { t: "p", text: "Usually you return a new value instead. But if a function really must change the caller's variable, mark the parameter `inout`. The caller then puts `&` before the variable, to show that the function may change it. The variable must be a `var`." },
    {
      t: "compare",
      rnLang: "ts",
      rn: `// TypeScript cannot change a caller's number.
// You return the new value instead.
function addBonus(score: number, bonus: number): number {
  return score + bonus;
}

let score = 70;
score = addBonus(score, 15);
console.log(score);   // 85`,
      swift: String.raw`func addBonus(to score: inout Int, bonus: Int) {
    score += bonus
}

var score = 70
addBonus(to: &score, bonus: 15)
print(score)          // 85`,
      check: "run"
    },
    { t: "tip", title: "Prefer returning a value", text: "A function that returns a new value is clearer to read and to test. Use `inout` rarely. Note that SwiftUI's `$name` bindings are a different thing, even though they also let a view change your data. See [useState → @State](#state)." },

    { t: "h", text: "Return values" },
    { t: "p", text: "If the whole body of a function is one expression, you can leave out `return`. This is called an **implicit return**. It is like an arrow function without braces in TypeScript. It is also why a SwiftUI `body` has no `return`.\n\nTo return several values, return a tuple. You can name its parts in the return type." },
    {
      t: "compare",
      title: "Implicit return and returning a tuple",
      rnLang: "ts",
      rn: `const square = (x: number) => x * x;

function minMax(numbers: number[]) {
  let low = numbers[0];
  let high = numbers[0];
  for (const n of numbers) {
    if (n < low) low = n;
    if (n > high) high = n;
  }
  return { min: low, max: high };
}

console.log(square(9));                // 81
const range = minMax([8, 3, 12, 5]);
console.log(range.min, range.max);     // 3 12
const { min, max } = minMax([40, 10]);
console.log(min, max);                 // 10 40`,
      swift: String.raw`func square(_ x: Int) -> Int {
    x * x                              // one expression, no return
}

func minMax(of numbers: [Int]) -> (min: Int, max: Int) {
    var low = numbers[0]
    var high = numbers[0]
    for number in numbers {
        if number < low { low = number }
        if number > high { high = number }
    }
    return (low, high)
}

print(square(9))                       // 81
let range = minMax(of: [8, 3, 12, 5])
print(range.min, range.max)            // 3 12
let (low, high) = minMax(of: [40, 10])
print(low, high)                       // 10 40`,
      check: "run",
      note: "`minMax` crashes if the array is empty, because `numbers[0]` does not exist. [Optionals](#swift-optionals) shows how to return `nil` in that case instead."
    },
    { t: "tip", title: "Unused results get a warning", text: "If you call a function that returns a value and ignore the value, Xcode warns: *Result of call to 'square' is unused*. If you really do not need it, write `_ = square(3)`." },

    { t: "h", text: "Functions are values" },
    { t: "p", text: "A function can be stored in a constant and passed to another function, like in JavaScript. A function's type is written as its parameter types in parentheses, an arrow, and the return type. For example, `(Int, Int) -> Int` is \"a function that takes two `Int` values and returns an `Int`\"." },
    {
      t: "compare",
      rnLang: "ts",
      rn: `const add = (a: number, b: number) => a + b;
const multiply = (a: number, b: number) => a * b;

function calculate(
  a: number, b: number,
  operation: (a: number, b: number) => number
): number {
  return operation(a, b);
}

console.log(calculate(6, 3, add));        // 9
console.log(calculate(6, 3, multiply));   // 18

const chosen = multiply;
console.log(chosen(2, 5));                // 10`,
      swift: String.raw`func add(_ a: Int, _ b: Int) -> Int { a + b }
func multiply(_ a: Int, _ b: Int) -> Int { a * b }

func calculate(_ a: Int, _ b: Int,
               using operation: (Int, Int) -> Int) -> Int {
    operation(a, b)
}

print(calculate(6, 3, using: add))        // 9
print(calculate(6, 3, using: multiply))   // 18
print(calculate(6, 3, using: -))          // 3

let chosen: (Int, Int) -> Int = multiply
print(chosen(2, 5))                       // 10`,
      check: "run",
      note: "Operators are functions too, so you can pass `-` or `+` directly. A function type has no labels, so you call `chosen(2, 5)` without them."
    },

    { t: "h", text: "Closures" },
    { t: "p", text: "A **closure** is a function without a name that you write inline. It is the Swift version of an arrow function.\n\nThe full form is `{ (parameters) -> ReturnType in statements }`. Everything sits inside the braces. The keyword `in` separates the parameters from the body." },
    {
      t: "compare",
      title: "Arrow functions and closures",
      rnLang: "ts",
      rn: `const double = (x: number): number => {
  return x * 2;
};
const triple = (x: number) => x * 3;
const sayHi = () => console.log("Hi");

console.log(double(4), triple(4));   // 8 12
sayHi();                             // Hi`,
      swift: String.raw`let double = { (x: Int) -> Int in
    return x * 2
}
let triple: (Int) -> Int = { x in x * 3 }
let sayHi = { print("Hi") }

print(double(4), triple(4))          // 8 12
sayHi()                              // Hi`,
      check: "run",
      note: "In `triple`, the type `(Int) -> Int` is written on the constant, so the closure can leave out the types. A closure with no parameters has no `in`."
    },
    { t: "p", text: "Most closures are passed directly to a function, such as `map`. `map` creates a new array by running the closure on each item. Swift already knows the types there, so you can make the closure much shorter. Here is the same closure, made shorter step by step." },
    {
      t: "code",
      check: "run",
      code: String.raw`let prices = [4.5, 12.0, 8.25]

// 1. The full form
let a = prices.map({ (price: Double) -> String in
    return "$\(price)"
})

// 2. map already knows the types, so leave them out
let b = prices.map({ price in "$\(price)" })

// 3. Shorthand names: $0 is the first argument
let c = prices.map({ "$\($0)" })

// 4. A trailing closure: move it after the call
let d = prices.map { "$\($0)" }

print(a)
print(d)
print(a == b && b == c && c == d)`,
      output: "[\"$4.5\", \"$12.0\", \"$8.25\"]\n[\"$4.5\", \"$12.0\", \"$8.25\"]\ntrue",
      note: "`$0` is the first argument, `$1` the second, and so on. Use them for short closures. When a closure is longer than a line or two, give the arguments real names."
    },

    { t: "h", text: "Trailing closure syntax" },
    { t: "p", text: "This is the most important part of this page for SwiftUI.\n\nWhen the **last argument** of a function is a closure, you can write that closure **after the closing parenthesis** instead of inside it. This is called a **trailing closure**. If the closure is the only argument, you can also drop the empty parentheses `()`.\n\nThe call means exactly the same thing. Only the way you write it changes." },
    {
      t: "code",
      check: "run",
      code: String.raw`func repeatTask(times: Int, task: (Int) -> Void) {
    for round in 1...times {
        task(round)
    }
}

// The closure inside the parentheses, with its label
repeatTask(times: 2, task: { round in
    print("Normal call, round \(round)")
})

// The same call with a trailing closure: no label, after the )
repeatTask(times: 2) { round in
    print("Trailing closure, round \(round)")
}`,
      output: "Normal call, round 1\nNormal call, round 2\nTrailing closure, round 1\nTrailing closure, round 2"
    },
    { t: "p", text: "When a function takes two or more closures at the end, the first one is written without a label. Each one after it gets its label, then a colon. These are **multiple trailing closures**." },
    {
      t: "code",
      check: "run",
      code: String.raw`func loadProfile(id: Int, onSuccess: (String) -> Void, onFailure: (String) -> Void) {
    if id > 0 {
        onSuccess("user \(id)")
    } else {
        onFailure("invalid id")
    }
}

loadProfile(id: 7) { name in
    print("Loaded \(name)")
} onFailure: { message in
    print("Error: \(message)")
}

loadProfile(id: -1) { name in
    print("Loaded \(name)")
} onFailure: { message in
    print("Error: \(message)")
}`,
      output: "Loaded user 7\nError: invalid id"
    },
    { t: "p", text: "Now read SwiftUI code with new eyes. `Button`'s last parameter is a closure called `action`. So all of these buttons do the same thing." },
    {
      t: "code",
      file: "SaveButtons.swift",
      check: "ios",
      code: String.raw`import SwiftUI

struct SaveButtons: View {
    func save() {
        print("Saved")
    }

    var body: some View {
        VStack(spacing: 12) {
            // 1. The action closure inside the parentheses
            Button("Save", action: { save() })

            // 2. The same button with a trailing closure
            Button("Save") {
                save()
            }

            // 3. Passing the function itself, no closure needed
            Button("Save", action: save)

            // 4. Multiple trailing closures: the action, then label:
            Button {
                save()
            } label: {
                Label("Save", systemImage: "square.and.arrow.down")
            }
        }
    }
}

#Preview {
    SaveButtons()
}`,
      note: "`VStack(spacing: 12) { ... }` is a trailing closure too. The views inside the braces are the content of the stack."
    },
    { t: "rn", title: "The callback prop moves outside", text: "In React Native you pass a callback as a prop: `<Button title=\"Save\" onPress={() => save()} />`. In SwiftUI the callback is usually the trailing closure: `Button(\"Save\") { save() }`.\n\nWhen you see `{ }` right after a call, ask yourself: \"Which closure parameter of this function is this?\" Option-click the function name in Xcode to see its parameters." },

    { t: "h", text: "Capturing values" },
    { t: "p", text: "A closure can use the variables around the place where you wrote it. It *captures* them: it keeps them alive, and it sees and makes changes to them. JavaScript closures work the same way, so this example should feel familiar." },
    {
      t: "compare",
      title: "A counter made with a closure",
      rnLang: "ts",
      rn: `function makeCounter() {
  let count = 0;
  return () => {
    count += 1;
    return count;
  };
}

const next = makeCounter();
console.log(next(), next(), next());   // 1 2 3
const other = makeCounter();
console.log(other());                  // 1`,
      swift: String.raw`func makeCounter() -> () -> Int {
    var count = 0
    return {
        count += 1
        return count
    }
}

let next = makeCounter()
print(next(), next(), next())   // 1 2 3
let other = makeCounter()
print(other())                  // 1`,
      check: "run",
      note: "Read `-> () -> Int` as \"returns a function that takes nothing and returns an `Int`\". Each counter has its own `count`."
    },
    { t: "warn", title: "Closures and classes", text: "A closure keeps the things it captures alive. If a class stores a closure, and that closure uses `self`, they keep each other alive forever. This is a memory leak. The fix is to capture `self` weakly with `[weak self] in`. SwiftUI views are structs, so you mostly meet this in your own model classes." },

    { t: "h", text: "@escaping in one paragraph" },
    { t: "p", text: "Swift checks whether a closure parameter is used only while the function runs, or kept for later. By default, a closure parameter is *non-escaping*: the function can only call it before it returns. If the function stores the closure, or calls it later (for example when a download finishes), the closure *escapes* the function. Then you must mark its type `@escaping`. If you forget, the compiler stops with *Assigning non-escaping parameter 'handler' to an '@escaping' closure*, and adds the keyword when you click **Fix**. You see `@escaping` mostly on stored callbacks and on older completion-handler APIs. New code usually uses `async`/`await` instead. See [Errors & async/await](#swift-async)." },
    {
      t: "code",
      check: "run",
      code: String.raw`var saveHandlers: [() -> Void] = []

func onSave(_ handler: @escaping () -> Void) {
    saveHandlers.append(handler)    // kept for later, so it escapes
}

onSave { print("Update the badge") }
onSave { print("Play a sound") }

print("Saving...")
for handler in saveHandlers {
    handler()
}`,
      output: "Saving...\nUpdate the badge\nPlay a sound"
    },

    { t: "h", text: "Sorting with sorted(by:)" },
    { t: "p", text: "Sorting shows closures in daily use. `sorted()` returns a new, sorted array. `sorted(by:)` takes a closure that answers one question: **should the first item come before the second?** It returns a `Bool`, not a number like the comparator in JavaScript." },
    {
      t: "compare",
      rnLang: "ts",
      rn: `const names = ["Zoe", "Amara", "Li", "Kofi"];
console.log([...names].sort());
// ["Amara", "Kofi", "Li", "Zoe"]

const scores = [72, 95, 88];
console.log([...scores].sort((a, b) => b - a));
// [95, 88, 72]

const byLength = [...names].sort((a, b) => a.length - b.length);
console.log(byLength);
// ["Li", "Zoe", "Kofi", "Amara"]

const queue = [3, 1, 2];
queue.sort();            // changes queue itself
console.log(queue);      // [1, 2, 3]`,
      swift: String.raw`let names = ["Zoe", "Amara", "Li", "Kofi"]
print(names.sorted())
// ["Amara", "Kofi", "Li", "Zoe"]

let scores = [72, 95, 88]
print(scores.sorted(by: >))
// [95, 88, 72]

let byLength = names.sorted { $0.count < $1.count }
print(byLength)
// ["Li", "Zoe", "Kofi", "Amara"]

var queue = [3, 1, 2]
queue.sort()             // changes queue itself (must be a var)
print(queue)             // [1, 2, 3]`,
      check: "run",
      note: "`sorted(by: >)` passes the `>` operator as the closure: \"the first comes before the second if it is bigger\". That gives the biggest first."
    },
    { t: "p", text: "Sorting a list of records by one field is very common. Here the records are tuples. With structs, which you meet later, the code is the same." },
    {
      t: "code",
      check: "run",
      code: String.raw`let players = [(name: "Kofi", points: 12), (name: "Amara", points: 30), (name: "Li", points: 21)]

let ranking = players.sorted { $0.points > $1.points }

for player in ranking {
    print(player.name, player.points)
}`,
      output: "Amara 30\nLi 21\nKofi 12"
    },
    { t: "rn", title: "Two sorting traps from JavaScript", text: "JavaScript's `sort()` changes the original array. Swift's `sorted()` never does. It returns a new array, so it works on a `let` array. Use `sort()` when you want to change a `var` array in place.\n\nJavaScript's default `sort()` compares numbers as text, so `[10, 9, 1].sort()` gives `[1, 10, 9]`. Swift sorts numbers as numbers: `[10, 9, 1].sorted()` gives `[1, 9, 10]`." },

    { t: "h", text: "TypeScript to Swift, line by line" },
    {
      t: "map",
      rows: [
        ["`function f(x: number): string`", "`func f(x: Int) -> String`", "The return type comes after `->`."],
        ["`f(5)`", "`f(x: 5)`", "The argument label is part of the call."],
        ["a call without labels", "`func f(_ x: Int)`, called as `f(5)`", "`_` removes the label."],
        ["an options object `{ to, at }`", "`func send(to person: String, at time: String)`", "A label for the caller, a name for inside."],
        ["`size = \"medium\"`", "`size: String = \"medium\"`", "Skip any argument that has a default."],
        ["`...numbers: number[]`", "`_ numbers: Double...`", "Inside the function, it is an array."],
        ["return a new value", "`inout` parameter, call with `&value`", "Changes the caller's `var`. Use it rarely."],
        ["`: void`", "no `->`, or `-> Void`", ""],
        ["`return { min, max }`", "`-> (min: Int, max: Int)`", "Return a tuple, or a struct."],
        ["`(x) => x * 2`", "`{ x in x * 2 }`", "`in` separates parameters from the body."],
        ["`(x) => x * 2` (short)", "`{ $0 * 2 }`", "Shorthand argument names."],
        ["`(a: number) => number` (a type)", "`(Int) -> Int`", "Function types have no labels."],
        ["`onPress={() => save()}`", "`Button(\"Save\") { save() }`", "A trailing closure after the call."],
        ["two callback props", "`{ ... } onFailure: { ... }`", "Multiple trailing closures."],
        ["closures capture variables", "the same", "Use `[weak self]` when a class stores the closure."],
        ["a callback stored for later", "`@escaping () -> Void`", "The compiler tells you when it is needed."],
        ["`[...list].sort((a, b) => a - b)`", "`list.sorted { $0 < $1 }` or `list.sorted(by: <)`", "The closure returns a `Bool`."],
        ["`list.sort()` (changes the list)", "`list.sort()` on a `var`", "`sorted()` returns a new array."]
      ]
    },

    {
      t: "exercise",
      title: "Split the bill",
      prompt: "Write a function `split(bill:between:tipPercent:)` that returns a tuple `(total: Double, perPerson: Double)`.\n\n- `bill` is a `Double`.\n\n- The caller writes `between:`, but inside the function the parameter is called `people`. It is an `Int`.\n\n- `tipPercent` is a `Double` with a default value of `10`.\n\nThe total is the bill plus the tip: `bill + bill * tipPercent / 100`. Then print exactly:\n\n`Total 99.0, each 33.0`\n\n`Total 108.0, each 36.0`\n\nfor `split(bill: 90, between: 3)` and `split(bill: 90, between: 3, tipPercent: 20)`.",
      hint: "The declaration starts like this: `func split(bill: Double, between people: Int, tipPercent: Double = 10) -> (total: Double, perPerson: Double)`. Remember to convert `people` with `Double(people)` before you divide.",
      solution: String.raw`func split(bill: Double, between people: Int, tipPercent: Double = 10) -> (total: Double, perPerson: Double) {
    let total = bill + bill * tipPercent / 100
    return (total, total / Double(people))
}

let normal = split(bill: 90, between: 3)
print("Total \(normal.total), each \(normal.perPerson)")

let generous = split(bill: 90, between: 3, tipPercent: 20)
print("Total \(generous.total), each \(generous.perPerson)")`,
      check: "run",
      output: "Total 99.0, each 33.0\nTotal 108.0, each 36.0",
      explain: "`between people: Int` gives the parameter two names: `between` for the caller, `people` for the code inside. The default value lets the first call leave out `tipPercent`."
    },
    {
      t: "exercise",
      title: "Shortest task first",
      prompt: "You have this list of tasks:\n\n`let tasks = [(title: \"Pay rent\", minutes: 5), (title: \"Write report\", minutes: 90), (title: \"Call Sam\", minutes: 15)]`\n\nSort it from the shortest task to the longest with `sorted` and a trailing closure that uses `$0` and `$1`. Then print each task like this:\n\n`Pay rent (5 min)`\n\n`Call Sam (15 min)`\n\n`Write report (90 min)`",
      hint: "`tasks.sorted { $0.minutes < $1.minutes }` gives a new array. Loop over it with `for task in ...`.",
      solution: String.raw`let tasks = [(title: "Pay rent", minutes: 5), (title: "Write report", minutes: 90), (title: "Call Sam", minutes: 15)]

let shortestFirst = tasks.sorted { $0.minutes < $1.minutes }

for task in shortestFirst {
    print("\(task.title) (\(task.minutes) min)")
}`,
      check: "run",
      output: "Pay rent (5 min)\nCall Sam (15 min)\nWrite report (90 min)",
      explain: "The closure answers \"should `$0` come before `$1`?\". It returns `true` when the first task is shorter, so shorter tasks come first."
    },
    {
      t: "quiz",
      q: "Given `func send(_ message: String, to person: String)`, which call compiles?",
      options: ["`send(\"Hi\", to: \"Sam\")`", "`send(message: \"Hi\", to: \"Sam\")`", "`send(\"Hi\", person: \"Sam\")`", "`send(\"Hi\", \"Sam\")`"],
      answer: 0,
      why: "The first parameter has the label `_`, so the caller writes no label. The second parameter's label is `to`. The name `person` is only used inside the function."
    },
    {
      t: "quiz",
      q: "What is the `{ save() }` part in `Button(\"Save\") { save() }`?",
      options: ["The button's `action` closure, written as a trailing closure", "The button's label", "A JSX child of the button", "Code that runs when the button first appears"],
      answer: 0,
      why: "`action` is the last parameter of `Button(_:action:)`, so you can write the closure after the parentheses. It runs each time the user taps the button."
    }
  ]
});

GUIDE.add({
  id: "swift-collections",
  section: "swift",
  order: 4,
  title: "Arrays, dictionaries & sets",
  navTitle: "Arrays, dictionaries & sets",
  rn: ["Array", "push", "map / filter / reduce", "find", "Record", "Map", "Set"],
  swift: ["Array", "Dictionary", "Set", "append", "compactMap", "first(where:)", "allSatisfy", "Dictionary(grouping:by:)"],
  summary: "Swift's three collection types: arrays, dictionaries and sets. They look like JavaScript's, but they are values that are copied, not shared references. Reading a missing item gives a crash or an optional, never `undefined`.",
  minutes: 35,
  blocks: [
    { t: "h", text: "Arrays" },
    { t: "p", text: "An **array** is an ordered list of values. In Swift, all the values in one array have the same type. You write the type as the item type in square brackets: `[String]` is \"an array of strings\". It is the same as `string[]` in TypeScript." },
    {
      t: "compare",
      title: "Creating and reading arrays",
      rnLang: "ts",
      rn: `const fruits: string[] = ["apple", "pear"];
const empty: number[] = [];

console.log(fruits.length);        // 2
console.log(fruits[0]);            // apple
console.log(empty.length === 0);   // true`,
      swift: String.raw`let fruits: [String] = ["apple", "pear"]
let empty: [Int] = []

print(fruits.count)                // 2
print(fruits[0])                   // apple
print(empty.isEmpty)               // true`,
      check: "run",
      note: "Swift can infer `[String]` from the values, so `let fruits = [\"apple\", \"pear\"]` is enough. An empty array gives no clue, so it needs a type: `[Int] = []`, or `[Int]()`."
    },
    { t: "p", text: "Mixing types in one array does not compile. This protects you from a list where some items are numbers and some are text." },
    {
      t: "code",
      check: "error",
      expect: "heterogeneous collection literal could only be inferred to '[Any]'",
      code: String.raw`let mixed = [1, "two", 3]`,
      note: "Error: *Heterogeneous collection literal could only be inferred to '[Any]'; add explicit type annotation if this is intentional*. *Heterogeneous* means \"of different kinds\". You could write `[Any]`, but then you lose the type checks. Usually you want an enum or a struct instead."
    },
    { t: "p", text: "A `let` array can never change: you cannot add, remove or replace items. To change it, declare it with `var`." },
    {
      t: "code",
      check: "error",
      expect: "cannot use mutating member on immutable value: 'fruits' is a 'let' constant",
      code: String.raw`let fruits = ["apple", "pear"]

func addFruit() {
    fruits.append("kiwi")
}`,
      note: "Error: *Cannot use mutating member on immutable value: 'fruits' is a 'let' constant*. A *mutating* method is one that changes the value it is called on."
    },

    { t: "h", text: "Arrays are values, not references" },
    { t: "p", text: "This is the biggest difference from JavaScript. In JavaScript, an array is an object, and `const copy = original` gives you a second name for **the same array**. In Swift, an array is a **value type**. Assigning it, or passing it to a function, gives you **a separate copy**. Changing the copy never changes the original." },
    {
      t: "compare",
      title: "Copying an array",
      rnLang: "ts",
      rn: `const original = ["milk", "eggs"];
const copy = original;        // the same array
copy.push("bread");

console.log(original);        // ["milk", "eggs", "bread"]
console.log(copy);            // ["milk", "eggs", "bread"]`,
      swift: String.raw`let original = ["milk", "eggs"]
var copy = original           // a separate copy
copy.append("bread")

print(original)               // ["milk", "eggs"]
print(copy)                   // ["milk", "eggs", "bread"]`,
      check: "run",
      note: "In Swift, `original` did not change. Dictionaries, sets, strings and structs work the same way."
    },
    { t: "p", text: "The same happens when you pass an array to a function. The function gets its own copy. If it wants to make a changed list, it returns the new one." },
    {
      t: "code",
      check: "run",
      code: String.raw`func addSnack(to list: [String]) -> [String] {
    var updated = list        // the parameter is a constant, so copy it into a var
    updated.append("apples")
    return updated
}

let shopping = ["milk"]
let newList = addSnack(to: shopping)

print(shopping)
print(newList)`,
      output: "[\"milk\"]\n[\"milk\", \"apples\"]"
    },
    { t: "rn", title: "No more spread copies", text: "In React you write `setItems([...items, newItem])` so that you never change the old array by accident. In Swift you get this safety for free. Every `var` holds its own value. SwiftUI uses this: when you change a value in `@State`, it knows that something changed and redraws the view." },
    { t: "tip", title: "Copies are cheap", text: "Swift does not copy all the items at the moment you assign. Both names share the same storage until one of them changes. Only then does Swift make the real copy. This is called *copy-on-write*, so passing arrays around is fast." },

    { t: "h", text: "Adding and removing items" },
    {
      t: "code",
      check: "run",
      code: String.raw`var playlist = ["Intro", "Sunrise"]

playlist.append("Night Drive")                 // add at the end
playlist.append(contentsOf: ["Rain", "Echo"])  // add several
playlist.insert("Opening", at: 0)              // add at a position
playlist += ["Outro"]                          // join another array
print(playlist)

let removed = playlist.remove(at: 1)           // returns the removed item
print(removed)

playlist.removeLast()                          // remove the last item
playlist.removeAll { $0.hasPrefix("R") }       // remove every match
print(playlist)

playlist[0] = "Welcome"                        // replace an item
print(playlist.count, playlist.indices)`,
      output: "[\"Opening\", \"Intro\", \"Sunrise\", \"Night Drive\", \"Rain\", \"Echo\", \"Outro\"]\nIntro\n[\"Opening\", \"Sunrise\", \"Night Drive\", \"Echo\"]\n4 0..<4",
      note: "`indices` is the range of valid positions, here `0..<4`."
    },
    {
      t: "table",
      head: ["TypeScript", "Swift", "Notes"],
      rows: [
        ["`list.push(x)`", "`list.append(x)`", ""],
        ["`list.push(...more)`", "`list.append(contentsOf: more)` or `list += more`", ""],
        ["`list.unshift(x)`", "`list.insert(x, at: 0)`", "`at:` can be any valid position."],
        ["`list.splice(i, 1)`", "`list.remove(at: i)`", "Returns the removed item."],
        ["`list.pop()`", "`list.removeLast()` or `list.popLast()`", "`removeLast()` crashes on an empty array. `popLast()` returns an optional."],
        ["`list = list.filter(x => !test(x))`", "`list.removeAll { test($0) }`", "Changes the array in place."],
        ["`list.length = 0`", "`list.removeAll()`", ""],
        ["`list[i] = x`", "`list[i] = x`", "The position must already exist."]
      ]
    },

    { t: "h", text: "Indexes: crashes and optionals" },
    { t: "p", text: "In JavaScript, reading a position that does not exist gives you `undefined`. In Swift it **crashes the app**. The compiler cannot catch this, because it does not know how long the array will be when the app runs." },
    {
      t: "code",
      check: "ios",
      code: String.raw`func showThirdScore() {
    let scores = [90, 85]
    print(scores[2])   // compiles, but crashes when it runs
}`,
      note: "This compiles. When it runs, the app stops with *Fatal error: Index out of range*, and Xcode highlights the line."
    },
    { t: "p", text: "So check the position before you read it. For the first and last item, use `first` and `last`. They return an **optional**: the item, or `nil` when the array is empty. `nil` means \"no value\", like `null`. Methods such as `min()` and `max()` also return optionals. The `??` operator gives a fallback value, and `if let` runs code only when there is a value. [Optionals](#swift-optionals) explains both in detail." },
    {
      t: "code",
      check: "run",
      code: String.raw`let scores = [90, 85]
let position = 2

if scores.indices.contains(position) {
    print(scores[position])
} else {
    print("No score at position \(position)")
}

let empty: [Int] = []
print(scores.first ?? 0, scores.last ?? 0)
print(empty.first ?? 0)

if let best = scores.max() {
    print("Best: \(best)")
}`,
      output: "No score at position 2\n90 85\n0\nBest: 90"
    },

    { t: "h", text: "map, filter and reduce" },
    { t: "p", text: "Swift arrays have the same transforming methods as JavaScript arrays. Each one takes a closure and returns a **new** array (or a single value for `reduce`). With trailing closures and `$0`, they are short. See [Functions & closures](#swift-functions) if `{ $0 * 2 }` looks strange." },
    {
      t: "compare",
      title: "Transforming a list",
      rnLang: "ts",
      rn: `const prices = [12, 5, 30, 8];

const doubled = prices.map((p) => p * 2);
const cheap = prices.filter((p) => p < 10);
const total = prices.reduce((sum, p) => sum + p, 0);
const labels = prices.map((p) => \`\${p} EUR\`);

console.log(doubled);   // [24, 10, 60, 16]
console.log(cheap);     // [5, 8]
console.log(total);     // 55
console.log(labels);    // ["12 EUR", "5 EUR", "30 EUR", "8 EUR"]`,
      swift: String.raw`let prices = [12, 5, 30, 8]

let doubled = prices.map { $0 * 2 }
let cheap = prices.filter { $0 < 10 }
let total = prices.reduce(0) { sum, price in sum + price }
let labels = prices.map { "\($0) EUR" }

print(doubled)          // [24, 10, 60, 16]
print(cheap)            // [5, 8]
print(total)            // 55
print(labels)           // ["12 EUR", "5 EUR", "30 EUR", "8 EUR"]`,
      check: "run",
      note: "`reduce` takes the start value first, then the closure. Because `+` is a function, `prices.reduce(0, +)` also works."
    },
    { t: "h3", text: "compactMap and flatMap" },
    { t: "p", text: "`compactMap` runs the closure on each item and **drops every `nil`** result. It is perfect for conversions that can fail, such as turning text into numbers. `flatMap` turns a list of lists into one flat list, like `flat()` and `flatMap` in JavaScript." },
    {
      t: "compare",
      rnLang: "ts",
      rn: `const typed = ["3", "abc", "7", ""];
const numbers = typed
  .map((t) => parseInt(t, 10))
  .filter((n) => !Number.isNaN(n));
console.log(numbers);                // [3, 7]

const weeks = [[1, 2], [3], [4, 5]];
console.log(weeks.flat());           // [1, 2, 3, 4, 5]

const tags = ["swift ui", "ios"];
console.log(tags.flatMap((t) => t.split(" ")));
// ["swift", "ui", "ios"]`,
      swift: String.raw`let typed = ["3", "abc", "7", ""]
let numbers = typed.compactMap { Int($0) }
print(numbers)                       // [3, 7]

let weeks = [[1, 2], [3], [4, 5]]
print(weeks.flatMap { $0 })          // [1, 2, 3, 4, 5]

let tags = ["swift ui", "ios"]
print(tags.flatMap { $0.split(separator: " ") })
// ["swift", "ui", "ios"]`,
      check: "run",
      note: "`Int(\"abc\")` and `Int(\"\")` return `nil`, so `compactMap` leaves them out. In JavaScript, `Number(\"\")` is `0`, which is a common bug. Swift does not have that problem."
    },
    { t: "p", text: "You can chain these methods, like in JavaScript. Put each step on its own line, starting with the dot." },
    {
      t: "code",
      check: "run",
      code: String.raw`let temperatures = [18.5, 24.0, 31.2, 27.8, 15.1]

let hotDays = temperatures
    .filter { $0 > 25 }
    .map { "\($0)°C" }

print(hotDays)
print("\(hotDays.count) hot days")`,
      output: "[\"31.2°C\", \"27.8°C\"]\n2 hot days"
    },

    { t: "h", text: "Searching, checking and sorting" },
    {
      t: "compare",
      title: "Questions you ask a list",
      rnLang: "ts",
      rn: `const scores = [72, 95, 88, 64];

scores.includes(88);                  // true
scores.find((s) => s > 90);           // 95
scores.findIndex((s) => s > 90);      // 1
scores.some((s) => s < 65);           // true
scores.every((s) => s >= 60);         // true
Math.min(...scores);                  // 64
Math.max(...scores);                  // 95`,
      swift: String.raw`let scores = [72, 95, 88, 64]

print(scores.contains(88))                            // true
print(scores.first(where: { $0 > 90 }) ?? 0)          // 95
print(scores.firstIndex(where: { $0 > 90 }) ?? -1)    // 1
print(scores.contains(where: { $0 < 65 }))            // true
print(scores.allSatisfy { $0 >= 60 })                 // true
print(scores.min() ?? 0)                              // 64
print(scores.max() ?? 0)                              // 95`,
      check: "run",
      note: "`first(where:)`, `firstIndex(where:)`, `min()` and `max()` return optionals, because nothing may match. That is why each one has `?? 0` or `?? -1` here. In real code you often write the closure as a trailing closure: `scores.first { $0 > 90 }`."
    },
    {
      t: "code",
      check: "run",
      code: String.raw`let names = ["Zoe", "Amara", "Li"]

print(names.sorted())                   // a new sorted array
print(names.sorted(by: >))              // biggest first
print(Array(names.reversed()))          // reversed order
print(names.joined(separator: ", "))    // one string
print(names.prefix(2))                  // the first two
print(names.dropFirst())                // all but the first`,
      output: "[\"Amara\", \"Li\", \"Zoe\"]\n[\"Zoe\", \"Li\", \"Amara\"]\n[\"Li\", \"Amara\", \"Zoe\"]\nZoe, Amara, Li\n[\"Zoe\", \"Amara\"]\n[\"Amara\", \"Li\"]",
      note: "`reversed()` gives a light view of the array in reverse order, not a new array. Wrap it in `Array(...)` when you want to keep or print it. `sorted(by:)` is explained in [Functions & closures](#swift-functions)."
    },

    { t: "h", text: "for-in or forEach" },
    { t: "p", text: "Swift arrays have a `forEach` method, like JavaScript. But most Swift code uses a `for-in` loop, because it can use `break` and `continue`. Inside `forEach`, `return` only leaves the closure for the current item, exactly like in JavaScript." },
    {
      t: "compare",
      rnLang: "ts",
      rn: `const cart = ["tea", "milk", "STOP", "bread"];

for (const item of cart) {
  if (item === "STOP") break;      // leaves the loop
  console.log(item);
}

cart.forEach((item) => {
  if (item === "STOP") return;     // skips only this item
  console.log(item);
});`,
      swift: String.raw`let cart = ["tea", "milk", "STOP", "bread"]

for item in cart {
    if item == "STOP" { break }    // leaves the loop
    print(item)
}

cart.forEach { item in
    if item == "STOP" { return }   // skips only this item
    print(item)
}`,
      check: "run",
      note: "The loop prints *tea* and *milk*. The `forEach` prints *tea*, *milk* and *bread*."
    },
    { t: "tip", title: "ForEach with a capital F is a view", text: "In SwiftUI you will meet `ForEach(items) { item in ... }`. That is not this method. It is a view that builds one row for each item, like `items.map(item => <Row />)` in JSX. See [FlatList → List](#flatlist)." },

    { t: "h", text: "Dictionaries" },
    { t: "p", text: "A **dictionary** stores values by key. It is like a TypeScript object used as a lookup table, a `Record<string, number>`, or a `Map`. All keys have one type and all values have one type. You write the type as `[KeyType: ValueType]`, for example `[String: Int]`.\n\nThe empty dictionary is written `[:]`." },
    {
      t: "compare",
      title: "Reading and changing a dictionary",
      rnLang: "ts",
      rn: `const stock: Record<string, number> = { apples: 12, pears: 0 };

console.log(stock["apples"]);        // 12
console.log(stock["kiwis"]);         // undefined

stock["kiwis"] = 5;                  // add
stock["apples"] = 10;                // update
delete stock["pears"];               // remove
console.log(Object.keys(stock).length);   // 2`,
      swift: String.raw`var stock: [String: Int] = ["apples": 12, "pears": 0]

print(stock["apples"] ?? 0)          // 12
print(stock["kiwis"] ?? 0)           // 0 (the key is missing)

stock["kiwis"] = 5                   // add
stock["apples"] = 10                 // update
stock["pears"] = nil                 // remove
print(stock.count)                   // 2`,
      check: "run",
      note: "Setting a key to `nil` removes it. `stock.removeValue(forKey: \"pears\")` does the same and returns the old value."
    },
    { t: "p", text: "Reading a key always gives you an **optional**, because the key might not be there. You cannot use it as a plain `Int` until you deal with the missing case." },
    {
      t: "code",
      check: "error",
      expect: "value of optional type 'Int?' must be unwrapped to a value of type 'Int'",
      code: String.raw`let stock = ["apples": 12, "pears": 0]
let apples: Int = stock["apples"]`,
      note: "Error: *Value of optional type 'Int?' must be unwrapped to a value of type 'Int'*. Fix it with a fallback, `stock[\"apples\"] ?? 0`, or with `if let`. See [Optionals](#swift-optionals)."
    },
    { t: "h3", text: "Counting with a default value" },
    { t: "p", text: "`dict[key, default: 0]` reads the value, or `0` if the key is missing. You can also change the value through it. This makes counting very short." },
    {
      t: "compare",
      rnLang: "ts",
      rn: `const words = ["tea", "milk", "tea", "bread", "tea"];
const counts: Record<string, number> = {};

for (const word of words) {
  counts[word] = (counts[word] ?? 0) + 1;
}
console.log(counts["tea"], counts["milk"]);   // 3 1`,
      swift: String.raw`let words = ["tea", "milk", "tea", "bread", "tea"]
var counts: [String: Int] = [:]

for word in words {
    counts[word, default: 0] += 1
}
print(counts["tea"] ?? 0, counts["milk"] ?? 0)   // 3 1`,
      check: "run"
    },
    { t: "h3", text: "Looping over a dictionary" },
    {
      t: "compare",
      rnLang: "ts",
      rn: `const capitals: Record<string, string> = {
  Ghana: "Accra", Kenya: "Nairobi", Peru: "Lima",
};

for (const [country, city] of Object.entries(capitals)) {
  console.log(country, city);    // in the order you wrote them
}

console.log(Object.keys(capitals).sort());
// ["Ghana", "Kenya", "Peru"]`,
      swift: String.raw`let capitals = ["Ghana": "Accra", "Kenya": "Nairobi", "Peru": "Lima"]

for (country, city) in capitals {
    print(country, city)         // the order can change on every run
}

for country in capitals.keys.sorted() {
    print(country, capitals[country] ?? "?")   // Ghana, Kenya, Peru
}`,
      check: "run",
      note: "Each turn of `for (key, value) in dictionary` gives you one key and its value. `keys` and `values` give you all keys or all values."
    },
    { t: "warn", title: "Dictionaries and sets have no order", text: "JavaScript objects and `Map` keep the order in which you added the keys. Swift dictionaries and sets do not. The order you get can even be different each time the app runs. When order matters, sort the keys first, or store your data in an array." },
    { t: "h3", text: "mapValues, filter and grouping" },
    {
      t: "code",
      check: "run",
      code: String.raw`let pricesInCents = ["tea": 350, "cake": 425, "juice": 300]

// mapValues changes every value and keeps the keys
let pricesInEuros = pricesInCents.mapValues { Double($0) / 100 }
print(pricesInEuros["cake"] ?? 0)

// filter keeps the pairs that match; $0.key and $0.value
let cheap = pricesInCents.filter { $0.value < 400 }
print(cheap.keys.sorted())

// Dictionary(grouping:by:) builds a dictionary of arrays
let names = ["Ama", "Ben", "Abel", "Bea", "Cleo"]
let byLetter = Dictionary(grouping: names) { String($0.prefix(1)) }
for letter in byLetter.keys.sorted() {
    print(letter, byLetter[letter] ?? [])
}`,
      output: "4.25\n[\"juice\", \"tea\"]\nA [\"Ama\", \"Abel\"]\nB [\"Ben\", \"Bea\"]\nC [\"Cleo\"]",
      note: "`Dictionary(grouping:by:)` is like `Object.groupBy` or lodash's `groupBy`. The closure returns the key for each item. Inside each group, the items keep their original order."
    },

    { t: "h", text: "Sets" },
    { t: "p", text: "A **set** stores unique values with no order. Checking whether a set contains a value is very fast, even for a large set. It is like `Set` in JavaScript, with built-in methods for combining sets." },
    {
      t: "compare",
      title: "Sets",
      rnLang: "ts",
      rn: `const tags = new Set(["swift", "ios", "swift"]);
console.log(tags.size);               // 2
console.log(tags.has("ios"));         // true
tags.add("xcode");
tags.delete("ios");

const mine = new Set(["swift", "ui", "ios"]);
const yours = new Set(["ios", "android"]);
const both = [...mine].filter((t) => yours.has(t));
const all = new Set([...mine, ...yours]);
console.log(both);                    // ["ios"]
console.log(all.size);                // 4`,
      swift: String.raw`var tags: Set = ["swift", "ios", "swift"]
print(tags.count)                     // 2
print(tags.contains("ios"))           // true
tags.insert("xcode")
tags.remove("ios")

let mine: Set = ["swift", "ui", "ios"]
let yours: Set = ["ios", "android"]
print(mine.intersection(yours))       // ["ios"]
print(mine.union(yours).count)        // 4
print(mine.subtracting(yours).sorted())   // ["swift", "ui"]`,
      check: "run",
      note: "Write the `: Set` annotation. Without it, the square brackets make an array. Swift still infers that the items are strings."
    },
    {
      t: "code",
      check: "run",
      code: String.raw`// Remove duplicates from an array
let visited = ["Accra", "Lima", "Accra", "Oslo", "Lima"]
let unique = Set(visited)
print(unique.count)
print(unique.sorted())

// Compare two sets
let required: Set = ["name", "email"]
let filled: Set = ["name", "email", "phone"]
print(required.isSubset(of: filled))
print(filled.subtracting(required))`,
      output: "3\n[\"Accra\", \"Lima\", \"Oslo\"]\ntrue\n[\"phone\"]",
      note: "`Set(array)` removes duplicates, but it also loses the order. Call `sorted()` when you need a stable order again."
    },

    { t: "h", text: "Which collection should you use?" },
    {
      t: "table",
      head: ["Need", "Use", "Example"],
      rows: [
        ["An ordered list, duplicates allowed, read by position", "`Array`", "Messages in a chat, steps in a recipe"],
        ["Look up a value by a key", "`Dictionary`", "Stock per product, settings by name"],
        ["Unique values, fast \"is it in there?\" checks", "`Set`", "Selected tags, IDs of favorite items"],
        ["A list of records shown in a list on screen", "An `Array` of structs", "See [Structs, classes & extensions](#swift-structs)"]
      ]
    },

    { t: "h", text: "TypeScript to Swift, line by line" },
    {
      t: "map",
      rows: [
        ["`string[]`", "`[String]`", "All items have one type."],
        ["`const list = []` (empty)", "`var list: [Int] = []`", "An empty collection needs a type."],
        ["a `const` array can still `push`", "a `let` array cannot change", "Use `var` for an array you change."],
        ["`b = a` shares one array", "`var b = a` makes a copy", "Arrays, dictionaries and sets are values."],
        ["`list.length`", "`list.count`, `list.isEmpty`", ""],
        ["`list[99]` is `undefined`", "`list[99]` crashes", "Check with `list.indices.contains(i)`."],
        ["`list[0]`, `list.at(-1)`", "`list.first`, `list.last`", "Optionals: `nil` when the array is empty."],
        ["`map`, `filter`", "`map`, `filter`", "Use short closures: `{ $0 * 2 }`."],
        ["`reduce((a, b) => a + b, 0)`", "`reduce(0, +)`", "The start value comes first."],
        ["`map` then `filter` out empty values", "`compactMap`", "Drops every `nil`."],
        ["`flat()`, `flatMap`", "`flatMap { $0 }`", ""],
        ["`includes(x)`", "`contains(x)`", ""],
        ["`find`, `findIndex`", "`first(where:)`, `firstIndex(where:)`", "Return optionals."],
        ["`some`, `every`", "`contains(where:)`, `allSatisfy`", ""],
        ["`Math.min(...list)`", "`list.min()`", "Returns an optional."],
        ["`join(\", \")`", "`joined(separator: \", \")`", "Only for arrays of strings."],
        ["`slice(0, 2)`, `slice(1)`", "`prefix(2)`, `dropFirst()`", "Or ranges: `list[0..<2]`."],
        ["`forEach`", "`for item in list`", "`forEach` exists too, but cannot `break`."],
        ["`Record<string, number>`, `Map`", "`[String: Int]`", "No fixed order."],
        ["`obj[key]`", "`dict[key]`", "Always returns an optional."],
        ["`(obj[k] ?? 0) + 1`", "`dict[k, default: 0] += 1`", ""],
        ["`delete obj[k]`", "`dict[k] = nil`", "Or `removeValue(forKey:)`."],
        ["`Object.entries(obj)` loop", "`for (key, value) in dict`", "Sort the keys when order matters."],
        ["map over the values", "`mapValues`", "Keeps the same keys."],
        ["`Object.groupBy`", "`Dictionary(grouping:by:)`", ""],
        ["`new Set([...])`", "`Set([...])` or `let s: Set = [...]`", ""],
        ["`has`, `add`, `delete`, `size`", "`contains`, `insert`, `remove`, `count`", ""],
        ["union and intersection by hand", "`union`, `intersection`, `subtracting`", "Also `isSubset(of:)`."]
      ]
    },

    {
      t: "exercise",
      title: "Checkout summary",
      prompt: "Here is a shopping cart:\n\n`let cart = [(name: \"Tea\", price: 3.5, quantity: 2), (name: \"Cake\", price: 4.25, quantity: 1), (name: \"Juice\", price: 3.0, quantity: 3)]`\n\n1. Use `map` and `reduce` to work out the total: price times quantity for each item, added up.\n\n2. Use `filter`, `map` and `joined(separator:)` to list the names of items that cost more than 3.25 each.\n\nPrint exactly:\n\n`Total: 20.25`\n\n`Pricier items: Tea, Cake`",
      hint: "The quantity is an `Int` and the price is a `Double`, so write `$0.price * Double($0.quantity)`. Then `.reduce(0, +)`. For the names: `cart.filter { $0.price > 3.25 }.map { $0.name }`.",
      solution: String.raw`let cart = [(name: "Tea", price: 3.5, quantity: 2), (name: "Cake", price: 4.25, quantity: 1), (name: "Juice", price: 3.0, quantity: 3)]

let total = cart
    .map { $0.price * Double($0.quantity) }
    .reduce(0, +)

let pricier = cart
    .filter { $0.price > 3.25 }
    .map { $0.name }

print("Total: \(total)")
print("Pricier items: \(pricier.joined(separator: ", "))")`,
      check: "run",
      output: "Total: 20.25\nPricier items: Tea, Cake",
      explain: "`reduce(0, +)` starts at `0` and adds each line total. Because `0` is a literal, Swift makes it a `Double` to match the line totals."
    },
    {
      t: "exercise",
      title: "Count the words",
      prompt: "Count how often each word appears in this text:\n\n`let text = \"the cat and the hat and the bat\"`\n\nUse `split(separator:)`, a `[String: Int]` dictionary and the `default:` subscript. Then print the words in alphabetical order with their counts, and finally the number of different words using a `Set`:\n\n`and: 2`\n\n`bat: 1`\n\n`cat: 1`\n\n`hat: 1`\n\n`the: 3`\n\n`Different words: 5`",
      hint: "`split` gives you `Substring` values, so use `String(word)` as the key. Loop over `counts.keys.sorted()` to print in order. `Set(words).count` gives the number of different words.",
      solution: String.raw`let text = "the cat and the hat and the bat"
let words = text.split(separator: " ").map { String($0) }

var counts: [String: Int] = [:]
for word in words {
    counts[word, default: 0] += 1
}

for word in counts.keys.sorted() {
    print("\(word): \(counts[word] ?? 0)")
}
print("Different words: \(Set(words).count)")`,
      check: "run",
      output: "and: 2\nbat: 1\ncat: 1\nhat: 1\nthe: 3\nDifferent words: 5",
      explain: "Sorting the keys gives you a fixed order. Without `sorted()`, the words could come out in a different order each time you run the program."
    },
    {
      t: "quiz",
      q: "What does this print? `var a = [1, 2]`, then `var b = a`, then `b.append(3)`, then `print(a)`.",
      options: ["`[1, 2]`", "`[1, 2, 3]`", "`[3]`", "It does not compile."],
      answer: 0,
      why: "Arrays are value types. `var b = a` makes a separate copy, so adding to `b` does not change `a`. In JavaScript, both names would point to the same array."
    },
    {
      t: "quiz",
      q: "`stock` is a `[String: Int]`. What is the type of `stock[\"apples\"]`?",
      options: ["`Int?`, an optional Int", "`Int`", "`String`", "`Int`, or a crash if the key is missing"],
      answer: 0,
      why: "A key might be missing, so the dictionary returns an optional. Use `?? 0`, `if let`, or the `default:` subscript to get a plain `Int`."
    }
  ]
});
