(() => {
  // Shared Swift sources. Each block is compiled on its own, so later blocks
  // put the earlier "files" of the feature folder into `ctx` (hidden from the reader).
  const PRODUCT = `struct Product: Identifiable, Codable, Hashable {
    let id: Int
    var name: String
    var price: Double
}

extension Product {
    static let samples: [Product] = [
        Product(id: 1, name: "Coffee beans", price: 12.50),
        Product(id: 2, name: "Oat milk", price: 2.99),
        Product(id: 3, name: "Croissant", price: 3.20)
    ]
}`;

  const SERVICE = `import Foundation

// Services/APIClient.swift
struct APIClient {
    var baseURL: URL
    var session: URLSession = .shared

    func get<T: Decodable>(_ path: String) async throws -> T {
        let url = baseURL.appending(path: path)
        let (data, response) = try await session.data(from: url)
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            throw URLError(.badServerResponse)
        }
        return try JSONDecoder().decode(T.self, from: data)
    }
}

// Services/ProductService.swift
protocol ProductService {
    func fetchProducts() async throws -> [Product]
}

struct LiveProductService: ProductService {
    let client: APIClient

    func fetchProducts() async throws -> [Product] {
        try await client.get("products")
    }
}

struct MockProductService: ProductService {
    var products: [Product] = Product.samples

    func fetchProducts() async throws -> [Product] {
        products
    }
}`;

  const CART_MODEL = `import Foundation
import Observation

@Observable
final class CartModel {
    private(set) var products: [Product] = []
    private(set) var items: [Product] = []
    private(set) var isLoading = false
    var errorMessage: String?

    private let service: any ProductService

    init(service: any ProductService) {
        self.service = service
    }

    var total: Double {
        items.reduce(0) { $0 + $1.price }
    }

    func load() async {
        isLoading = true
        defer { isLoading = false }
        do {
            products = try await service.fetchProducts()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func add(_ product: Product) {
        items.append(product)
    }
}`;

  const PRICE_TAG = `struct PriceTag: View {
    let amount: Double

    var body: some View {
        Text(amount, format: .currency(code: "USD"))
            .font(.subheadline.weight(.semibold))
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(.green.opacity(0.15), in: .capsule)
    }
}`;

  const CART_VIEW = `import SwiftUI

struct CartView: View {
    @Environment(CartModel.self) private var cart

    var body: some View {
        List {
            Section("Products") {
                ForEach(cart.products) { product in
                    HStack {
                        Text(product.name)
                        Spacer()
                        PriceTag(amount: product.price)
                        Button("Add", systemImage: "plus") {
                            cart.add(product)
                        }
                        .labelStyle(.iconOnly)
                        .buttonStyle(.bordered)
                    }
                }
            }
            Section {
                LabeledContent("Items", value: "\\(cart.items.count)")
                LabeledContent("Total") {
                    Text(cart.total, format: .currency(code: "USD"))
                }
            }
        }
        .overlay {
            if cart.isLoading {
                ProgressView()
            }
        }
        .navigationTitle("Cart")
        .task {
            await cart.load()
        }
    }
}

#Preview {
    NavigationStack {
        CartView()
    }
    .environment(CartModel(service: MockProductService()))
}`;

  // Strip the #Preview from CartView when it is used as hidden context.
  const CART_VIEW_CTX = CART_VIEW.replace(/\n#Preview[\s\S]*$/, "");

  GUIDE.add({
    id: "architecture",
    section: "ship",
    order: 1,
    title: "Project structure",
    navTitle: "Project structure",
    rn: ["src/ folders", "custom hooks", "Context", "npm", "package.json", ".env", "app.config.js", "i18next"],
    swift: ["Xcode folders", "module", "@Observable", "MVVM", "@Environment", "@Entry", "Swift Package Manager", "Package.swift", ".xcconfig", "String Catalog"],
    summary: "How to organize a SwiftUI app the way you organize an Expo app: feature folders, view models instead of custom hooks, dependency injection through the environment, Swift packages instead of npm, `.xcconfig` files instead of `.env`, and String Catalogs instead of i18next.",
    minutes: 25,
    blocks: [
      { t: "h", text: "Folders, targets and one module" },
      { t: "p", text: "In an Expo app you choose a folder layout inside `src/` (and `app/` for expo-router routes). Every file imports the other files it needs with `import ... from \"@/...\"`.\n\nIn Xcode, your app is a **target**. A target is one thing that Xcode builds, for example the app itself or its tests. All Swift files in a target belong to one **module**. A module is a group of Swift files that are compiled together. Inside one module, every file can see every type from every other file. You never write `import` lines between your own files." },
      { t: "rn", title: "No imports between your own files", text: "In React Native, moving a file breaks its imports, and the folder path is part of how code finds code. In Swift, the folder does not matter to the compiler. A type called `CartModel` is visible in every file of the app, wherever its file lives.\n\nThis has one side effect: names must be unique in the whole app. You cannot have two different structs called `Row` in two folders. Give types full names like `CartRow` and `OrderRow`." },
      { t: "p", text: "You see your files in the **Project navigator**, the left panel of Xcode (**⌘1**). Projects created with Xcode 16 or later use **folders** that stay in sync with the disk. When you add a file in Finder or another editor, it appears in Xcode. Older projects use **groups**. A group is a folder that exists only inside the Xcode project file, so it may not match the folders on disk." },
      {
        t: "table",
        title: "Folders and groups",
        head: ["", "Folder (new projects)", "Group (older projects)"],
        rows: [
          ["Matches the folders on disk", "Always", "Usually, but not guaranteed"],
          ["A file added outside Xcode", "Appears in Xcode and is compiled", "Is ignored until you add it in Xcode"],
          ["The project file (`project.pbxproj`)", "Does not list every file", "Lists every file, so merges often conflict"],
          ["What it is like in an Expo app", "A normal folder in `src/`", "No real equivalent"]
        ]
      },
      { t: "tip", title: "Open the project, not the folder", text: "Open the `.xcodeproj` file (or the `.xcworkspace` file if the project has one). Xcode reads targets, build settings and packages from it. Opening a single `.swift` file gives you an editor with no build." },

      { t: "h", text: "A feature-based layout" },
      { t: "p", text: "A good layout for a SwiftUI app looks a lot like a good Expo layout. Group code by **feature**. Each feature folder holds the screen and its view model. Code that many features share goes into `Models`, `Services` and `Components`." },
      {
        t: "code",
        lang: "text",
        label: "Project navigator",
        code: `Shop/
├── ShopApp.swift               // the @main entry point, like app/_layout.tsx
├── Features/
│   ├── Cart/
│   │   ├── CartView.swift      // the screen
│   │   └── CartModel.swift     // the screen's state and logic
│   └── Products/
│       ├── ProductListView.swift
│       └── ProductListModel.swift
├── Models/
│   └── Product.swift           // plain data types
├── Services/
│   ├── APIClient.swift         // networking
│   └── ProductService.swift
├── Components/
│   └── PriceTag.swift          // small views used by many screens
├── Resources/
│   ├── Assets.xcassets         // images, colors, the app icon
│   └── Localizable.xcstrings   // translations
└── Config/
    ├── Debug.xcconfig          // build settings, like .env files
    └── Release.xcconfig`
      },
      {
        t: "map",
        title: "Where your Expo folders go",
        rows: [
          ["`app/` (expo-router routes)", "`Features/*/...View.swift`", "There is no file-based routing. A screen is a view, and you connect screens with `NavigationStack`. See [Stack navigation](#stack)."],
          ["`src/hooks/useCart.ts`", "`Features/Cart/CartModel.swift`", "A custom hook with state becomes an `@Observable` view model."],
          ["`src/types/`", "`Models/`", "Structs and enums. They often conform to `Codable` and `Identifiable`."],
          ["`src/api/`", "`Services/`", "An API client and one service per area, behind a protocol."],
          ["`src/components/`", "`Components/`", "Small reusable views."],
          ["`assets/`", "`Assets.xcassets`", "The asset catalog holds images, colors and the app icon."],
          ["`locales/en.json`", "`Localizable.xcstrings`", "A String Catalog. Xcode fills it for you."],
          ["`.env`, `app.config.js`", "`Config/*.xcconfig`", "Build settings per configuration."],
          ["`package.json`", "Package Dependencies in the project", "Swift Package Manager. See below."]
        ]
      },
      { t: "h3", text: "The model" },
      { t: "p", text: "A model is plain data. Make it a `struct`. `Identifiable` lets `List` and `ForEach` tell the items apart (like `keyExtractor`). `Codable` lets you decode it from JSON. A `samples` array is handy for previews and tests." },
      { t: "code", file: "Models/Product.swift", check: "ios", code: PRODUCT },
      { t: "h3", text: "The service" },
      { t: "p", text: "A service talks to the outside world. The `APIClient` knows how to make a request. The `ProductService` **protocol** describes what the app needs, without saying how. A protocol is a list of requirements that a type promises to meet, like a TypeScript `interface`.\n\nThe app uses `LiveProductService`. Previews and tests use `MockProductService`, which returns sample data with no network." },
      { t: "code", file: "Services/APIClient.swift + ProductService.swift", check: "ios", ctx: PRODUCT, code: SERVICE, note: "In a real project these are two files. They are shown together here to save space." },
      { t: "h3", text: "A shared component" },
      { t: "code", file: "Components/PriceTag.swift", check: "ios", code: PRICE_TAG },

      { t: "h", text: "MVVM: a custom hook becomes a view model" },
      { t: "p", text: "**MVVM** means Model, View, ViewModel. The **model** is your data (`Product`). The **view** draws the screen (`CartView`). The **view model** holds the screen's state and logic (`CartModel`), so the view stays small.\n\nIn React Native you do the same thing with a custom hook like `useCart()`. In SwiftUI the view model is a class marked `@Observable`. SwiftUI watches every property the view reads, and redraws the view when one of them changes. You do not call setters." },
      {
        t: "compare",
        title: "The cart logic",
        rnFile: "useCart.ts",
        swiftFile: "CartModel.swift",
        rnLang: "ts",
        rn: `import { useCallback, useState } from "react";
import { fetchProducts } from "@/services/products";
import type { Product } from "@/types/product";

export function useCart() {
  const [products, setProducts] = useState<Product[]>([]);
  const [items, setItems] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = items.reduce((sum, p) => sum + p.price, 0);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      setProducts(await fetchProducts());
    } catch (e) {
      setError(String(e));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const add = (product: Product) =>
    setItems((prev) => [...prev, product]);

  return { products, items, isLoading, error, total, load, add };
}`,
        swift: CART_MODEL,
        check: "ios",
        ctx: PRODUCT + "\n\n" + SERVICE,
        note: "`private(set)` means other files can read `items` but only `CartModel` can change it. `total` is a computed property, so it is always up to date, like a value you compute on every render."
      },
      { t: "p", text: "The view reads the model and calls its methods. It does not know where the products come from." },
      { t: "code", file: "Features/Cart/CartView.swift", check: "ios", ctx: PRODUCT + "\n\n" + SERVICE + "\n\n" + CART_MODEL + "\n\n" + PRICE_TAG, code: CART_VIEW },
      {
        t: "preview",
        height: 520,
        html: `<div class="ios-nav"><div class="large">Cart</div></div>
<div class="ios-list">
  <div class="ios-header">Products</div>
  <div class="ios-group">
    <div class="ios-row"><span class="label">Coffee beans</span><span class="ios-pill green">$12.50</span><button class="ios-btn bordered small" data-inc="items" aria-label="Add"><i class="sym" data-s="plus"></i></button></div>
    <div class="ios-row"><span class="label">Oat milk</span><span class="ios-pill green">$2.99</span><button class="ios-btn bordered small" data-inc="items" aria-label="Add"><i class="sym" data-s="plus"></i></button></div>
    <div class="ios-row"><span class="label">Croissant</span><span class="ios-pill green">$3.20</span><button class="ios-btn bordered small" data-inc="items" aria-label="Add"><i class="sym" data-s="plus"></i></button></div>
  </div>
  <div class="ios-group" style="margin-top:24px">
    <div class="ios-row"><span class="label">Items</span><span class="value" data-out="items">0</span></div>
    <div class="ios-row"><span class="label">Total</span><span class="value">$0.00</span></div>
  </div>
</div>`,
        caption: "The cart with the mock service. Tap a plus button and the item count goes up. (The preview kit only counts, so the total stays at $0.00 here.)"
      },
      { t: "rn", title: "Why a class and not a struct?", text: "A hook's state lives inside React, and it survives re-renders. A SwiftUI view is a struct that is created again and again, so it cannot hold long-lived state by itself. The `@Observable` class is the long-lived object. Whoever creates it keeps it alive with `@State`, like the component that calls the hook." },
      { t: "tip", title: "Not every screen needs a view model", text: "A screen with a toggle and a text field is fine with `@State` in the view. Add a view model when the screen loads data, has logic you want to test, or shares state with other screens." },

      { t: "h", text: "Dependency injection through the environment" },
      { t: "p", text: "**Dependency injection** means you give an object the things it needs (its dependencies) from the outside, instead of creating them inside. `CartModel` gets its service in `init`. That is why the preview can pass `MockProductService()`.\n\nTo give the model to many views, put it in the **environment**. The environment is a set of values that SwiftUI passes down the view tree, like React Context. The app creates the real model once at the top. Any view below reads it with `@Environment(CartModel.self)`. See [Context & stores → @Observable](#shared-state) for the full story." },
      {
        t: "compare",
        title: "Providing the model at the root",
        rnFile: "app/_layout.tsx",
        swiftFile: "ShopApp.swift",
        rn: `import { Stack } from "expo-router";
import { CartProvider } from "@/features/cart/CartContext";
import { liveProductService } from "@/services/products";

export default function RootLayout() {
  return (
    <CartProvider service={liveProductService}>
      <Stack />
    </CartProvider>
  );
}

// In a screen:
// const cart = useContext(CartContext);`,
        swift: `import SwiftUI

@main
struct ShopApp: App {
    @State private var cart = CartModel(
        service: LiveProductService(
            client: APIClient(baseURL: URL(string: "https://api.example.com")!)
        )
    )

    var body: some Scene {
        WindowGroup {
            NavigationStack {
                CartView()
            }
            .environment(cart)
        }
    }
}

// In a view:
// @Environment(CartModel.self) private var cart`,
        check: "ios",
        ctx: PRODUCT + "\n\n" + SERVICE + "\n\n" + CART_MODEL + "\n\n" + PRICE_TAG + "\n\n" + CART_VIEW_CTX,
        note: "`.environment(cart)` is the provider. `@Environment(CartModel.self)` is `useContext`. The `#Preview` in `CartView.swift` does the same thing with a mock service."
      },
      { t: "warn", title: "A missing environment object crashes the app", text: "If a view reads `@Environment(CartModel.self)` and no view above it called `.environment(cart)`, the app stops with a fatal error when that view appears. This also happens in a `#Preview`. Every preview of a view that reads the environment must add `.environment(...)` too." },
      { t: "h3", text: "Injecting a service with @Entry" },
      { t: "p", text: "Sometimes you want to inject a service, not a whole model. Add your own environment value with the `@Entry` macro (Xcode 16 and later). You give it a default value, and any view can replace it for the views below." },
      {
        t: "code",
        file: "Services/ProductService+Environment.swift",
        check: "ios",
        ctx: PRODUCT + "\n\n" + SERVICE,
        code: `import SwiftUI

extension EnvironmentValues {
    @Entry var productService: any ProductService = LiveProductService(
        client: APIClient(baseURL: URL(string: "https://api.example.com")!)
    )
}

struct ProductCountView: View {
    @Environment(\\.productService) private var service
    @State private var count = 0

    var body: some View {
        Text("\\(count) products")
            .task {
                count = (try? await service.fetchProducts().count) ?? 0
            }
    }
}

#Preview {
    ProductCountView()
        .environment(\\.productService, MockProductService())
}`,
        note: "Note the two forms. An `@Observable` object uses `.environment(object)` and `@Environment(Type.self)`. A plain value uses a key path: `.environment(\\.productService, value)` and `@Environment(\\.productService)`."
      },

      { t: "h", text: "Packages: npm → Swift Package Manager" },
      { t: "p", text: "**Swift Package Manager** (SPM) is the package manager for Swift, and it is built into Xcode. A **package** is a folder of Swift code with a `Package.swift` file that describes it, usually in a git repository. There is no central registry like npmjs.com. You add a package by its git URL. To search for packages, the community site [Swift Package Index](https://swiftpackageindex.com) is a good start." },
      {
        t: "steps",
        items: [
          "In Xcode, choose **File > Add Package Dependencies…**.",
          "Paste the package's git URL into the search field.",
          "Pick a **Dependency Rule**. **Up to Next Major Version** works like `^1.2.0` in `package.json`.",
          "Click **Add Package**. Xcode asks which of the package's libraries (called **products**) to add, and to which target.",
          "Write `import PackageName` at the top of each file that uses it."
        ]
      },
      {
        t: "table",
        title: "npm habits in Swift Package Manager",
        head: ["npm", "Swift Package Manager", "Notes"],
        rows: [
          ["`package.json` dependencies", "The **Package Dependencies** tab of the project", "Select the project in the navigator to see it."],
          ["`package-lock.json`", "`Package.resolved`", "Xcode writes the exact versions here. Commit it."],
          ["`npm install`", "Automatic when you open the project", "To force it: **File > Packages > Resolve Package Versions**."],
          ["`npm update`", "**File > Packages > Update to Latest Package Versions**", "Stays inside your dependency rule."],
          ["`^1.2.0` / `~1.2.0`", "Up to Next Major / Up to Next Minor Version", "You can also pin an exact version, a branch or a commit."],
          ["`node_modules/`", "Xcode's DerivedData folder", "Checkouts live outside your project, so there is nothing to ignore in git."],
          ["`devDependencies`", "Add the product to the test target only", "The app target does not link it."]
        ]
      },
      { t: "h3", text: "Package.swift basics" },
      { t: "p", text: "You only write a `Package.swift` file when you make your own package, for example to move a feature into its own module (**File > New > Package…**). The file is Swift code that describes the package." },
      {
        t: "code",
        file: "CartKit/Package.swift",
        check: "none",
        why: "Package.swift imports PackageDescription, which only exists while Swift Package Manager reads the manifest. The iOS checker cannot import it.",
        code: `// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "CartKit",
    platforms: [.iOS(.v17)],
    products: [
        // What other code can import
        .library(name: "CartKit", targets: ["CartKit"])
    ],
    dependencies: [
        // Other packages, like "dependencies" in package.json
        .package(url: "https://example.com/acme/money-kit.git", from: "1.2.0")
    ],
    targets: [
        .target(
            name: "CartKit",
            dependencies: [
                .product(name: "MoneyKit", package: "money-kit")
            ]
        ),
        .testTarget(name: "CartKitTests", dependencies: ["CartKit"])
    ]
)`,
        note: "The first comment line is required. It sets the oldest Swift tools that can read the file. Source files go in `Sources/CartKit/` and tests in `Tests/CartKitTests/`. The URL here is a placeholder."
      },
      { t: "rn", title: "Packages are modules", text: "Code inside a package is a separate module. Other code must `import CartKit`, and it only sees what the package marks `public`. Inside your app target, everything is `internal` by default and visible everywhere. So a package is also a way to hide details, like the `exports` field in a `package.json`." },
      { t: "tip", title: "You need fewer packages than in npm", text: "Apple's frameworks already cover a lot: networking (`URLSession`), storage (`SwiftData`), charts (`Swift Charts`), images and animation. Check them before you add a package. Every package is code you must trust and update." },

      { t: "h", text: "Build configurations: .env → .xcconfig" },
      { t: "p", text: "A **build configuration** is a named set of build settings. Every new project has two: **Debug** and **Release**. By default, **Run** (⌘R) uses Debug, and **Archive** (for the App Store) uses Release. You can add more, such as Staging: select the project, open the **Info** tab, and duplicate a configuration under **Configurations**.\n\nAn **`.xcconfig` file** is a plain text file of build settings, one `KEY = value` per line. You attach one file to each configuration. It does the job of `.env.development` and `.env.production`." },
      {
        t: "code",
        lang: "text",
        label: "xcconfig",
        file: "Config/Debug.xcconfig",
        code: `// Values for Debug builds
API_BASE_URL = https:/$()/staging.example.com

// In Config/Release.xcconfig:
// API_BASE_URL = https:/$()/api.example.com`,
        note: "`$()` is an empty value. It stops `//` from starting a comment. See the warning below."
      },
      {
        t: "steps",
        items: [
          "Create the files: **File > New > File from Template…**, then **Configuration Settings File**. Make `Debug.xcconfig` and `Release.xcconfig`.",
          "Select the project in the navigator, open the **Info** tab, and under **Configurations** pick the matching file for your app target in Debug and in Release.",
          "Expose the value to your code: select the app target, open its **Info** tab, and add a key `APIBaseURL` with the value `$(API_BASE_URL)`. Xcode puts the real value in at build time.",
          "Read the key in Swift with `Bundle.main` (below)."
        ]
      },
      {
        t: "code",
        lang: "plist",
        file: "Info.plist (the key you add)",
        code: `<key>APIBaseURL</key>
<string>$(API_BASE_URL)</string>`
      },
      {
        t: "compare",
        title: "Reading the value",
        rnFile: "config.ts",
        swiftFile: "AppConfig.swift",
        rnLang: "ts",
        rn: `// .env.development
// EXPO_PUBLIC_API_URL=https://staging.example.com

const apiUrl = process.env.EXPO_PUBLIC_API_URL;
if (!apiUrl) {
  throw new Error("EXPO_PUBLIC_API_URL is missing");
}

export const AppConfig = {
  apiBaseURL: apiUrl,
  isDev: __DEV__,
};`,
        swift: `import Foundation

enum AppConfig {
    static let apiBaseURL: URL = {
        guard
            let value = Bundle.main.object(forInfoDictionaryKey: "APIBaseURL") as? String,
            let url = URL(string: value)
        else {
            fatalError("APIBaseURL is missing from Info.plist. Check the .xcconfig files.")
        }
        return url
    }()

    static var isDebug: Bool {
        #if DEBUG
        true
        #else
        false
        #endif
    }
}`,
        check: "ios",
        note: "An `enum` with no cases is a common Swift way to group static values. Nobody can create an instance of it. `#if DEBUG` is true in the Debug configuration, like `__DEV__`."
      },
      { t: "warn", title: "`//` starts a comment in an .xcconfig file", text: "`API_BASE_URL = https://api.example.com` gives you the value `https:`, because everything after `//` is a comment. Write `https:/$()/api.example.com`. The empty `$()` breaks up the two slashes." },
      { t: "warn", title: "Build settings are not secret", text: "Values from an `.xcconfig` end up in the app's `Info.plist`, and anyone can read that file from the app. This is the same as `EXPO_PUBLIC_` variables. Never put private API keys there. Keep secrets on your server." },
      { t: "rn", title: "No JavaScript at build time", text: "`app.config.js` is a program. It can read files and compute values. An `.xcconfig` file can only set values, refer to other settings with `$(NAME)`, and pull in another file with `#include \"Shared.xcconfig\"`. Also, a value set directly in the target's **Build Settings** wins over the `.xcconfig` file. If your value seems ignored, look for the same setting there." },

      { t: "h", text: "Localization: i18next → String Catalogs" },
      { t: "p", text: "A **String Catalog** is one file (`Localizable.xcstrings`) that holds every text in your app and its translations. It needs Xcode 15 or later. You do not write keys by hand. When you build, Xcode finds the strings in `Text(\"…\")`, `Button(\"…\")`, `.navigationTitle(\"…\")` and similar APIs, and adds them to the catalog. The English text is the key." },
      {
        t: "steps",
        items: [
          "Choose **File > New > File from Template…**, then **String Catalog**. Keep the name `Localizable`.",
          "Select the project, open the **Info** tab, and add languages under **Localizations**.",
          "Build the app (⌘B). Xcode adds the strings it found to the catalog.",
          "Open the catalog, pick a language on the left, and type the translations. Xcode shows how many strings still need work."
        ]
      },
      {
        t: "compare",
        title: "Translated text",
        rnFile: "CartSummary.tsx",
        swiftFile: "CartSummary.swift",
        rn: `import { useTranslation } from "react-i18next";

export function CartSummary({ count }: { count: number }) {
  const { t } = useTranslation();

  return (
    <View style={styles.box}>
      <Text style={styles.title}>{t("cart.title")}</Text>
      <Text>{t("cart.items", { count })}</Text>
      <Button title={t("cart.checkout")} onPress={checkout} />
    </View>
  );
}

// locales/en.json
// "cart": {
//   "title": "Your cart",
//   "items_one": "{{count}} item",
//   "items_other": "{{count}} items",
//   "checkout": "Check out"
// }`,
        swift: `import SwiftUI

struct CartSummary: View {
    let count: Int

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Your cart")
                .font(.headline)
            Text("\\(count) items")
            Button("Check out") {
                // start the checkout
            }
        }
    }
}

#Preview {
    CartSummary(count: 2)
}`,
        check: "ios",
        note: "In the catalog, `Text(\"\\(count) items\")` shows up as `%lld items`. `%lld` is the slot for the number. Right-click it and choose **Vary by Plural** to write the *one* and *other* forms, like `items_one` and `items_other`."
      },
      { t: "p", text: "Text outside a view, like an error message in a view model, uses `String(localized:)`. Xcode finds these strings too." },
      {
        t: "code",
        file: "Features/Cart/CheckoutError.swift",
        check: "ios",
        code: `import Foundation

enum CheckoutError: LocalizedError {
    case outOfStock(String)
    case paymentDeclined

    var errorDescription: String? {
        switch self {
        case .outOfStock(let name):
            String(localized: "\\(name) is out of stock")
        case .paymentDeclined:
            String(localized: "Your payment was declined")
        }
    }
}`
      },
      { t: "warn", title: "A String variable is not translated", text: "`Text(\"Your cart\")` is translated, because a string literal becomes a localization key. But `let title = \"Your cart\"` followed by `Text(title)` is **not** translated. A `String` variable is shown as it is. Translate where you create the text instead: `let title = String(localized: \"Your cart\")`." },

      { t: "h", text: "Naming conventions" },
      { t: "p", text: "Swift has clear naming rules, written in the [Swift API Design Guidelines](https://www.swift.org/documentation/api-design-guidelines/). If you follow them, your code reads like Apple's code, and your types fit in with the system APIs." },
      {
        t: "table",
        head: ["What", "Swift style", "Example", "React Native habit"],
        rows: [
          ["Types (struct, class, enum, protocol)", "UpperCamelCase", "`CartModel`, `ProductService`", "Same as component names"],
          ["Properties, functions, enum cases", "lowerCamelCase", "`totalPrice`, `fetchProducts()`, `.outOfStock`", "Enum members are often `PascalCase`"],
          ["Constants", "lowerCamelCase too", "`let maxItems = 20`", "`MAX_ITEMS`"],
          ["Booleans", "Read like a statement", "`isLoading`, `hasItems`, `canCheckOut`", "Same"],
          ["Protocols", "A noun, or `-able` / `-ing` for a skill", "`ProductService`, `Identifiable`", "Sometimes an `I` prefix: `IProductService`"],
          ["Acronyms", "All one case", "`apiClient`, `APIClient`, `userID`, `baseURL`", "`ApiClient`, `userId`"],
          ["Files", "One main type, named after it", "`CartView.swift`", "`CartScreen.tsx`"],
          ["Screens", "End with `View`", "`CartView`, `SettingsView`", "`CartScreen`"],
          ["Extensions", "`Type+Topic.swift`", "`Product+Formatting.swift`", "`productUtils.ts`"],
          ["Argument labels", "Read like English at the call site", "`cart.add(product)`, `move(from: 0, to: 2)`", "An options object: `move({ from, to })`"]
        ]
      },
      {
        t: "map",
        title: "Concept by concept",
        rows: [
          ["`src/` folders", "Folders in the Project navigator", "Only for people. The compiler does not care where a file is."],
          ["`import` between files", "Nothing", "All files in a target are one module."],
          ["Custom hook with state", "`@Observable` view model", "Owned by a view with `@State`, or put in the environment."],
          ["Context Provider", "`.environment(model)`", "Read it with `@Environment(Model.self)`."],
          ["Passing a mock in tests", "A protocol + an `init` parameter", "`CartModel(service: MockProductService())`."],
          ["`npm install some-lib`", "**File > Add Package Dependencies…**", "Packages come from git URLs."],
          ["`package-lock.json`", "`Package.resolved`", "Commit it."],
          ["`.env.development` / `.env.production`", "`Debug.xcconfig` / `Release.xcconfig`", "Expose values through `Info.plist`."],
          ["`__DEV__`", "`#if DEBUG`", "Decided at compile time."],
          ["`t(\"cart.title\")`", "`Text(\"Your cart\")`", "The English text is the key in the String Catalog."],
          ["`items_one` / `items_other`", "**Vary by Plural** in the catalog", "Plural rules for every language are built in."]
        ]
      },

      {
        t: "exercise",
        title: "A favorites feature",
        prompt: "Add a `Features/Favorites` folder. Write a `FavoritesModel` view model that stores a `Set<Int>` of product ids, with `isFavorite(_ id: Int) -> Bool` and `toggle(_ id: Int)`. Then write a `FavoriteButton` view that takes a `productID` and reads the model from the environment. It shows `heart.fill` when the product is a favorite, and `heart` when it is not. Add a `#Preview` that injects the model.",
        hint: "Mark the class `@Observable`. In the view, use `@Environment(FavoritesModel.self) private var favorites`. In the preview, add `.environment(FavoritesModel())`. `Set` has `insert`, `remove` and `contains`.",
        solution: `import SwiftUI

@Observable
final class FavoritesModel {
    private(set) var ids: Set<Int> = []

    func isFavorite(_ id: Int) -> Bool {
        ids.contains(id)
    }

    func toggle(_ id: Int) {
        if ids.contains(id) {
            ids.remove(id)
        } else {
            ids.insert(id)
        }
    }
}

struct FavoriteButton: View {
    let productID: Int
    @Environment(FavoritesModel.self) private var favorites

    var body: some View {
        let isOn = favorites.isFavorite(productID)
        Button(isOn ? "Remove favorite" : "Add favorite",
               systemImage: isOn ? "heart.fill" : "heart") {
            favorites.toggle(productID)
        }
        .labelStyle(.iconOnly)
        .foregroundStyle(.pink)
    }
}

#Preview {
    FavoriteButton(productID: 1)
        .environment(FavoritesModel())
}`,
        check: "ios",
        explain: "The button title is still there for VoiceOver, even though `.labelStyle(.iconOnly)` hides it on screen. Because the model is in the environment, every `FavoriteButton` on every screen shares the same set of favorites."
      },
      {
        t: "quiz",
        q: "You move `CartModel.swift` from `Features/Cart` to `Models`. What must you change in the files that use `CartModel`?",
        options: ["Nothing. All files in the app target are in one module.", "Every `import` line that points to the old folder.", "The `Package.swift` file.", "You must add the new folder to `Package.resolved`."],
        answer: 0,
        why: "Swift files in the same target see each other's types without imports. Folders only help people find files."
      },
      {
        t: "quiz",
        q: "Where should the staging and production API URLs live?",
        options: ["Hard-coded in `ShopApp.swift`", "In `Debug.xcconfig` and `Release.xcconfig`, exposed through an `Info.plist` key", "In `Package.resolved`", "In the String Catalog"],
        answer: 1,
        why: "Each build configuration gets its own `.xcconfig` file. An `Info.plist` key like `$(API_BASE_URL)` makes the value readable with `Bundle.main` at run time."
      }
    ]
  });

  GUIDE.add({
    id: "debugging",
    section: "ship",
    order: 2,
    title: "Debugging & testing",
    navTitle: "Debugging & testing",
    rn: ["console.log", "JS debugger", "React DevTools", "performance monitor", "red screen", "Jest", "Detox", "Maestro", "testID"],
    swift: ["print", "Logger", "breakpoints", "LLDB", "View Hierarchy Debugger", "Instruments", "_printChanges", "#Preview", "Swift Testing", "#expect", "XCUITest", "accessibilityIdentifier"],
    summary: "The Xcode tools that replace your React Native debugging kit: `print` and `Logger`, breakpoints and LLDB, the view hierarchy debugger, Instruments, previews for every state, crash reports and compiler errors. Then unit tests with Swift Testing and UI tests with XCUITest.",
    minutes: 28,
    blocks: [
      { t: "h", text: "console.log → print and Logger" },
      { t: "p", text: "In Expo, `console.log` writes to the terminal that runs Metro. In Swift, `print` writes to the **console** in Xcode. The console is the bottom right part of the **debug area**. Show or hide the debug area with **⌘⇧Y**.\n\n`print` is fine for quick checks. For logs you want to keep in the app, use `Logger` from Apple's `os` framework. Each message has a **level** (how serious it is) and a **category** (which part of the app wrote it). Xcode's console can filter by both, and the Console app on your Mac can read the logs from a connected iPhone." },
      {
        t: "compare",
        title: "Logging an order",
        rnFile: "placeOrder.ts",
        swiftFile: "OrderService.swift",
        rnLang: "ts",
        rn: `type Order = { id: string };

export async function placeOrder(itemCount: number): Promise<Order> {
  console.log("Placing order", itemCount);
  try {
    const order = await send(itemCount);
    console.info("Order placed", order.id);
    return order;
  } catch (e) {
    console.error("Order failed", e);
    throw e;
  }
}

async function send(itemCount: number): Promise<Order> {
  if (itemCount === 0) throw new Error("Empty cart");
  return { id: "A-1001" };
}`,
        swift: `import Foundation
import os

struct Order: Decodable {
    let id: String
}

enum OrderError: Error {
    case emptyCart
}

let orderLog = Logger(subsystem: "com.example.shop", category: "orders")

func placeOrder(itemCount: Int) async throws -> Order {
    print("Placing order", itemCount)
    do {
        let order = try await send(itemCount: itemCount)
        orderLog.info("Order placed: \\(order.id, privacy: .public)")
        return order
    } catch {
        orderLog.error("Order failed: \\(error.localizedDescription)")
        throw error
    }
}

func send(itemCount: Int) async throws -> Order {
    guard itemCount > 0 else { throw OrderError.emptyCart }
    return Order(id: "A-1001")
}`,
        check: "ios",
        note: "The **subsystem** is usually your bundle identifier. Make one `Logger` per category, for example `orders`, `network` and `cart`."
      },
      {
        t: "table",
        title: "Logger levels",
        head: ["Method", "Use it for", "Like"],
        rows: [
          ["`logger.debug(...)`", "Detail that only helps while you develop", "`console.debug`"],
          ["`logger.info(...)`", "Useful information, not essential", "`console.info`"],
          ["`logger.notice(...)` or `logger.log(...)`", "The default level", "`console.log`"],
          ["`logger.error(...)`", "Something failed", "`console.error`"],
          ["`logger.fault(...)`", "A bug in your code, something that should never happen", "No direct match"]
        ]
      },
      { t: "warn", title: "Logged values are private by default", text: "When you read the logs outside Xcode (in the Console app or a log file from a tester), values you insert as text show as `<private>`. This protects user data. Add `privacy: .public` only to values that are safe to share, like an order id. Never mark an email address or a token public." },
      { t: "p", text: "Two more helpers print values in a readable way. `print` with several values puts spaces between them, like `console.log(a, b)`. `debugPrint` adds quotes around strings, so you can see spaces at the end. `dump(value)` prints every property of a value on its own line, a bit like `console.dir`." },
      {
        t: "code",
        file: "main.swift",
        check: "run",
        code: `struct Product {
    let id: Int
    var name: String
    var tags: [String]
}

let product = Product(id: 1, name: "Coffee ", tags: ["hot", "new"])
let count = 3

print("Cart count:", count)
print("Product: \\(product)")
debugPrint(product.name)`,
        output: `Cart count: 3
Product: Product(id: 1, name: "Coffee ", tags: ["hot", "new"])
"Coffee "`,
        note: "A struct prints all its properties for free. You do not need `JSON.stringify`."
      },

      { t: "h", text: "Breakpoints and LLDB" },
      { t: "p", text: "In Expo you press **j** in the terminal to open the JavaScript debugger, or write `debugger;` in your code. In Xcode the debugger is always there when you press **Run** (⌘R) in the Debug configuration.\n\nA **breakpoint** pauses the app on a line of code. While the app is paused you can see every variable, run commands, and step through the code one line at a time. The commands go to **LLDB**, the debugger behind Xcode. You type them after the `(lldb)` prompt in the console." },
      {
        t: "steps",
        items: [
          "Click the line number next to a line of code. A blue arrow appears. That is a breakpoint. Click it again to turn it off, or drag it out of the gutter to delete it.",
          "Run the app (⌘R) and do the thing that runs that line. The app pauses and Xcode shows the line in green.",
          "Look at the **variables view** on the left of the debug area. It lists the local values and `self`.",
          "Use the buttons in the debug bar: **Continue**, **Step Over** (run this line), **Step Into** (go into the function on this line) and **Step Out** (finish this function).",
          "Type LLDB commands in the console, for example `po cart.items`."
        ]
      },
      {
        t: "code",
        lang: "text",
        label: "LLDB",
        code: `(lldb) po cart.items          // print a value with its description
(lldb) p cart.total           // print a value with its type
(lldb) v count                // read a local variable, without running code
(lldb) e count = 10           // run code: here, change a value while paused
(lldb) bt                     // show the call stack (backtrace)
(lldb) c                      // continue running`,
        note: "If `po` is slow or fails, try `v`. It reads the value from memory and does not need to run any code."
      },
      { t: "h3", text: "Smarter breakpoints" },
      {
        t: "list",
        items: [
          "**Condition.** Right-click a breakpoint and choose **Edit Breakpoint…**. Add a condition like `quantity < 0`. The app only pauses when it is true.",
          "**Log without pausing.** In the same window, add a **Log Message** action and tick **Automatically continue after evaluating actions**. Now the breakpoint prints a message and keeps going, like a `console.log` you add without rebuilding.",
          "**Pause on any error.** Open the **Breakpoint navigator** (⌘8), click **+** at the bottom and add a **Swift Error Breakpoint**. The app pauses wherever Swift code throws an error.",
          "**Pause on a function by name.** A **Symbolic Breakpoint** pauses whenever a function with that name runs, even in code you cannot see."
        ]
      },
      { t: "rn", title: "No hot reload while paused", text: "In Expo, Fast Refresh swaps your JavaScript while the app keeps running. In Xcode, a code change means a new build and a new run of the app. While you design a view, use the `#Preview` canvas instead. It updates as you type." },

      { t: "h", text: "Layout: the view hierarchy debugger" },
      { t: "p", text: "React DevTools shows your component tree and the props of each component. Xcode has the **view hierarchy debugger**. It takes a snapshot of the running screen and shows every layer in 3D. You can see which view covers which, and the exact size of each one.\n\nRun the app and go to the screen you want. Then click the **Debug View Hierarchy** button in the debug bar, or choose **Debug > View Debugging > Capture View Hierarchy**. Drag the canvas to turn the 3D view. Click a layer to see its size and position in the inspector on the right." },
      { t: "tip", title: "SwiftUI names in the hierarchy", text: "The view hierarchy debugger works with SwiftUI, but many layers have internal names, not the names of your views. For a quick layout check, the trick below is often faster." },
      { t: "p", text: "When a layout looks wrong in React Native, you add `borderWidth: 1` to see where each box is. In SwiftUI, add `.border(.red)`. It draws a line around the view's frame, so you see how much space each view really takes." },
      {
        t: "compare",
        title: "Showing the frames",
        rnFile: "ProductRow.tsx",
        swiftFile: "ProductRow.swift",
        rn: `export function ProductRow() {
  return (
    <View style={[styles.row, { borderWidth: 1, borderColor: "red" }]}>
      <Text style={{ borderWidth: 1, borderColor: "blue" }}>
        Coffee beans
      </Text>
      <View style={{ flex: 1 }} />
      <Text style={{ borderWidth: 1, borderColor: "blue" }}>
        $12.50
      </Text>
    </View>
  );
}
// ...styles`,
        swift: `struct ProductRow: View {
    var body: some View {
        HStack {
            Text("Coffee beans")
                .border(.blue)
            Spacer()
            Text("$12.50")
                .border(.blue)
        }
        .padding()
        .border(.red)
    }
}

#Preview(traits: .sizeThatFitsLayout) {
    ProductRow()
}`,
        check: "ios",
        note: "Order matters. `.padding().border(.red)` draws the red line outside the padding. `.border(.red).padding()` would draw it inside. Remove these borders before you commit."
      },
      {
        t: "preview",
        frame: "bare",
        plain: true,
        html: `<div class="hstack pad frame-dbg"><span class="t-body frame-dbg">Coffee beans</span><div class="spacer"></div><span class="t-body frame-dbg">$12.50</span></div>`,
        caption: "The dashed lines show each frame. The text frames hug their text, and the `Spacer` takes the rest."
      },
      { t: "tip", title: "Change settings while the app runs", text: "The **Environment Overrides** button in the debug bar lets you switch light and dark mode, Dynamic Type size and other accessibility settings while the app runs. You do not need to open the Settings app." },

      { t: "h", text: "Performance: redraws and Instruments" },
      { t: "p", text: "In React Native you use the performance monitor or the React Profiler to find slow renders. In SwiftUI, a view's `body` runs again whenever data it reads changes. To see **why** a body ran, add `let _ = Self._printChanges()` as the first line of `body`. It prints the view's name and the property that changed." },
      {
        t: "code",
        file: "CounterView.swift",
        check: "ios",
        code: `struct CounterView: View {
    @State private var count = 0
    @State private var note = ""

    var body: some View {
        let _ = Self._printChanges()
        VStack(spacing: 16) {
            Text("Tapped \\(count) times")
            Button("Tap") {
                count += 1
            }
            TextField("Note", text: $note)
        }
        .padding()
    }
}

#Preview {
    CounterView()
}`
      },
      {
        t: "code",
        lang: "text",
        label: "Console",
        code: `CounterView: @self, @identity, _count, _note changed.
CounterView: _count changed.
CounterView: _note changed.`,
        note: "The first line comes from the first draw. After that, each line names the `@State` property that changed, with an underscore in front. `@self` means the view's own input values changed. An example of what you might see."
      },
      { t: "warn", title: "Remove _printChanges before you ship", text: "Names that start with an underscore are not official API. `Self._printChanges()` is only for debugging. It can change or go away in a future iOS version. Delete it when you are done." },
      { t: "rn", title: "Fewer wasted redraws by default", text: "When a React Context value changes, every component that uses the context renders again. With `@Observable`, SwiftUI tracks each property. A view redraws only when a property **it read** changes. So you rarely need `useMemo`, `React.memo` or selectors." },
      { t: "p", text: "For real measurements, use **Instruments**, Apple's profiling app. Choose **Product > Profile** (⌘I). Xcode builds the app in the Release configuration and opens Instruments, where you pick a template. Measure on a real iPhone when you can, because the Simulator uses your Mac's processor. While the app runs from Xcode, the **Debug navigator** (⌘7) also shows live CPU and memory gauges, a bit like the Expo performance monitor." },
      {
        t: "table",
        title: "Instruments templates you will use most",
        head: ["Template", "Question it answers"],
        rows: [
          ["Time Profiler", "Which functions use the most CPU time? Why does the app freeze?"],
          ["SwiftUI", "How often does each view's `body` run, and which updates are slow?"],
          ["Animation Hitches", "Why does scrolling or an animation stutter?"],
          ["Allocations", "How much memory does the app use, and what is using it?"],
          ["Leaks", "Is there memory that is never freed, for example two objects that hold on to each other?"],
          ["Network", "Which requests does the app make, and how long do they take?"]
        ]
      },

      { t: "h", text: "A preview for every state" },
      { t: "p", text: "In React Native you might use Storybook to see a component in different states. In SwiftUI you add more `#Preview` blocks to the same file. Give each one a name. Xcode shows them as tabs at the top of the canvas (**Editor > Canvas**, or ⌥⌘↩). Previews are the fastest way to check loading, empty, error, dark mode and large text without clicking through the app." },
      {
        t: "code",
        file: "OrderListView.swift",
        check: "ios",
        code: `struct OrderListView: View {
    enum Phase {
        case loading
        case loaded([String])
        case failed(String)
    }

    let phase: Phase

    var body: some View {
        switch phase {
        case .loading:
            ProgressView("Loading orders…")
        case .loaded(let orders) where orders.isEmpty:
            ContentUnavailableView(
                "No orders yet",
                systemImage: "shippingbox",
                description: Text("Your orders will appear here.")
            )
        case .loaded(let orders):
            List(orders, id: \\.self) { order in
                Text(order)
            }
        case .failed(let message):
            ContentUnavailableView(
                "Could not load orders",
                systemImage: "exclamationmark.triangle",
                description: Text(message)
            )
        }
    }
}

#Preview("Loading") {
    OrderListView(phase: .loading)
}

#Preview("Empty") {
    OrderListView(phase: .loaded([]))
}

#Preview("Three orders") {
    OrderListView(phase: .loaded(["Order #1001", "Order #1002", "Order #1003"]))
}

#Preview("Error, dark, large text") {
    OrderListView(phase: .failed("The network connection was lost."))
        .preferredColorScheme(.dark)
        .dynamicTypeSize(.accessibility2)
}

#Preview("Interactive") {
    @Previewable @State var express = false
    Toggle("Express shipping", isOn: $express)
        .padding()
}`,
        note: "`@Previewable` (Xcode 16 and later) lets you put `@State` directly in a preview, so you can tap controls in the canvas."
      },
      {
        t: "preview",
        height: 420,
        html: `<div class="ios-empty" style="height:100%"><i class="sym xl" data-s="shippingbox"></i><b>No orders yet</b>Your orders will appear here.</div>`,
        caption: "The **Empty** preview. `ContentUnavailableView` gives you the standard iOS empty state."
      },
      { t: "tip", title: "Design views for previews", text: "A view that takes plain values (like `phase` here) can be previewed in every state. A view that loads its own data is not. Keep loading in the view model and pass the result into small views." },

      { t: "h", text: "Crashes and compiler errors" },
      { t: "h3", text: "When the app crashes" },
      { t: "p", text: "In React Native, a JavaScript error shows a red screen in development. In Swift there is no red screen. A crash stops the app. If it ran from Xcode, the debugger pauses on the line that crashed and shows a message next to it, like `Thread 1: Fatal error: Index out of range`. Look at the call stack in the **Debug navigator** (⌘7) to see how the code got there." },
      {
        t: "table",
        title: "Common crash messages",
        head: ["Message", "What happened", "Fix"],
        rows: [
          ["`Fatal error: Index out of range`", "You read `items[5]` and the array has fewer items.", "Check `indices.contains(i)` or use `first`, `last`."],
          ["`Fatal error: Unexpectedly found nil while unwrapping an Optional value`", "A `!` met `nil`.", "Use `if let`, `guard let` or `??`. See [Optionals](#swift-optionals)."],
          ["`Fatal error: 'try!' expression unexpectedly raised an error`", "A `try!` call threw.", "Use `do` / `catch` or `try?`."],
          ["`No Observable object of type CartModel found`", "A view reads `@Environment(CartModel.self)` but nobody provided it.", "Add `.environment(model)` above it, also in previews."],
          ["`...attempted to access privacy-sensitive data without a usage description`", "You used the camera, photos, location and so on with no `Info.plist` text.", "Add the matching `NS...UsageDescription` key."],
          ["`Swift runtime failure: arithmetic overflow`", "An `Int` went past its largest value.", "Check the math, or use `&+` if wrapping is what you want."]
        ]
      },
      { t: "p", text: "Crashes on your testers' and users' phones come back to you as **crash reports**. Open **Window > Organizer** in Xcode and choose **Crashes** to see reports from TestFlight and the App Store, grouped by cause. Testers can also send a crash with a comment from the TestFlight app. On an iPhone, you can find raw reports in **Settings > Privacy & Security > Analytics & Improvements > Analytics Data**." },
      {
        t: "code",
        lang: "text",
        label: "Crash report (shortened example)",
        code: `Exception Type:  EXC_BREAKPOINT (SIGTRAP)
Termination Reason: Namespace SIGNAL, Code 5 Trace/BPT trap: 5
Triggered by Thread:  0

Thread 0 Crashed:
0   Shop      0x0000000100a1c2f4 CartModel.remove(at:) + 120 (CartModel.swift:42)
1   Shop      0x0000000100a1b9e8 closure #1 in CartView.body.getter + 88 (CartView.swift:18)
2   SwiftUI   0x00000001a3f0c1d0 ...`,
        note: "Read it from the top. `EXC_BREAKPOINT` usually means a Swift check failed (an index, a `!`, a `fatalError`). Find the crashed thread, then the first line with your app's name (`Shop` here). That line gives the function, the file and the line number."
      },
      { t: "tip", title: "Keep symbols on", text: "A crash report shows function names and line numbers only when it is **symbolicated**, which means matched with the debug symbols of your build (a dSYM file). When you upload a build from Xcode, keep the option to upload symbols turned on." },
      { t: "h3", text: "Reading compiler errors" },
      { t: "p", text: "Swift catches many mistakes before the app runs. The messages can look strange at first. Here are the ones you will meet most often. The first one: you passed a value of the wrong type." },
      {
        t: "code",
        file: "QuantityField.swift",
        check: "error",
        expect: "cannot convert value of type 'Binding<Int>' to expected argument type 'Binding<String>'",
        code: `struct QuantityField: View {
    @State private var quantity = 1

    var body: some View {
        TextField("Quantity", text: $quantity)
    }
}`,
        note: "Error: *cannot convert value of type 'Binding<Int>' to expected argument type 'Binding<String>'*. `TextField(text:)` edits a `String`, and `quantity` is an `Int`. Fix: `TextField(\"Quantity\", value: $quantity, format: .number)`."
      },
      { t: "p", text: "The second one: a function that promises a value but does not return one on every path." },
      {
        t: "code",
        file: "ItemLabel.swift",
        check: "none",
        why: "Swift reports a missing return in a later compile step than type checking, and the checker only type-checks iOS code, so it cannot show this error.",
        code: `func label(for count: Int) -> String {
    if count == 0 {
        return "Empty"
    } else if count == 1 {
        return "1 item"
    }
    // error: missing return in global function expected to return 'String'
}`,
        note: "There is no `return` when `count` is 2 or more. Add a final `return \"\\(count) items\"`, or use a `switch` that covers every case."
      },
      { t: "p", text: "The third one: a normal statement inside `body`. Everything in `body` must be a view. A `print` call returns nothing (`()`), and nothing is not a view." },
      {
        t: "code",
        file: "CartBadge.swift",
        check: "error",
        expect: "cannot conform to 'View'",
        code: `struct CartBadge: View {
    @State private var count = 0

    var body: some View {
        VStack {
            Text("Items: \\(count)")
            print("count is \\(count)")
        }
    }
}`,
        note: "Error: *type '()' cannot conform to 'View'*. Fix: write `let _ = print(...)`, or better, log from `.onChange(of: count) { old, new in ... }`."
      },
      { t: "p", text: "The fourth one appears when one expression, often a big `body`, is too hard for the compiler to work out:" },
      {
        t: "code",
        lang: "text",
        label: "Compiler error",
        code: `the compiler is unable to type-check this expression in reasonable time;
try breaking up the expression into distinct sub-expressions`
      },
      { t: "p", text: "This is often caused by a small mistake hidden deep inside a long `body`, like a wrong type or a missing argument. The compiler cannot find it, so it gives up. The fix is the same as in React: split the big view into smaller pieces. Each piece is checked on its own, and the real error message appears." },
      {
        t: "code",
        file: "OrderSummary.swift",
        check: "ios",
        code: `struct OrderSummary: View {
    let items: [String]
    let subtotal: Double
    let shipping: Double

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            header
            itemList
            totals
        }
        .padding()
    }

    private var header: some View {
        Text("Order summary")
            .font(.title2.bold())
    }

    private var itemList: some View {
        ForEach(items, id: \\.self) { item in
            Label(item, systemImage: "checkmark.circle")
        }
    }

    private var totals: some View {
        let total = subtotal + shipping
        return LabeledContent("Total") {
            Text(total, format: .currency(code: "USD"))
                .bold()
        }
    }
}

#Preview {
    OrderSummary(items: ["Coffee beans", "Oat milk"], subtotal: 15.49, shipping: 4.99)
}`
      },
      {
        t: "table",
        title: "More messages you will see",
        head: ["The message says", "It usually means"],
        rows: [
          ["`no exact matches in call to initializer`", "No version of that initializer takes those types. For example `Text(count)` with an `Int`. Use `Text(\"\\(count)\")`."],
          ["`... requires that 'Item' conform to 'Identifiable'`", "`List` or `ForEach` needs an id. Add `Identifiable` with an `id` property, or pass `id: \\.someProperty`."],
          ["`cannot find 'X' in scope`", "A typo, a missing `import`, or the file is not in the app target."],
          ["`Main actor-isolated ... can not be ...` (and other actor messages)", "You used UI code from a background task. See [Errors & async/await](#swift-async)."],
          ["`Failed to produce diagnostic for expression`", "The compiler got lost in a big expression. Split it up like above."]
        ]
      },
      { t: "tip", title: "Read the Issue navigator", text: "The first error is usually the real one. Later errors often follow from it. Open the **Issue navigator** (⌘5) and fix the errors from the top. If errors look stale, choose **Product > Clean Build Folder** (⌘⇧K) and build again." },

      { t: "h", text: "Unit tests: Jest → Swift Testing" },
      { t: "p", text: "**Swift Testing** is Apple's modern test framework. It comes with Xcode 16 and later. Tests live in a separate **test target**. When you create a project, Xcode can add a test target for you: choose **Swift Testing** as the testing system. In an existing project, choose **File > New > Target…** and pick **Unit Testing Bundle**.\n\nA test is a function marked `@Test`. You check values with `#expect`. A group of tests is a type, optionally marked `@Suite`. Swift Testing creates a new instance of the suite for every test, so `init()` works like `beforeEach`." },
      {
        t: "compare",
        title: "Testing the cart",
        rnFile: "useCart.test.ts",
        swiftFile: "CartModelTests.swift",
        rnLang: "ts",
        rn: `import { act, renderHook } from "@testing-library/react-native";
import { useCart } from "./useCart";
import { mockProducts } from "@/test/mocks";

jest.mock("@/services/products", () => ({
  fetchProducts: async () => mockProducts,
}));

describe("Cart", () => {
  it("starts empty", () => {
    const { result } = renderHook(() => useCart());
    expect(result.current.total).toBe(0);
  });

  it("adds prices", () => {
    const { result } = renderHook(() => useCart());
    act(() => result.current.add({ id: 1, name: "Coffee", price: 4 }));
    act(() => result.current.add({ id: 2, name: "Milk", price: 2 }));
    expect(result.current.total).toBe(6);
  });

  it("loads products", async () => {
    const { result } = renderHook(() => useCart());
    await act(() => result.current.load());
    expect(result.current.products).toHaveLength(3);
  });

  it.each([0.5, 4, 12.5])("total of one item at %p", (price) => {
    const { result } = renderHook(() => useCart());
    act(() => result.current.add({ id: 9, name: "Test", price }));
    expect(result.current.total).toBe(price);
  });
});`,
        swift: `import Testing
@testable import Shop

@MainActor
@Suite("Cart")
struct CartModelTests {
    let cart: CartModel

    // Runs before every test, like beforeEach.
    init() {
        cart = CartModel(service: MockProductService())
    }

    @Test func startsEmpty() {
        #expect(cart.total == 0)
    }

    @Test("Adding products sums their prices")
    func addsPrices() {
        cart.add(Product(id: 1, name: "Coffee", price: 4))
        cart.add(Product(id: 2, name: "Milk", price: 2))
        #expect(cart.total == 6)
    }

    @Test func loadsProducts() async {
        await cart.load()
        #expect(cart.products.count == 3)
        #expect(cart.errorMessage == nil)
    }

    @Test(arguments: [0.5, 4.0, 12.5])
    func totalOfOneItem(price: Double) {
        cart.add(Product(id: 9, name: "Test", price: price))
        #expect(cart.total == price)
    }

    @Test func firstItemIsTheOneAdded() throws {
        cart.add(Product(id: 1, name: "Coffee", price: 4))
        let first = try #require(cart.items.first)
        #expect(first.name == "Coffee")
    }
}`,
        check: "none",
        why: "The Testing module only exists inside a test target. The checker type-checks app code against the iOS SDK, where `import Testing` is not available.",
        note: "This tests the `CartModel` from [Project structure](#architecture). There is no `jest.mock`: the protocol lets you pass `MockProductService()` into `init`. `@testable import Shop` lets the tests see the app's `internal` types. `@MainActor` lets the tests use the view model, which runs on the main actor like the rest of your app code."
      },
      {
        t: "steps",
        items: [
          "Press **⌘U** to build and run all tests (**Product > Test**).",
          "To run one test or one suite, click the diamond next to it in the editor gutter.",
          "Open the **Test navigator** (⌘6) to see every test and its result.",
          "A failed `#expect` marks the line in red and shows the values it compared."
        ]
      },
      {
        t: "map",
        title: "Jest → Swift Testing",
        rows: [
          ["`describe(\"Cart\", ...)`", "`@Suite(\"Cart\") struct CartTests`", "`@Suite` is optional. Any type with `@Test` functions is a suite."],
          ["`it(\"adds\", ...)` / `test(...)`", "`@Test(\"Adds\") func adds()`", "The function name is the default display name."],
          ["`expect(a).toBe(b)`", "`#expect(a == b)`", "Any Bool expression. Failures show the values on both sides."],
          ["`expect(x).toBeDefined()` then use `x`", "`let x = try #require(optional)`", "Stops the test early if the value is `nil`."],
          ["`expect(() => f()).toThrow()`", "`#expect(throws: CheckoutError.self) { try f() }`", "You can also expect one exact error value."],
          ["`beforeEach`", "`init()` of the suite", "Each test gets a fresh suite instance."],
          ["`afterEach`", "`deinit`", "Only in a suite that is a class or an actor."],
          ["`it.each([...])`", "`@Test(arguments: [...])`", "Each argument runs as its own test case."],
          ["`async` test", "`@Test func f() async`", "Use `await` inside."],
          ["`jest.mock(...)`", "A protocol and a fake type", "Inject it with `init`, as in [Project structure](#architecture)."],
          ["`it.skip`", "`@Test(.disabled(\"reason\"))`", "Traits like `.disabled` go inside `@Test(...)`."]
        ]
      },
      { t: "rn", title: "You will also see XCTest", text: "Older projects use **XCTest**: test classes that inherit from `XCTestCase`, and methods that start with `test`, with checks like `XCTAssertEqual(a, b)`. Both frameworks can live in the same test target. Write new unit tests with Swift Testing. UI tests (next section) still use XCTest." },

      { t: "h", text: "UI tests: Detox and Maestro → XCUITest" },
      { t: "p", text: "Detox and Maestro tap through your app like a user. Apple's tool for this is **XCUITest**, part of XCTest. A UI test launches your app in the Simulator, finds elements through the accessibility system, taps them, and checks what is on screen. Add a UI test target with **File > New > Target…** and **UI Testing Bundle**.\n\nIn React Native you find an element with `testID`. In SwiftUI you set `.accessibilityIdentifier(\"...\")`. Users never see it, and VoiceOver does not read it." },
      {
        t: "code",
        file: "QuickAddView.swift",
        check: "ios",
        code: `struct QuickAddView: View {
    @State private var count = 0

    var body: some View {
        VStack(spacing: 16) {
            Text(count == 1 ? "1 item" : "\\(count) items")
                .accessibilityIdentifier("cart-count")
            Button("Add coffee") {
                count += 1
            }
            .buttonStyle(.borderedProminent)
            .accessibilityIdentifier("add-coffee")
        }
    }
}

#Preview {
    QuickAddView()
}`
      },
      {
        t: "compare",
        title: "The same test in Detox and XCUITest",
        rnFile: "e2e/cart.test.ts",
        swiftFile: "ShopUITests/CartUITests.swift",
        rnLang: "ts",
        rn: `describe("Cart", () => {
  beforeAll(async () => {
    await device.launchApp({ launchArgs: { uiTesting: "1" } });
  });

  it("adds a coffee", async () => {
    await element(by.id("add-coffee")).tap();
    await expect(element(by.id("cart-count"))).toHaveText("1 item");
  });
});`,
        swift: `import XCTest

final class CartUITests: XCTestCase {
    @MainActor
    func testAddCoffee() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-ui-testing"]
        app.launch()

        app.buttons["add-coffee"].tap()

        let count = app.staticTexts["cart-count"]
        XCTAssertTrue(count.waitForExistence(timeout: 2))
        XCTAssertEqual(count.label, "1 item")
    }
}`,
        check: "none",
        why: "XCTest is only available inside a test target, not in the iOS app SDK that the checker uses.",
        note: "`app.buttons[\"add-coffee\"]` matches the accessibility identifier. `waitForExistence` waits for the element, like Detox's automatic waiting."
      },
      { t: "p", text: "Use **launch arguments** to start the app with fake data in UI tests. The test sets `app.launchArguments`, and the app reads them from `ProcessInfo`." },
      {
        t: "code",
        file: "ShopApp.swift",
        check: "ios",
        ctx: PRODUCT + "\n\n" + SERVICE + "\n\n" + CART_MODEL + "\n\n" + PRICE_TAG + "\n\n" + CART_VIEW_CTX,
        code: `import SwiftUI

@main
struct ShopApp: App {
    @State private var cart = CartModel(service: ShopApp.makeService())

    static func makeService() -> any ProductService {
        if ProcessInfo.processInfo.arguments.contains("-ui-testing") {
            return MockProductService()
        }
        let client = APIClient(baseURL: URL(string: "https://api.example.com")!)
        return LiveProductService(client: client)
    }

    var body: some Scene {
        WindowGroup {
            NavigationStack {
                CartView()
            }
            .environment(cart)
        }
    }
}`
      },
      {
        t: "code",
        lang: "text",
        label: "Maestro flow",
        file: "flows/add-coffee.yaml",
        code: `appId: com.example.shop
---
- launchApp
- tapOn:
    id: "add-coffee"
- assertVisible: "1 item"`,
        note: "Maestro also works with native iOS apps. On iOS, its `id` matches the `accessibilityIdentifier`, so you can keep your flows when you move to SwiftUI."
      },
      { t: "tip", title: "Fewer UI tests, more unit tests", text: "UI tests are slow and can be flaky. Test logic in view models with Swift Testing, and keep a few UI tests for the most important flows, such as sign-in and checkout. Xcode can also record your taps and write the UI test code for you, which is a good start." },
      {
        t: "map",
        title: "Your React Native tools in Xcode",
        rows: [
          ["`console.log`", "`print` / `Logger`", "`Logger` has levels, categories and privacy."],
          ["Metro terminal output", "Xcode console (⌘⇧Y)", "Also the Console app on your Mac."],
          ["`debugger;` and the JS debugger", "Breakpoints + LLDB", "`po`, `p`, `v`, `e`, `bt`."],
          ["React DevTools component tree", "View hierarchy debugger", "**Debug > View Debugging > Capture View Hierarchy**."],
          ["`borderWidth: 1` to see boxes", "`.border(.red)`", "Remove it before you commit."],
          ["Performance monitor", "Debug navigator gauges (⌘7)", "Live CPU and memory."],
          ["React Profiler", "Instruments (⌘I), `Self._printChanges()`", "Profile on a real device."],
          ["Storybook", "Several named `#Preview`s", "One per state."],
          ["Red screen", "The debugger stops on the crashing line", "Crash reports: **Window > Organizer > Crashes**."],
          ["Jest", "Swift Testing", "`@Test`, `#expect`, `#require`, `@Suite`. Run with ⌘U."],
          ["`testID`", "`.accessibilityIdentifier(\"...\")`", "Used by XCUITest and Maestro."],
          ["Detox", "XCUITest", "`XCUIApplication`, `app.buttons[\"id\"].tap()`."]
        ]
      },

      { t: "p", text: "This view has two compiler errors. Use it for the exercise below." },
      {
        t: "code",
        file: "QuantityView.swift (broken)",
        check: "error",
        expect: "cannot convert value of type",
        code: `struct QuantityView: View {
    @State private var quantity = 1

    var body: some View {
        Form {
            TextField("Quantity", text: $quantity)
            print("quantity is \\(quantity)")
            Text("You will order \\(quantity)")
        }
    }
}`
      },
      {
        t: "exercise",
        title: "Fix the broken view",
        prompt: "Fix both errors in `QuantityView` above. The text field must edit the `Int` directly. Replace the `print` with a `Logger` (subsystem `com.example.shop`, category `cart`) that writes a debug message every time the quantity changes. Add a `#Preview`.",
        hint: "Use `TextField(\"Quantity\", value: $quantity, format: .number)`. Watch the value with `.onChange(of: quantity) { oldValue, newValue in ... }` and call `logger.debug(...)` inside. Do not forget `import os`.",
        solution: `import SwiftUI
import os

struct QuantityView: View {
    @State private var quantity = 1
    private let logger = Logger(subsystem: "com.example.shop", category: "cart")

    var body: some View {
        Form {
            TextField("Quantity", value: $quantity, format: .number)
                .keyboardType(.numberPad)
            Text("You will order \\(quantity)")
        }
        .onChange(of: quantity) { oldValue, newValue in
            logger.debug("Quantity changed from \\(oldValue) to \\(newValue)")
        }
    }
}

#Preview {
    QuantityView()
}`,
        check: "ios",
        explain: "`TextField(value:format:)` turns the typed text into an `Int` for you. The log call lives in `.onChange`, outside the view tree, so `body` only contains views."
      },
      {
        t: "quiz",
        q: "A view redraws more often than you expect. What is the quickest way to find out which value causes it?",
        options: ["Add `let _ = Self._printChanges()` at the top of `body`", "Wrap the view in `React.memo`", "Add `.border(.red)`", "Run the tests with ⌘U"],
        answer: 0,
        why: "`_printChanges()` prints the property that changed each time `body` runs. Remove it when you are done, because it is a debug-only API."
      },
      {
        t: "quiz",
        q: "Which Swift Testing line replaces Jest's `expect(cart.total).toBe(6)`?",
        options: ["`XCTAssert(cart.total, 6)`", "`#expect(cart.total == 6)`", "`expect(cart.total).toBe(6)`", "`@Test(cart.total == 6)`"],
        answer: 1,
        why: "`#expect` takes any Bool expression. When it fails, Xcode shows the value on each side of the `==`."
      }
    ]
  });

  GUIDE.add({
    id: "release",
    section: "ship",
    order: 3,
    title: "Build & release",
    navTitle: "Build & release",
    rn: ["EAS Build", "EAS Submit", "EAS Update", "eas.json", "app.json version", "ios.buildNumber", "EAS credentials", "__DEV__"],
    swift: ["Archive", "Organizer", "App Store Connect", "TestFlight", "signing", "provisioning profile", "PrivacyInfo.xcprivacy", "Xcode Cloud", "#if DEBUG"],
    summary: "How a native SwiftUI app gets from Xcode to testers and the App Store: the developer membership, bundle identifier, version and build numbers, signing, the app icon, TestFlight, App Store review and the privacy manifest. Also what replaces EAS Update and EAS workflows.",
    minutes: 26,
    blocks: [
      { t: "h", text: "From EAS to Xcode: the big picture" },
      { t: "p", text: "With Expo, `eas build` builds your app on a cloud machine, and `eas submit` uploads it to App Store Connect. **App Store Connect** is Apple's website where you manage your apps, testers and App Store pages.\n\nWith a native SwiftUI app, Xcode does the build on your Mac. You make an **archive**, which is a Release build packed with its debug symbols. Then you upload the archive to App Store Connect from Xcode. The rest of the path is the same one you know: TestFlight first, then App Store review." },
      {
        t: "table",
        title: "The same steps, different tools",
        head: ["Step", "Expo", "Native SwiftUI"],
        rows: [
          ["Set the app's identity", "`app.json` (`name`, `ios.bundleIdentifier`, `version`)", "The target's **General** tab in Xcode"],
          ["Manage certificates", "EAS credentials", "**Automatically manage signing** in Xcode"],
          ["Make a store build", "`eas build --platform ios`", "**Product > Archive**"],
          ["Upload it", "`eas submit`", "**Distribute App** in the Organizer"],
          ["Send to testers", "TestFlight", "TestFlight (the same)"],
          ["Publish", "App Store Connect", "App Store Connect (the same)"],
          ["Ship a fix", "`eas update` for JavaScript changes", "A new build and a new review"]
        ]
      },
      { t: "rn", title: "Most of this is not new", text: "App Store Connect, TestFlight, screenshots, privacy answers and review work exactly as they do for your Expo apps. EAS was doing the Xcode part for you. This page shows that part, and what changes when there is no JavaScript bundle." },

      { t: "h", text: "Membership, bundle ID and version numbers" },
      { t: "p", text: "To ship to TestFlight or the App Store you need the **Apple Developer Program**. It is a paid membership with a yearly fee. The price depends on your country, so check the Apple Developer website. You can join as an individual or as an organization. An organization needs a D-U-N-S number, which is a company identification number. EAS needs this membership too, so you may already have it.\n\nWithout the membership you can still run your app on your own iPhone with a free Apple Account. Xcode calls this a **Personal Team**. Apps installed this way stop opening after 7 days, and some capabilities, such as push notifications, are not available." },
      { t: "h3", text: "The bundle identifier" },
      { t: "p", text: "The **bundle identifier** is the unique id of your app, in reverse domain style: `com.example.shop`. It is the same thing as `ios.bundleIdentifier` in `app.json`. Set it in the target's **General** tab (or **Signing & Capabilities**). If you rebuild an existing Expo app in SwiftUI and want to ship it as an update to the same App Store app, use the **same** bundle identifier." },
      { t: "warn", title: "You cannot change it later", text: "Once you create the app in App Store Connect, its bundle identifier is fixed. A different bundle identifier is a different app, with no reviews, no users and no updates from the old one." },
      { t: "h3", text: "Version and build number" },
      { t: "p", text: "Every build has two numbers. The **version** is what users see in the App Store, like `1.4.0`. The **build number** tells builds of the same version apart, like `1`, `2`, `3`. You find both in the target's **General** tab, under **Identity**." },
      {
        t: "table",
        head: ["Xcode field", "Info.plist key", "Build setting", "app.json"],
        rows: [
          ["Version", "`CFBundleShortVersionString`", "`MARKETING_VERSION`", "`version`"],
          ["Build", "`CFBundleVersion`", "`CURRENT_PROJECT_VERSION`", "`ios.buildNumber`"],
          ["Bundle Identifier", "`CFBundleIdentifier`", "`PRODUCT_BUNDLE_IDENTIFIER`", "`ios.bundleIdentifier`"],
          ["Display Name", "`CFBundleDisplayName`", "`INFOPLIST_KEY_CFBundleDisplayName`", "`name`"]
        ]
      },
      {
        t: "code",
        lang: "json",
        file: "app.json (the Expo way, for comparison)",
        code: `{
  "expo": {
    "name": "Shop",
    "version": "1.4.0",
    "ios": {
      "bundleIdentifier": "com.example.shop",
      "buildNumber": "12"
    }
  }
}`
      },
      { t: "p", text: "To show the version in your app, read it from the bundle. This replaces `expo-application`." },
      {
        t: "compare",
        title: "Showing the version",
        rnFile: "AboutFooter.tsx",
        swiftFile: "AboutFooter.swift",
        rn: `import * as Application from "expo-application";
import { Text } from "react-native";

export function AboutFooter() {
  const version = Application.nativeApplicationVersion ?? "?";
  const build = Application.nativeBuildVersion ?? "?";

  return (
    <Text style={{ fontSize: 13, color: "#8e8e93" }}>
      Version {version} ({build})
    </Text>
  );
}`,
        swift: `struct AboutFooter: View {
    private var versionText: String {
        let info = Bundle.main.infoDictionary
        let version = info?["CFBundleShortVersionString"] as? String ?? "?"
        let build = info?["CFBundleVersion"] as? String ?? "?"
        return "Version \\(version) (\\(build))"
    }

    var body: some View {
        Text(versionText)
            .font(.footnote)
            .foregroundStyle(.secondary)
    }
}

#Preview {
    AboutFooter()
}`,
        check: "ios"
      },
      { t: "warn", title: "Every upload needs a new build number", text: "App Store Connect rejects an upload whose build number it has already seen for that version. Raise the build number before every archive. EAS did this for you with `autoIncrement`. In Xcode you change it by hand, or let your CI tool do it. After a version is live on the App Store, the next release also needs a higher **version**." },

      { t: "h", text: "Signing: certificates and provisioning profiles" },
      { t: "p", text: "iOS only runs apps that are **signed**. Signing proves who built the app and that nobody changed it. EAS stores your signing files on its servers. In Xcode, the usual path is **Automatically manage signing**: select the target, open **Signing & Capabilities**, tick the box and pick your **Team**. Xcode then creates and renews the files for you." },
      {
        t: "table",
        title: "The signing words",
        head: ["Word", "What it is", "In EAS"],
        rows: [
          ["Team", "Your developer account (personal or organization).", "The Apple team you log in to during `eas build`."],
          ["Certificate", "Proves who you are. **Apple Development** is for running on devices; **Apple Distribution** is for TestFlight and the App Store.", "The distribution certificate EAS stores."],
          ["Provisioning profile", "Links one app (bundle ID), a certificate and the app's capabilities. Development profiles also list the test devices.", "The provisioning profile EAS creates."],
          ["Capability", "A feature that needs Apple's permission, such as push notifications, iCloud or Sign in with Apple. Add it with **+ Capability**.", "Config plugins and `ios.entitlements` in `app.json`."],
          ["Entitlements file", "The list of capabilities inside the signed app. Xcode edits it when you add a capability.", "Generated by prebuild."]
        ]
      },
      { t: "h3", text: "Running on your own iPhone" },
      {
        t: "steps",
        items: [
          "Connect the iPhone with a cable and unlock it. Trust the Mac if the phone asks.",
          "On the iPhone, turn on **Developer Mode** in **Settings > Privacy & Security**. The phone restarts.",
          "In Xcode, pick the iPhone as the run destination at the top of the window.",
          "Press **⌘R**. With automatic signing, Xcode registers the device and makes a development profile."
        ]
      },
      { t: "tip", title: "Signing on a build server", text: "A CI machine has no Xcode account signed in. It needs an **App Store Connect API key** (created in App Store Connect under **Users and Access**) and access to your certificates. Tools like Xcode Cloud handle this for you. fastlane has `match` to share certificates across a team. Never commit private keys to git." },

      { t: "h", text: "The app icon" },
      { t: "p", text: "In Expo you set `icon` in `app.json` to a 1024×1024 PNG, and prebuild makes the rest. In Xcode, open `Assets.xcassets` and select **AppIcon**. New projects use a single size: drop in one 1024×1024 image, and Xcode makes every smaller size when it builds." },
      {
        t: "list",
        items: [
          "Use a square PNG. Do not round the corners. iOS applies the rounded mask for you.",
          "Do not use transparency. App Store Connect rejects an app icon with an alpha channel.",
          "From iOS 18 you can add **Dark** and **Tinted** versions in the same AppIcon set, for the dark and tinted Home Screen styles.",
          "Xcode 26 and later also accept layered icons made with Apple's **Icon Composer** app, for the Liquid Glass look of iOS 26."
        ]
      },

      { t: "h", text: "Archive and TestFlight" },
      { t: "p", text: "**TestFlight** is Apple's app for beta testing. You already use it with EAS. The only new part is making and uploading the build yourself." },
      { t: "h3", text: "Upload a build from Xcode" },
      {
        t: "steps",
        items: [
          "Create the app in App Store Connect first (see the next section), with the same bundle identifier.",
          "Raise the build number in the target's **General** tab.",
          "At the top of Xcode, set the run destination to **Any iOS Device (arm64)**.",
          "Choose **Product > Archive**. Xcode builds with the Release configuration. When it finishes, the **Organizer** window opens with your archive.",
          "Select the archive and click **Distribute App**. Choose the App Store Connect option (the exact wording changes between Xcode versions) and follow the steps. Xcode signs and uploads the build.",
          "App Store Connect processes the build. This can take a while. You get an email when it is ready.",
          "Open your app in App Store Connect, go to the **TestFlight** tab, and add the build to a tester group."
        ]
      },
      {
        t: "table",
        title: "Two kinds of testers",
        head: ["", "Internal testers", "External testers"],
        rows: [
          ["Who", "People in your App Store Connect team", "Anyone with an email address or your public link"],
          ["How many", "Up to 100", "Up to 10,000"],
          ["Review", "No review. They can test as soon as the build is processed.", "The first build of a version needs a **Beta App Review**."],
          ["Invite", "Add them to an internal group", "Add emails to a group, or share a public link"]
        ]
      },
      { t: "p", text: "Testers install the TestFlight app on their iPhone and accept the invite. A TestFlight build stops working after 90 days, so upload new builds regularly." },
      { t: "tip", title: "Skip the encryption question", text: "For every build, App Store Connect asks about encryption (export compliance). If your app only uses standard encryption such as HTTPS, add the `Info.plist` key `ITSAppUsesNonExemptEncryption` with the value `NO` (Boolean). In Expo this is `ios.config.usesNonExemptEncryption: false`." },

      { t: "h", text: "App Store submission and privacy" },
      { t: "h3", text: "From TestFlight to the App Store" },
      {
        t: "steps",
        items: [
          "In App Store Connect, open **Apps**, click **+** and choose **New App**. Enter the platform, name, primary language, bundle identifier and an SKU. The SKU is your own reference code. Users never see it.",
          "Fill in **App Information**: category, age rating (you answer a questionnaire) and other details.",
          "Open **App Privacy**. Add your privacy policy URL and answer what data the app collects and why. This becomes the privacy section of your App Store page.",
          "Set the price and countries in **Pricing and Availability**.",
          "On the version page, add screenshots, the description, keywords, a support URL and, for updates, the **What's New** text.",
          "Select the build you tested in TestFlight.",
          "In **App Review Information**, give a contact and, if the app needs a login, a demo account the reviewer can use.",
          "Choose how to release: by hand, automatically after approval, or on a date. Then submit the version for review."
        ]
      },
      { t: "p", text: "Screenshots must come from the app itself. Upload them for the iPhone sizes App Store Connect asks for. If your app runs on iPad, you need iPad screenshots too. Simulator screenshots are fine (**File > Save Screen** in the Simulator, or ⌘S).\n\nReview time changes, so plan for some days, not hours. For later updates you can choose a **phased release**, which gives an automatic update to more users each day over seven days. You can pause it if you find a problem." },
      { t: "h3", text: "The privacy manifest" },
      { t: "p", text: "A **privacy manifest** is a file called `PrivacyInfo.xcprivacy` inside your app. It lists the data your app collects, whether it tracks users, and why it uses certain APIs. Apple calls these **required reason APIs**. `UserDefaults` (and so `@AppStorage`) is one of them, and so are file timestamps, disk space and system boot time. If your app uses one, the manifest must give an approved reason code.\n\nAdd the file with **File > New > File from Template…** and the **App Privacy** template. Xcode opens it in a property list editor. Here is the raw content for an app that only uses `UserDefaults` for its own settings." },
      {
        t: "code",
        lang: "xml",
        file: "PrivacyInfo.xcprivacy",
        code: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>NSPrivacyTracking</key>
    <false/>
    <key>NSPrivacyTrackingDomains</key>
    <array/>
    <key>NSPrivacyCollectedDataTypes</key>
    <array/>
    <key>NSPrivacyAccessedAPITypes</key>
    <array>
        <dict>
            <key>NSPrivacyAccessedAPIType</key>
            <string>NSPrivacyAccessedAPICategoryUserDefaults</string>
            <key>NSPrivacyAccessedAPITypeReasons</key>
            <array>
                <string>CA92.1</string>
            </array>
        </dict>
    </array>
</dict>
</plist>`,
        note: "`CA92.1` means: the app reads data that it wrote itself. Apple's documentation lists every API category and its reason codes. Pick the codes that are true for your app."
      },
      {
        t: "code",
        lang: "json",
        file: "app.json (the Expo way)",
        code: `{
  "expo": {
    "ios": {
      "privacyManifests": {
        "NSPrivacyAccessedAPITypes": [
          {
            "NSPrivacyAccessedAPIType": "NSPrivacyAccessedAPICategoryUserDefaults",
            "NSPrivacyAccessedAPITypeReasons": ["CA92.1"]
          }
        ]
      }
    }
  }
}`
      },
      { t: "warn", title: "Purpose strings and privacy answers must be true", text: "Review checks that your App Privacy answers, your privacy manifest and your `NS...UsageDescription` texts match what the app does. A vague text like \"We need the camera\" is a common reason for rejection. Say what the feature does: \"The camera is used to scan the barcode on a product.\"" },

      { t: "h", text: "Updates without EAS Update" },
      { t: "p", text: "EAS Update replaces the JavaScript bundle on users' phones without a new store build. A SwiftUI app has no JavaScript bundle. Your Swift code is compiled into the app binary, and Apple's rules do not let an app download new native code. So **every change to the app's code is a new build, a new upload and a new review**.\n\nWhat you can change without a new build is **data**. Download a small config file from your server when the app starts. Use it for feature flags (turn a feature on or off), text such as a banner, and a minimum supported version that asks old versions to update." },
      {
        t: "code",
        file: "ConfigStore.swift",
        check: "ios",
        code: `import SwiftUI

struct RemoteConfig: Decodable {
    var minimumVersion: String
    var storeURL: URL?
    var showNewCheckout: Bool

    static let fallback = RemoteConfig(minimumVersion: "1.0.0", storeURL: nil, showNewCheckout: false)
}

@Observable
final class ConfigStore {
    private(set) var config = RemoteConfig.fallback

    var appVersion: String {
        Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "0"
    }

    var needsUpdate: Bool {
        appVersion.compare(config.minimumVersion, options: .numeric) == .orderedAscending
    }

    func refresh() async {
        guard let url = URL(string: "https://api.example.com/app-config.json") else { return }
        do {
            let (data, _) = try await URLSession.shared.data(from: url)
            config = try JSONDecoder().decode(RemoteConfig.self, from: data)
        } catch {
            // Keep the last config. The app must still work offline.
        }
    }
}

struct RootView: View {
    @Environment(ConfigStore.self) private var store
    @Environment(\\.openURL) private var openURL

    var body: some View {
        Group {
            if store.needsUpdate {
                ContentUnavailableView {
                    Label("Update required", systemImage: "exclamationmark.triangle")
                } description: {
                    Text("This version is no longer supported. Please update to continue.")
                } actions: {
                    if let url = store.config.storeURL {
                        Button("Update") {
                            openURL(url)
                        }
                        .buttonStyle(.borderedProminent)
                    }
                }
            } else if store.config.showNewCheckout {
                Text("New checkout")
            } else {
                Text("Classic checkout")
            }
        }
        .task {
            await store.refresh()
        }
    }
}

#Preview {
    RootView()
        .environment(ConfigStore())
}`,
        note: "`.numeric` compares the numbers inside the strings, so `1.9.0` is lower than `1.10.0`. Write versions with three parts. A string compare treats `1.10` as lower than `1.10.0`. The exercise below fixes that."
      },
      {
        t: "preview",
        height: 520,
        html: `<div class="ios-empty" style="height:100%"><i class="sym xl" data-s="exclamationmark.triangle"></i><b>Update required</b>This version is no longer supported. Please update to continue.<button class="ios-btn prominent" style="margin-top:12px">Update</button></div>`,
        caption: "What users of an old version see when the server's `minimumVersion` is higher than their version."
      },
      { t: "warn", title: "Ship the switch before you need it", text: "Remote config only works for code that is already in the app. A feature flag, a kill switch for a risky feature, or the update screen must be in the build that users have. Add them in your first release, not after something goes wrong." },
      { t: "tip", title: "When a bug is urgent", text: "Fix it, raise the build number, upload, and submit. In App Store Connect you can ask for an **expedited review** for a critical bug fix. Apple decides if it qualifies, so do not plan on it." },

      { t: "h", text: "Debug vs Release, and CI" },
      { t: "p", text: "React Native has `__DEV__`. Swift has **compile conditions**. In the Debug configuration, Xcode defines `DEBUG`, so code inside `#if DEBUG` is compiled only into Debug builds. It is not in the Release build at all." },
      {
        t: "compare",
        title: "Debug-only code",
        rnFile: "DebugTools.tsx",
        swiftFile: "DebugTools.swift",
        rn: `import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button } from "react-native";

export function DebugTools() {
  if (!__DEV__) return null;

  return (
    <Button
      title="Reset onboarding"
      onPress={() => AsyncStorage.removeItem("hasSeenOnboarding")}
    />
  );
}`,
        swift: `struct DebugTools: View {
    @AppStorage("hasSeenOnboarding") private var hasSeenOnboarding = true

    var body: some View {
        #if DEBUG
        Button("Reset onboarding") {
            hasSeenOnboarding = false
        }
        #endif
    }
}

#Preview {
    DebugTools()
}`,
        check: "ios",
        note: "In a Release build the `body` is empty, and the view draws nothing."
      },
      {
        t: "table",
        title: "Debug and Release",
        head: ["", "Debug", "Release"],
        rows: [
          ["Used by", "**Run** (⌘R), previews and tests", "**Archive** and **Profile** (⌘I)"],
          ["Optimization", "Off, so the debugger can show every variable", "On, so the app is smaller and faster"],
          ["`#if DEBUG`", "True", "False"],
          ["`assert(...)`", "Checked: stops the app if false", "Not checked"],
          ["`precondition(...)`", "Checked", "Checked"],
          ["Like in Expo", "Development build with `__DEV__` true", "The store build from `eas build`"]
        ]
      },
      { t: "p", text: "Some bugs only happen in Release builds, for example code that runs too fast once it is optimized. To test a Release build from Xcode, choose **Product > Scheme > Edit Scheme…**, select **Run**, and change **Build Configuration** to Release. Change it back when you are done." },
      { t: "h3", text: "Continuous integration" },
      { t: "p", text: "EAS workflows run builds and submits when you push code. For a native app you have a few choices. All of them need a Mac, because only Xcode can build iOS apps." },
      {
        t: "table",
        head: ["Option", "What it is", "Good for"],
        rows: [
          ["Xcode Cloud", "Apple's CI service. You set it up from Xcode and see results in Xcode and App Store Connect. Your membership includes some free compute hours each month.", "Small teams who want build, test and TestFlight upload with no servers. It numbers builds and handles signing for you."],
          ["fastlane", "A free, open-source tool written in Ruby. It wraps `xcodebuild`, signing and uploads in commands called lanes.", "Teams with an existing CI service that has macOS machines."],
          ["`xcodebuild`", "Xcode's command-line tool. Everything Xcode does in the window, it can do in a script.", "Your own scripts, and as the base for the other tools."],
          ["EAS Build", "Expo's build service. The EAS docs say it is designed to work for any native project, with or without Expo and React Native.", "Apps that stay in an Expo project with Swift modules ([SwiftUI inside Expo](#expo-native)). For a plain Xcode project, check the EAS docs for the setup."]
        ]
      },
      {
        t: "code",
        lang: "bash",
        file: "Terminal",
        code: `# Run the unit and UI tests on a simulator
xcodebuild test -scheme Shop -destination "platform=iOS Simulator,name=iPhone 17"

# Make a Release archive, like Product > Archive
xcodebuild archive -scheme Shop -configuration Release \\
  -destination "generic/platform=iOS" \\
  -archivePath build/Shop.xcarchive`
      },
      {
        t: "code",
        lang: "text",
        label: "Ruby",
        file: "fastlane/Fastfile",
        code: `default_platform(:ios)

platform :ios do
  desc "Build the app and upload it to TestFlight"
  lane :beta do
    app_store_connect_api_key(
      key_id: ENV["ASC_KEY_ID"],
      issuer_id: ENV["ASC_ISSUER_ID"],
      key_content: ENV["ASC_KEY_CONTENT"]
    )
    build_app(scheme: "Shop")
    upload_to_testflight
  end
end`,
        note: "Run it with `fastlane beta`. `build_app` archives and exports the app, and `upload_to_testflight` sends it to App Store Connect. The key values come from your CI service's secret storage, never from the repository."
      },
      {
        t: "map",
        title: "EAS and Expo → Xcode and App Store Connect",
        rows: [
          ["`eas build`", "**Product > Archive**", "Release configuration, run destination **Any iOS Device**."],
          ["`eas submit`", "**Distribute App** in the Organizer", "Or `upload_to_testflight` in fastlane."],
          ["EAS credentials", "**Automatically manage signing**", "Certificates and profiles live in your Apple account."],
          ["`version`", "Version (`CFBundleShortVersionString`)", "What users see."],
          ["`ios.buildNumber`", "Build (`CFBundleVersion`)", "Raise it for every upload."],
          ["`autoIncrement` in `eas.json`", "Raise it by hand, or with Xcode Cloud / fastlane", "There is no built-in counter in Xcode."],
          ["`icon` in `app.json`", "**AppIcon** in `Assets.xcassets`", "One 1024×1024 image, no transparency."],
          ["`ios.privacyManifests`", "`PrivacyInfo.xcprivacy`", "Required reason APIs and collected data."],
          ["`ios.config.usesNonExemptEncryption`", "`ITSAppUsesNonExemptEncryption`", "Skips the encryption question."],
          ["`eas update`", "No equivalent", "Every code change is a new build. Use remote config for data."],
          ["`__DEV__`", "`#if DEBUG`", "Removed from Release builds at compile time."],
          ["EAS workflows", "Xcode Cloud, fastlane, `xcodebuild`", "All need macOS."]
        ]
      },

      {
        t: "exercise",
        title: "A safer version check",
        prompt: "Write a function `isUpdateRequired(current: String, minimum: String) -> Bool`. Split each version on `.` and compare the parts as numbers, from left to right. A missing part counts as `0`, so `1.10` and `1.10.0` are equal. Print the result for these pairs:\n\n`1.9.0` and `1.10.0`, `2.0` and `1.10.0`, `1.10` and `1.10.0`, `1.10.0` and `1.10.1`.",
        hint: "`current.split(separator: \".\").map { Int($0) ?? 0 }` gives you an array of numbers. Loop from `0` to the longer length, and use `0` when one array is shorter. Return as soon as two parts differ.",
        solution: `func isUpdateRequired(current: String, minimum: String) -> Bool {
    let currentParts = current.split(separator: ".").map { Int($0) ?? 0 }
    let minimumParts = minimum.split(separator: ".").map { Int($0) ?? 0 }
    let length = max(currentParts.count, minimumParts.count)

    for index in 0..<length {
        let a = index < currentParts.count ? currentParts[index] : 0
        let b = index < minimumParts.count ? minimumParts[index] : 0
        if a != b {
            return a < b
        }
    }
    return false
}

print(isUpdateRequired(current: "1.9.0", minimum: "1.10.0"))
print(isUpdateRequired(current: "2.0", minimum: "1.10.0"))
print(isUpdateRequired(current: "1.10", minimum: "1.10.0"))
print(isUpdateRequired(current: "1.10.0", minimum: "1.10.1"))`,
        check: "run",
        output: `true
false
false
true`,
        explain: "Comparing numbers, not text, is what makes `9` lower than `10`. Using `0` for a missing part makes `1.10` equal to `1.10.0`. You can use this function in `ConfigStore.needsUpdate` instead of `compare(_:options:)`."
      },
      {
        t: "quiz",
        q: "You find a bug in a SwiftUI view a day after release. What is the fastest correct way to fix it for users?",
        options: ["Run `eas update`", "Raise the build number, archive, upload and submit a new version for review", "Change the code in App Store Connect", "Send the new Swift file in your remote config"],
        answer: 1,
        why: "Swift code is compiled into the binary, and apps may not download new native code. Remote config can only turn on or off code that is already in the build."
      },
      {
        t: "quiz",
        q: "App Store Connect rejects your upload because the build already exists. What do you change?",
        options: ["The bundle identifier", "The build number (`CFBundleVersion`)", "The app icon", "The Team in Signing & Capabilities"],
        answer: 1,
        why: "Each upload needs a new build number. Changing the bundle identifier would make it a different app."
      }
    ]
  });

  const RATING_VIEW = `import SwiftUI

// The values React Native sends in. @Observable makes the view redraw when they change.
@Observable
final class RatingProps {
    var rating = 0
    var maximum = 5
    var onChange: (Int) -> Void = { _ in }
}

struct RatingView: View {
    let props: RatingProps

    var body: some View {
        HStack(spacing: 6) {
            ForEach(1...max(props.maximum, 1), id: \\.self) { value in
                Button {
                    props.rating = value
                    props.onChange(value)
                } label: {
                    Image(systemName: value <= props.rating ? "star.fill" : "star")
                        .font(.title2)
                        .foregroundStyle(.yellow)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("\\(value) stars")
            }
        }
    }
}

#Preview {
    let props = RatingProps()
    props.rating = 3
    return RatingView(props: props)
}`;

  GUIDE.add({
    id: "expo-native",
    section: "ship",
    order: 4,
    title: "SwiftUI inside Expo",
    navTitle: "SwiftUI inside Expo",
    rn: ["Expo Modules API", "create-expo-module", "requireNativeModule", "requireNativeView", "@expo/ui", "config plugins", "expo-dev-client", "Expo Go"],
    swift: ["Module", "ModuleDefinition", "Function", "AsyncFunction", "Events", "Constant", "ExpoView", "UIHostingController"],
    summary: "You do not have to rewrite your app to use Swift. This page shows when to stay in Expo, how to write a Swift module with the Expo Modules API, how to show a SwiftUI view inside React Native, what `@expo/ui` is, and why you need a development build.",
    minutes: 24,
    blocks: [
      { t: "h", text: "Stay in Expo, or rewrite?" },
      { t: "p", text: "There are two ways to bring SwiftUI into your work. You can **keep your Expo app** and write Swift only where you need it, as a native module or a native view. Or you can **rewrite the app** as a native SwiftUI project, like the rest of this guide shows.\n\nBoth are good choices. The right one depends on your app and your team." },
      {
        t: "table",
        title: "Which path fits?",
        head: ["Your situation", "Better choice", "Why"],
        rows: [
          ["The app works, and you need one iOS feature that no Expo package offers", "Stay in Expo + a Swift module", "A module is a few Swift files. The rest of the app stays the same."],
          ["One screen or control must look and feel fully native", "Stay in Expo + a native view, or `@expo/ui`", "You host SwiftUI inside a React Native screen."],
          ["You ship to Android too, and share most of the code", "Stay in Expo", "A SwiftUI rewrite is iOS only. Android would need its own app."],
          ["Most of your team writes TypeScript, and few know Swift", "Stay in Expo", "Keep Swift small and well tested."],
          ["You depend on EAS Update for fast fixes", "Stay in Expo", "EAS Update keeps working for the JavaScript part."],
          ["The app is iOS only and uses many Apple frameworks on many screens (SwiftData, App Intents, widgets)", "Rewrite in SwiftUI", "Each bridge between JavaScript and Swift is code you must write and maintain."],
          ["You want new iOS design and APIs as soon as they ship", "Rewrite in SwiftUI, or use `@expo/ui` for some controls", "Native code gets new SwiftUI APIs the day Xcode ships."],
          ["App size and launch time matter a lot", "Rewrite in SwiftUI", "A native app does not load a JavaScript engine and bundle."]
        ]
      },
      { t: "rn", title: "You can move step by step", text: "Many teams start with one Swift module, then a native view, and later decide about a rewrite. Everything you learn on the other pages of this guide (Swift, SwiftUI views, `@Observable`) is what you write inside these modules too." },

      { t: "h", text: "Create a local Expo module" },
      { t: "p", text: "The **Expo Modules API** lets you write Swift (and Kotlin for Android) and call it from TypeScript. A **local module** lives inside your app's repository, in a `modules/` folder. You do not publish it to npm. Read the [Expo Modules API overview](https://docs.expo.dev/modules/overview/) for the full picture." },
      {
        t: "code",
        lang: "bash",
        file: "Terminal",
        code: `# In the root of your Expo project (the folder with package.json)
npx create-expo-module@latest --local`,
        note: "The tool asks for a name. Accept the defaults for the rest. This page uses a module called `device-status`."
      },
      {
        t: "code",
        lang: "text",
        label: "Folder layout",
        code: `modules/
  device-status/
    expo-module.config.json   // which platforms and native classes the module has
    index.ts                  // what your app imports
    src/                      // TypeScript: types and the requireNativeModule call
    ios/                      // Swift files and a .podspec file
    android/                  // Kotlin files`,
        note: "The exact file names inside `src/` and `ios/` depend on the module name and the options you pick."
      },
      {
        t: "steps",
        items: [
          "If your project has no `ios` folder yet, run `npx expo prebuild --clean`. If it already has one made by prebuild, run `npx pod-install`.",
          "Open the iOS project in Xcode with `xed ios`.",
          "Find your Swift file in the Project navigator under **Pods > Development Pods > DeviceStatus**. Edit it there to get autocomplete and errors as you type.",
          "Start the dev server with `npx expo start`, then build and run from Xcode (⌘R). `npx expo run:ios` also works."
        ]
      },
      { t: "tip", title: "Two styles of module code", text: "This page uses the classic **Module DSL**: a `definition()` function with calls like `Name`, `Function` and `Events`. Expo SDK 59 and later also offer the **Expo Modules API 2.0**, which uses Swift attributes such as `@ExpoModule` and `@JS` instead. `create-expo-module` has a `--modules-api` option (`v1` or `v2`) to choose. Both are in the Expo docs. The ideas on this page apply to both." },

      { t: "h", text: "The Swift module definition" },
      { t: "p", text: "A module is a Swift class that inherits from `Module`. Its `definition()` function describes what JavaScript can see. It uses a small **DSL** (a domain-specific language: a set of functions that reads like a configuration).\n\nThis module tells JavaScript whether Low Power Mode is on, sends an event when it changes, and reports the phone's thermal state." },
      {
        t: "code",
        file: "modules/device-status/ios/DeviceStatusModule.swift",
        check: "none",
        why: "This code imports ExpoModulesCore, which only exists inside an Expo project's iOS build.",
        code: `import ExpoModulesCore

public class DeviceStatusModule: Module {
    public func definition() -> ModuleDefinition {
        // The name TypeScript passes to requireNativeModule("DeviceStatus")
        Name("DeviceStatus")

        // A value computed once, on first use, then cached
        Constant("systemVersion") {
            ProcessInfo.processInfo.operatingSystemVersionString
        }

        // Events that JavaScript can listen to
        Events("onLowPowerModeChange")

        // Synchronous: JavaScript waits for the result, so keep it fast
        Function("isLowPowerModeOn") { () -> Bool in
            ProcessInfo.processInfo.isLowPowerModeEnabled
        }

        // Asynchronous: returns a Promise in JavaScript
        AsyncFunction("thermalState") { () -> String in
            ThermalStatus.name(for: ProcessInfo.processInfo.thermalState)
        }

        // Called when JavaScript adds its first listener, and removes its last one
        OnStartObserving {
            NotificationCenter.default.addObserver(
                self,
                selector: #selector(self.powerStateChanged),
                name: .NSProcessInfoPowerStateDidChange,
                object: nil
            )
        }

        OnStopObserving {
            NotificationCenter.default.removeObserver(self)
        }
    }

    @objc
    private func powerStateChanged() {
        sendEvent("onLowPowerModeChange", [
            "isLowPowerModeOn": ProcessInfo.processInfo.isLowPowerModeEnabled
        ])
    }
}`,
        note: "Function arguments are typed closure parameters, for example `Function(\"add\") { (a: Int, b: Int) in a + b }`. Expo converts JavaScript numbers, strings, arrays and objects to these Swift types for you."
      },
      { t: "warn", title: "Constant, not Constants", text: "Older modules and tutorials use `Constants([\"systemVersion\": ...])` with a dictionary. The current Expo docs mark `Constants` as deprecated. Use one `Constant(\"name\") { value }` per value." },
      { t: "p", text: "Keep the real logic in plain Swift files that do not import `ExpoModulesCore`. The module only connects JavaScript to them. You can test plain Swift with Swift Testing, and you can reuse it if you rewrite the app in SwiftUI later." },
      {
        t: "code",
        file: "modules/device-status/ios/ThermalStatus.swift",
        check: "ios",
        code: `import Foundation

enum ThermalStatus {
    static func name(for state: ProcessInfo.ThermalState) -> String {
        switch state {
        case .nominal: "nominal"
        case .fair: "fair"
        case .serious: "serious"
        case .critical: "critical"
        @unknown default: "unknown"
        }
    }
}`,
        note: "`@unknown default` handles cases Apple might add in a future iOS version."
      },
      {
        t: "table",
        title: "The Module DSL in TypeScript terms",
        head: ["Swift", "What JavaScript gets"],
        rows: [
          ["`Name(\"DeviceStatus\")`", "The name for `requireNativeModule(\"DeviceStatus\")`."],
          ["`Constant(\"systemVersion\") { ... }`", "A property: `DeviceStatus.systemVersion`."],
          ["`Function(\"isLowPowerModeOn\") { ... }`", "A normal function that returns a value right away."],
          ["`AsyncFunction(\"thermalState\") { ... }`", "A function that returns a `Promise`. It does not block the JavaScript thread."],
          ["`Events(\"onLowPowerModeChange\")`", "An event for `addListener(\"onLowPowerModeChange\", ...)`."],
          ["`sendEvent(\"onLowPowerModeChange\", [...])`", "Calls every listener with that object."],
          ["`View(SomeView.self) { Prop(...) }`", "A native component (see below)."]
        ]
      },

      { t: "h", text: "Calling it from TypeScript" },
      { t: "p", text: "On the TypeScript side, you describe the module with a `declare class` and load it with `requireNativeModule`. The class extends `NativeModule`, which gives you `addListener` with typed events." },
      {
        t: "code",
        lang: "ts",
        file: "modules/device-status/src/DeviceStatusModule.ts",
        code: `import { NativeModule, requireNativeModule } from "expo";

type DeviceStatusEvents = {
  onLowPowerModeChange(event: { isLowPowerModeOn: boolean }): void;
};

declare class DeviceStatusModule extends NativeModule<DeviceStatusEvents> {
  systemVersion: string;
  isLowPowerModeOn(): boolean;
  thermalState(): Promise<"nominal" | "fair" | "serious" | "critical" | "unknown">;
}

export default requireNativeModule<DeviceStatusModule>("DeviceStatus");`,
        note: "Some older examples import `requireNativeModule` from `expo-modules-core`. Current docs import it from `expo`."
      },
      {
        t: "code",
        lang: "tsx",
        file: "components/PowerBanner.tsx",
        code: `import { useEffect, useState } from "react";
import { Text } from "react-native";
import DeviceStatus from "@/modules/device-status";

export function PowerBanner() {
  const [lowPower, setLowPower] = useState(() => DeviceStatus.isLowPowerModeOn());

  useEffect(() => {
    const subscription = DeviceStatus.addListener("onLowPowerModeChange", (event) => {
      setLowPower(event.isLowPowerModeOn);
    });
    return () => subscription.remove();
  }, []);

  if (!lowPower) return null;
  return <Text>Low Power Mode is on. Photo sync is paused.</Text>;
}`
      },
      { t: "rn", title: "Types are not checked across the bridge", text: "The `declare class` is a promise you make to TypeScript. Nothing checks that it matches the Swift code. If you rename a function in Swift and forget the TypeScript file, the app fails at run time. Change both files together." },

      { t: "h", text: "Native views that host SwiftUI" },
      { t: "p", text: "A module can also offer a **native view**: a component you use in JSX, drawn by native code. In the Module DSL, a view is a UIKit class that inherits from `ExpoView`. The Expo docs say direct support for SwiftUI views is planned, so check the docs for your SDK version.\n\nToday's way is to put your SwiftUI view inside a `UIHostingController`. A hosting controller is a UIKit object that shows a SwiftUI view. First, write the SwiftUI view. It is normal SwiftUI, so you can build it with previews." },
      { t: "code", file: "modules/rating/ios/RatingView.swift", check: "ios", code: RATING_VIEW },
      {
        t: "preview",
        frame: "bare",
        plain: true,
        html: `<div class="hstack" style="--gap:6px;justify-content:flex-start"><i class="sym lg c-yellow" data-s="star.fill"></i><i class="sym lg c-yellow" data-s="star.fill"></i><i class="sym lg c-yellow" data-s="star.fill"></i><i class="sym lg c-yellow" data-s="star"></i><i class="sym lg c-yellow" data-s="star"></i></div>`,
        caption: "The `#Preview` with a rating of 3."
      },
      { t: "p", text: "Then wrap it in an `ExpoView` and register it with `View(...)` in the module. Each `Prop` setter copies a value from React into the `@Observable` props object, and SwiftUI redraws. The `EventDispatcher` sends events back to React." },
      {
        t: "code",
        file: "modules/rating/ios/RatingModule.swift",
        check: "none",
        why: "This code imports ExpoModulesCore, which only exists inside an Expo project's iOS build.",
        code: `import ExpoModulesCore
import SwiftUI

class RatingHostView: ExpoView {
    let props = RatingProps()
    let onRatingChange = EventDispatcher()
    private var hostingController: UIHostingController<RatingView>?

    required init(appContext: AppContext? = nil) {
        super.init(appContext: appContext)
        let controller = UIHostingController(rootView: RatingView(props: props))
        controller.view.backgroundColor = .clear
        addSubview(controller.view)
        hostingController = controller

        props.onChange = { [weak self] value in
            self?.onRatingChange(["rating": value])
        }
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        hostingController?.view.frame = bounds
    }
}

public class RatingModule: Module {
    public func definition() -> ModuleDefinition {
        Name("Rating")

        View(RatingHostView.self) {
            Events("onRatingChange")

            Prop("rating") { (view: RatingHostView, rating: Int) in
                view.props.rating = rating
            }

            Prop("maximum") { (view: RatingHostView, maximum: Int) in
                view.props.maximum = maximum
            }
        }
    }
}`,
        note: "The `EventDispatcher` property must have the same name as the event in `Events(...)`. `[weak self]` stops the closure from keeping the view alive after React removes it."
      },
      {
        t: "code",
        lang: "tsx",
        file: "modules/rating/src/RatingView.tsx",
        code: `import { requireNativeView } from "expo";
import type { ViewProps } from "react-native";

type RatingChangeEvent = { nativeEvent: { rating: number } };

type Props = ViewProps & {
  rating: number;
  maximum?: number;
  onRatingChange?: (event: RatingChangeEvent) => void;
};

const NativeRatingView: React.ComponentType<Props> = requireNativeView("Rating");

export default function RatingView(props: Props) {
  return <NativeRatingView {...props} />;
}

// In a screen:
// <RatingView
//   style={{ height: 44, width: 180 }}
//   rating={rating}
//   onRatingChange={(e) => setRating(e.nativeEvent.rating)}
// />`
      },
      { t: "warn", title: "Give the native view a size", text: "React Native's layout decides the frame of a native view, not SwiftUI. If you give it no `style` with a height (or `flex`), it can have a height of zero and you see nothing. Set a size in `style`, as in the example." },

      { t: "h", text: "@expo/ui: SwiftUI components from React" },
      { t: "p", text: "Writing your own native view is not always needed. The **`@expo/ui`** package gives you real SwiftUI components (and Jetpack Compose components on Android) that you use from React. On iOS you import them from `@expo/ui/swift-ui`.\n\nEvery `@expo/ui` component must sit inside a `Host` component. `Host` is the bridge between React Native's layout and SwiftUI. Flexbox styles apply to the `Host`, not to the SwiftUI components inside it. The docs page lists the package as included in Expo Go, so you can try it before you write any Swift.\n\nThe list of components and their props changes between SDK versions. Read the [@expo/ui documentation](https://docs.expo.dev/versions/latest/sdk/ui/) for your SDK before you use it." },
      {
        t: "table",
        head: ["Use @expo/ui when", "Write your own module when"],
        rows: [
          ["You need standard native controls, such as buttons, pickers and switches, with the real iOS look", "You need an Apple framework or API, not only UI"],
          ["You do not want to maintain Swift code", "You need a custom SwiftUI view, like the rating view above"],
          ["You want native controls on Android too (`@expo/ui` also has Jetpack Compose components)", "You need full control over props, events and performance"]
        ]
      },

      { t: "h", text: "Config plugins and Info.plist" },
      { t: "p", text: "In a native project you edit `Info.plist` and capabilities in Xcode. In an Expo project that uses **Continuous Native Generation** (CNG), the `ios` folder is generated by `npx expo prebuild`. Changes you make by hand in `ios` are lost the next time it is generated with `--clean`. So native settings go in `app.json`, or in a **config plugin**. A config plugin is a JavaScript function that changes the native project during prebuild." },
      {
        t: "code",
        lang: "json",
        file: "app.json",
        code: `{
  "expo": {
    "ios": {
      "infoPlist": {
        "NSCameraUsageDescription": "The camera is used to scan the barcode on a product."
      }
    },
    "plugins": ["./plugins/withScanner"]
  }
}`,
        note: "`ios.infoPlist` is enough for simple keys. Use a plugin when the value depends on options, or when a module needs several changes at once."
      },
      {
        t: "code",
        lang: "js",
        file: "plugins/withScanner.js",
        code: `const { withInfoPlist } = require("expo/config-plugins");

const withScanner = (config, options = {}) => {
  return withInfoPlist(config, (config) => {
    config.modResults.NSCameraUsageDescription =
      options.cameraText ?? "The camera is used to scan the barcode on a product.";
    return config;
  });
};

module.exports = withScanner;`,
        note: "`config.modResults` is the `Info.plist` as a JavaScript object. Other helpers in `expo/config-plugins`, such as `withEntitlementsPlist` and `withXcodeProject`, change other native files. A module in `modules/` can also ship its own plugin in an `app.plugin.js` file."
      },
      {
        t: "code",
        lang: "plist",
        file: "ios/Shop/Info.plist (after prebuild)",
        code: `<key>NSCameraUsageDescription</key>
<string>The camera is used to scan the barcode on a product.</string>`
      },
      { t: "warn", title: "Do not edit generated files by hand", text: "If your project uses prebuild, treat the `ios` folder as output. Put every native change in `app.json`, a config plugin or a module. If you commit the `ios` folder and never run prebuild again, you can edit it in Xcode instead, but then you maintain it yourself." },

      { t: "h", text: "You need a development build, not Expo Go" },
      { t: "p", text: "**Expo Go** is an app with a fixed set of native modules inside. It cannot load your Swift code. To run a project with your own modules, you make a **development build**. A development build is your own version of Expo Go, with your native code and the `expo-dev-client` tools inside." },
      {
        t: "code",
        lang: "bash",
        file: "Terminal",
        code: `# 1. Add the development client
npx expo install expo-dev-client

# 2a. Build and run on your Mac (needs Xcode)
npx expo run:ios

# 2b. Or build in the cloud with EAS
eas build --platform ios --profile development

# 3. Start the dev server. It now opens your development build.
npx expo start`
      },
      {
        t: "list",
        items: [
          "**When you change TypeScript**, Fast Refresh works as usual.",
          "**When you change Swift code**, rebuild the app (⌘R in Xcode, or `npx expo run:ios`). Fast Refresh only reloads JavaScript.",
          "**When you change native config** (`app.json` native fields, plugins, the Expo SDK version), run `npx expo prebuild --clean` and rebuild.",
          "**EAS Update** still sends JavaScript changes, but a build with new Swift code needs a new store release. Use a `runtimeVersion` policy such as `fingerprint`, so updates only go to builds with matching native code."
        ]
      },
      {
        t: "map",
        title: "Expo native work in one table",
        rows: [
          ["Custom native code", "A local Expo module in `modules/`", "`npx create-expo-module@latest --local`."],
          ["`requireNativeModule(\"X\")`", "`Name(\"X\")`", "The name must match on both sides."],
          ["A module constant", "`Constant(\"name\") { ... }`", "Not the deprecated `Constants([...])`."],
          ["A sync function", "`Function(\"name\") { ... }`", "Blocks the JavaScript thread until it returns."],
          ["A function that returns a Promise", "`AsyncFunction(\"name\") { ... }`", "Runs off the JavaScript thread."],
          ["`addListener(\"event\", ...)`", "`Events(\"event\")` + `sendEvent(...)`", "Start and stop native observers in `OnStartObserving` / `OnStopObserving`."],
          ["A native component", "`View(MyView.self)` with an `ExpoView` subclass", "Load it with `requireNativeView(\"Module\")`."],
          ["SwiftUI inside React Native", "`UIHostingController` inside the `ExpoView`", "Or use `@expo/ui` for standard controls."],
          ["Component props", "`Prop(\"name\") { (view, value: Type) in ... }`", "Copy the value into an `@Observable` props object."],
          ["Component events", "`let onEvent = EventDispatcher()`", "Arrive in React as `event.nativeEvent`."],
          ["`Info.plist` changes", "`ios.infoPlist` or a config plugin", "Do not edit generated files."],
          ["Expo Go", "A development build", "Expo Go cannot load your Swift code."]
        ]
      },

      {
        t: "exercise",
        title: "A quantity stepper for React Native",
        prompt: "Write the SwiftUI part of a native view called `QuantityStepperView`. Make an `@Observable` class `QuantityProps` with `value` (starts at 1), `minimum` (1), `maximum` (10) and an `onChange: (Int) -> Void` closure. The view shows a minus button, the value, and a plus button. The buttons change the value by one, never go past `minimum` or `maximum`, and call `onChange` with the new value. Disable a button when it cannot change the value. Add a `#Preview`.",
        hint: "Write a private `change(by step: Int)` function. Clamp the new value with `min(max(value + step, minimum), maximum)`. Use `.disabled(props.value <= props.minimum)` on the minus button. `Button(\"Less\", systemImage: \"minus\")` with `.labelStyle(.iconOnly)` keeps a label for VoiceOver.",
        solution: `import SwiftUI

@Observable
final class QuantityProps {
    var value = 1
    var minimum = 1
    var maximum = 10
    var onChange: (Int) -> Void = { _ in }
}

struct QuantityStepperView: View {
    let props: QuantityProps

    var body: some View {
        HStack(spacing: 16) {
            Button("Less", systemImage: "minus") {
                change(by: -1)
            }
            .disabled(props.value <= props.minimum)

            Text("\\(props.value)")
                .font(.title3.monospacedDigit())
                .frame(minWidth: 32)

            Button("More", systemImage: "plus") {
                change(by: 1)
            }
            .disabled(props.value >= props.maximum)
        }
        .labelStyle(.iconOnly)
        .buttonStyle(.bordered)
    }

    private func change(by step: Int) {
        let newValue = min(max(props.value + step, props.minimum), props.maximum)
        guard newValue != props.value else { return }
        props.value = newValue
        props.onChange(newValue)
    }
}

#Preview {
    QuantityStepperView(props: QuantityProps())
}`,
        check: "ios",
        explain: "This is the same shape as `RatingView`. To use it from React Native, you would add an `ExpoView` that hosts it, with `Prop(\"value\")`, `Prop(\"minimum\")`, `Prop(\"maximum\")` and an `onValueChange` event dispatcher. `.monospacedDigit()` keeps the width of the number steady when it changes."
      },
      {
        t: "quiz",
        q: "You added a local Swift module. In Expo Go, the app says it cannot find the native module. What is wrong?",
        options: ["The module name must start with `Expo`", "Expo Go cannot load your own native code. Make a development build.", "You must publish the module to npm first", "`AsyncFunction` does not work on iOS"],
        answer: 1,
        why: "Expo Go only contains the native modules it was built with. A development build (`npx expo run:ios` or `eas build --profile development`) includes your Swift code."
      },
      {
        t: "quiz",
        q: "Your project runs `npx expo prebuild --clean` in CI. Where should a new `Info.plist` key go?",
        options: ["Edit `ios/Shop/Info.plist` in Xcode", "In `app.json` under `ios.infoPlist`, or in a config plugin", "In the Swift module's `definition()`", "In `expo-module.config.json`"],
        answer: 1,
        why: "Prebuild generates the `ios` folder again, so hand edits are lost. `app.json` and config plugins are applied every time prebuild runs."
      }
    ]
  });
})();
