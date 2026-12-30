/* Device section: storage, notifications, device APIs, animations. */

GUIDE.add({
  id: "storage",
  section: "device",
  order: 2,
  title: "AsyncStorage, SecureStore & SwiftData",
  navTitle: "Storage & SwiftData",
  rn: ["AsyncStorage", "expo-secure-store", "expo-sqlite", "MMKV", "WatermelonDB", "expo-file-system"],
  swift: ["@AppStorage", "UserDefaults", "Keychain", "SwiftData", "@Model", "@Query", "#Predicate", "FileManager"],
  summary: "Small settings go in `UserDefaults` with `@AppStorage`, secrets go in the Keychain, and real data goes in SwiftData. All of them are built into iOS, so you do not install a package.",
  minutes: 24,
  blocks: [
    { t: "h", text: "Where iOS keeps your data" },
    { t: "p", text: "In an Expo app, every kind of storage is a package. You use AsyncStorage or MMKV for small values, expo-secure-store for tokens, expo-sqlite or WatermelonDB for tables, and expo-file-system for files.\n\nOn iOS, the same four jobs are done by parts of the system. You import them. You do not install them:" },
    {
      t: "list",
      items: [
        "**`UserDefaults`** stores small values, like settings and flags. Inside a view you read and write it with `@AppStorage`.",
        "**The Keychain** stores secrets, like tokens and passwords. The system encrypts them for you.",
        "**SwiftData** is Apple's database framework. You describe your data as Swift classes, and SwiftData saves them in SQLite for you.",
        "**`FileManager`** and `Data` read and write files, for example a JSON file or a downloaded image."
      ]
    },
    { t: "rn", title: "The big difference: no await for settings", text: "AsyncStorage is asynchronous. You read a value in a `useEffect`, show a loading state, and then show the real screen. `UserDefaults` is synchronous. The saved value is ready before the first frame, so there is no loading state and no flash of the wrong theme." },

    { t: "h", text: "Small settings: AsyncStorage → @AppStorage" },
    { t: "p", text: "`@AppStorage` is a property wrapper. A property wrapper is a word with `@` in front of a property that adds behaviour to it, like `@State`. `@AppStorage(\"units\")` works like `@State`, but it also saves the value in `UserDefaults` under the key `\"units\"`. When the user opens the app again, the value is still there." },
    {
      t: "compare",
      title: "A settings screen that remembers",
      rnFile: "Settings.tsx",
      swiftFile: "SettingsView.swift",
      rn: `import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Switch, View } from "react-native";

type Units = "metric" | "imperial";

export default function Settings() {
  const [units, setUnits] = useState<Units>("metric");
  const [showTips, setShowTips] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const u = await AsyncStorage.getItem("units");
      const t = await AsyncStorage.getItem("showTips");
      if (u === "metric" || u === "imperial") setUnits(u);
      if (t !== null) setShowTips(t === "true");
      setLoaded(true);
    })();
  }, []);

  if (!loaded) return null; // avoid showing the wrong values

  return (
    <View>
      <UnitsControl
        value={units}
        onChange={(u) => { setUnits(u); AsyncStorage.setItem("units", u); }}
      />
      <Row label="Show tips">
        <Switch
          value={showTips}
          onValueChange={(t) => { setShowTips(t); AsyncStorage.setItem("showTips", String(t)); }}
        />
      </Row>
    </View>
  );
}
// ...plus UnitsControl, Row and styles`,
      swift: `import SwiftUI

enum Units: String {
    case metric, imperial
}

struct SettingsView: View {
    @AppStorage("units") private var units: Units = .metric
    @AppStorage("showTips") private var showTips = true

    var body: some View {
        NavigationStack {
            Form {
                Section("Display") {
                    Picker("Units", selection: $units) {
                        Text("Metric").tag(Units.metric)
                        Text("Imperial").tag(Units.imperial)
                    }
                    .pickerStyle(.segmented)

                    Toggle("Show tips", isOn: $showTips)
                }
            }
            .navigationTitle("Settings")
        }
    }
}

#Preview {
    SettingsView()
}`,
      check: "ios",
      note: "`Units` is an enum with a `String` raw value, so `@AppStorage` can save it as the text `\"metric\"` or `\"imperial\"`. The value after `=` is the default. It is used until the user picks something."
    },
    {
      t: "preview",
      height: 560,
      html: `<div class="ios-nav"><div class="large">Settings</div></div>
<div class="ios-list">
  <div class="ios-header">Display</div>
  <div class="ios-group">
    <div class="ios-row"><div class="ios-seg" data-bind="units"><button aria-pressed="true" data-value="metric">Metric</button><button aria-pressed="false" data-value="imperial">Imperial</button></div></div>
    <div class="ios-row"><span class="label">Show tips</span><button class="ios-toggle" role="switch" aria-checked="true" aria-label="Show tips" data-bind="tips" data-on="true" data-off="false"></button></div>
  </div>
  <div class="ios-card flat r12 t-footnote mono" style="margin-top:40px">
    <div class="secondary">UserDefaults</div>
    <div>"units": "<span data-out="units">metric</span>"</div>
    <div>"showTips": <span data-out="tips">true</span></div>
  </div>
</div>`,
      caption: "Change the units or the toggle. The grey box is not part of the screen. It shows what `@AppStorage` writes to `UserDefaults`."
    },
    { t: "rn", title: "No strings, no loading state", text: "AsyncStorage only stores strings, so you convert booleans and numbers yourself, and you wait for every read. `@AppStorage` keeps the real type: `Bool`, `Int`, `Double`, `String`, `URL`, `Data`, `Date` (iOS 18 and later), or an enum with a `String` or `Int` raw value.\n\nIt also keeps views in sync. If two screens use `@AppStorage(\"showTips\")`, a change in one screen updates the other one at once. You do not need a context provider for this." },

    { t: "h3", text: "UserDefaults outside a view" },
    { t: "p", text: "`@AppStorage` is made for SwiftUI views. In a plain function or a class, use `UserDefaults.standard` directly. This is like calling AsyncStorage from a helper file, but without `await`." },
    {
      t: "compare",
      rnFile: "launch.ts",
      swiftFile: "LaunchTracker.swift",
      rnLang: "ts",
      rn: `import AsyncStorage from "@react-native-async-storage/async-storage";

export async function trackLaunch() {
  const raw = await AsyncStorage.getItem("launchCount");
  const count = Number(raw ?? "0") + 1;
  await AsyncStorage.setItem("launchCount", String(count));
  return count;
}

export async function resetOnboarding() {
  await AsyncStorage.removeItem("hasSeenOnboarding");
}`,
      swift: `import Foundation

enum LaunchTracker {
    static func trackLaunch() -> Int {
        let defaults = UserDefaults.standard
        let count = defaults.integer(forKey: "launchCount") + 1
        defaults.set(count, forKey: "launchCount")
        return count
    }

    static func resetOnboarding() {
        UserDefaults.standard.removeObject(forKey: "hasSeenOnboarding")
    }
}`,
      check: "ios",
      note: "`integer(forKey:)` returns `0` when nothing is saved, and `bool(forKey:)` returns `false`. `string(forKey:)` returns an optional, so it is `nil` when nothing is saved. An enum with no cases, like `LaunchTracker`, is a common way to group helper functions."
    },
    { t: "warn", title: "UserDefaults is not for secrets or big data", text: "`UserDefaults` saves a plain property list file in your app's folder. It has no extra encryption, so it is the wrong place for a token or a password. iOS also reads the whole file into memory, so keep it small: settings and flags, not a list of 500 orders." },

    { t: "h", text: "Tokens and passwords: SecureStore → the Keychain" },
    { t: "p", text: "expo-secure-store saves values in the iOS Keychain. The Keychain is an encrypted store that the system keeps for every app. In Swift you talk to it with the Security framework.\n\nThe Security API is old and C-style. You build a dictionary that describes the item, then you call a function with it. Most apps wrap it once in a small helper like the one below, and then never look at it again." },
    {
      t: "compare",
      title: "Save, read and delete a token",
      rnFile: "token.ts",
      swiftFile: "KeychainStore.swift",
      rnLang: "ts",
      rn: `import * as SecureStore from "expo-secure-store";

export async function saveToken(token: string) {
  await SecureStore.setItemAsync("authToken", token);
}

export async function readToken() {
  // string, or null when nothing is saved
  return SecureStore.getItemAsync("authToken");
}

export async function deleteToken() {
  await SecureStore.deleteItemAsync("authToken");
}`,
      swift: `import Foundation
import Security

enum KeychainStore {
    struct KeychainError: Error {
        let status: OSStatus
    }

    private static let service = Bundle.main.bundleIdentifier ?? "app"

    static func save(_ value: String, for key: String) throws {
        try delete(key) // SecItemAdd fails if the item already exists
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: key,
            kSecValueData as String: Data(value.utf8),
            kSecAttrAccessible as String: kSecAttrAccessibleWhenUnlocked
        ]
        let status = SecItemAdd(query as CFDictionary, nil)
        guard status == errSecSuccess else { throw KeychainError(status: status) }
    }

    static func read(_ key: String) throws -> String? {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: key,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne
        ]
        var result: AnyObject?
        let status = SecItemCopyMatching(query as CFDictionary, &result)
        if status == errSecItemNotFound { return nil }
        guard status == errSecSuccess, let data = result as? Data else {
            throw KeychainError(status: status)
        }
        return String(decoding: data, as: UTF8.self)
    }

    static func delete(_ key: String) throws {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: key
        ]
        let status = SecItemDelete(query as CFDictionary)
        guard status == errSecSuccess || status == errSecItemNotFound else {
            throw KeychainError(status: status)
        }
    }
}`,
      check: "ios",
      note: "The Keychain finds an item by three things: its class (`kSecClassGenericPassword` for any secret string), a service (here your bundle ID) and an account (here the key). `OSStatus` is a number code. `errSecSuccess` means it worked."
    },
    { t: "p", text: "The helper functions are synchronous and they can throw. A function that can throw is called with `try`. `try?` turns an error into `nil`, which is fine when you only need to know if a token exists. See [Errors & async/await](#swift-async) for `try`, `try?` and `throws`." },
    {
      t: "code",
      file: "AccountView.swift",
      check: "ios",
      ctx: `import Security

enum KeychainStore {
    static func save(_ value: String, for key: String) throws {}
    static func read(_ key: String) throws -> String? { nil }
    static func delete(_ key: String) throws {}
}`,
      code: `struct AccountView: View {
    @State private var isSignedIn = false

    var body: some View {
        VStack(spacing: 16) {
            if isSignedIn {
                Text("You are signed in.")
                Button("Sign Out", role: .destructive) {
                    try? KeychainStore.delete("authToken")
                    isSignedIn = false
                }
            } else {
                Button("Sign In") {
                    // In a real app, the token comes from your server.
                    try? KeychainStore.save("token-from-server", for: "authToken")
                    isSignedIn = true
                }
                .buttonStyle(.borderedProminent)
            }
        }
        .task {
            isSignedIn = (try? KeychainStore.read("authToken")) != nil
        }
    }
}`,
      note: "This view uses the `KeychainStore` from the block above."
    },
    { t: "tip", title: "No setup needed", text: "The Keychain works in the Simulator. Your app's own items need no capability and no `Info.plist` key. You only add the **Keychain Sharing** capability when two of your apps, or your app and its widget, must read the same items." },
    { t: "warn", title: "Keychain items can outlive the app", text: "When a user deletes your app, iOS deletes its `UserDefaults` and its files. Keychain items usually stay on the device. So after a reinstall, `read(\"authToken\")` can return an old token.\n\nA common fix: at launch, check a `UserDefaults` flag such as `hasLaunchedBefore`. If it is missing, this is a fresh install, so delete your Keychain items and then set the flag." },

    { t: "h", text: "A real database: expo-sqlite → SwiftData" },
    { t: "p", text: "For lists of records that you add, change, sort and search, Expo apps use expo-sqlite, WatermelonDB or an ORM on top of SQLite. On iOS, SwiftData does this job. It also stores your data in SQLite, but you never write SQL.\n\nYou need three pieces:" },
    {
      t: "list",
      items: [
        "**`@Model`** on a class turns it into a stored type, like a table. Each property becomes a column.",
        "**`.modelContainer(for:)`** on your app creates the database file. It also puts a **model context** in the environment. The model context is the object you use to insert and delete records.",
        "**`@Query`** in a view reads records and keeps them up to date. When the data changes, the view redraws by itself."
      ]
    },
    {
      t: "compare",
      title: "A shopping list",
      rnFile: "ShoppingList.tsx",
      swiftFile: "ShoppingApp.swift",
      rn: `import { SQLiteProvider, useSQLiteContext, type SQLiteDatabase } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";

type Item = { id: number; name: string; done: number; created_at: number };

export default function App() {
  return (
    <SQLiteProvider databaseName="shopping.db" onInit={migrate}>
      <ShoppingList />
    </SQLiteProvider>
  );
}

async function migrate(db: SQLiteDatabase) {
  await db.execAsync(\`CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL)\`);
}

function ShoppingList() {
  const db = useSQLiteContext();
  const [items, setItems] = useState<Item[]>([]);
  const [name, setName] = useState("");

  const load = useCallback(async () => {
    setItems(await db.getAllAsync<Item>("SELECT * FROM items ORDER BY created_at DESC"));
  }, [db]);
  useEffect(() => { load(); }, [load]);

  async function add() {
    if (!name) return;
    await db.runAsync("INSERT INTO items (name, created_at) VALUES (?, ?)", name, Date.now());
    setName("");
    load(); // reload by hand after every write
  }

  async function toggle(item: Item) {
    await db.runAsync("UPDATE items SET done = ? WHERE id = ?", item.done ? 0 : 1, item.id);
    load();
  }

  async function remove(item: Item) {
    await db.runAsync("DELETE FROM items WHERE id = ?", item.id);
    load();
  }
  // ...TextInput, FlatList with swipeable rows, and styles
}`,
      swift: `import SwiftUI
import SwiftData

@Model
final class ShoppingItem {
    var name: String
    var isDone: Bool
    var createdAt: Date

    init(name: String) {
        self.name = name
        self.isDone = false
        self.createdAt = .now
    }
}

@main
struct ShoppingApp: App {
    var body: some Scene {
        WindowGroup {
            ShoppingListView()
        }
        .modelContainer(for: ShoppingItem.self)
    }
}

struct ShoppingListView: View {
    @Environment(\\.modelContext) private var modelContext
    @Query(sort: \\ShoppingItem.createdAt, order: .reverse) private var items: [ShoppingItem]
    @State private var name = ""

    var body: some View {
        NavigationStack {
            List {
                Section {
                    TextField("Add an item", text: $name)
                        .onSubmit(add)
                }
                Section {
                    ForEach(items) { item in
                        Button {
                            item.isDone.toggle()
                        } label: {
                            HStack {
                                Image(systemName: item.isDone ? "checkmark.circle.fill" : "circle")
                                    .foregroundStyle(item.isDone ? Color.blue : Color.secondary)
                                Text(item.name)
                                    .foregroundStyle(.primary)
                            }
                        }
                    }
                    .onDelete { offsets in
                        for index in offsets {
                            modelContext.delete(items[index])
                        }
                    }
                }
            }
            .navigationTitle("Shopping")
        }
    }

    private func add() {
        guard !name.isEmpty else { return }
        modelContext.insert(ShoppingItem(name: name))
        name = ""
    }
}

#Preview {
    ShoppingListView()
        .modelContainer(for: ShoppingItem.self, inMemory: true)
}`,
      check: "ios",
      note: "`inMemory: true` in the preview makes a database that is never written to disk, so every preview starts empty. `@main` marks the app's entry point, like the root `_layout.tsx` in expo-router."
    },
    {
      t: "preview",
      height: 560,
      html: `<div class="ios-nav"><div class="large">Shopping</div></div>
<div class="ios-list">
  <div class="ios-group" style="margin-top:8px"><div class="ios-row"><input class="ios-field" placeholder="Add an item" aria-label="Add an item"></div></div>
  <div class="ios-group" style="margin-top:28px">
    <div class="ios-row tap" data-check><span class="ios-check"><i class="sym" data-s="checkmark" hidden></i></span><span class="label">Oat milk</span></div>
    <div class="ios-row tap" data-check><span class="ios-check on"><i class="sym" data-s="checkmark"></i></span><span class="label">Bread</span></div>
    <div class="ios-row tap" data-check><span class="ios-check"><i class="sym" data-s="checkmark" hidden></i></span><span class="label">Tomatoes</span></div>
    <div class="swipe-row"><div class="ios-row" style="transform:translateX(-74px)"><span class="ios-check"><i class="sym" data-s="checkmark" hidden></i></span><span class="label">Coffee beans</span></div><div class="swipe-actions"><span class="bg-red">Delete</span></div></div>
  </div>
</div>`,
      caption: "Tap a row to tick it. The last row shows the **Delete** button that `.onDelete` adds when the user swipes left."
    },
    { t: "rn", title: "@Query is a live query", text: "In the SQLite version you call `load()` after every write. With SwiftData you never reload. `@Query` watches the database, so `insert`, `delete`, and even `item.isDone.toggle()` update the list at once. If you used WatermelonDB's `observe()`, this is the same idea, built in.\n\n`@Model` only works on a class. A class is a reference type, so `item` in the row *is* the stored record. Changing `item.isDone` changes the database. There is no `UPDATE` and no setter to call.\n\nYou also do not call `save()` here. The model context saves changes for you automatically. Call `try modelContext.save()` only when the data must be on disk right now." },

    { t: "h3", text: "Sorting and filtering with #Predicate" },
    { t: "p", text: "`@Query` takes a `sort` and a `filter`. The filter is a `#Predicate`. This is a macro that turns a Swift closure into a database query, like the `WHERE` part of SQL. The difference is that the compiler checks it, so a typo in a property name is a build error, not a runtime error.\n\nWhen the filter depends on a value, such as search text, build the query in the view's `init`. The underscore in `_results` gives you the `Query` itself instead of the array." },
    {
      t: "code",
      file: "FilteredLists.swift",
      check: "ios",
      ctx: `import SwiftUI
import SwiftData

@Model
final class ShoppingItem {
    var name: String
    var isDone: Bool
    var createdAt: Date
    init(name: String) {
        self.name = name
        self.isDone = false
        self.createdAt = .now
    }
}`,
      code: `import SwiftUI
import SwiftData

struct ToBuyView: View {
    // Only the items that are not done, from A to Z
    @Query(filter: #Predicate<ShoppingItem> { !$0.isDone }, sort: \\ShoppingItem.name)
    private var toBuy: [ShoppingItem]

    var body: some View {
        List(toBuy) { item in
            Text(item.name)
        }
    }
}

struct SearchResults: View {
    @Query private var results: [ShoppingItem]

    init(search: String) {
        if search.isEmpty {
            _results = Query(sort: \\ShoppingItem.name)
        } else {
            _results = Query(
                filter: #Predicate<ShoppingItem> { item in
                    item.name.localizedStandardContains(search)
                },
                sort: \\ShoppingItem.name
            )
        }
    }

    var body: some View {
        List(results) { item in
            Text(item.name)
        }
    }
}`,
      note: "`localizedStandardContains` ignores upper and lower case and accents, so *tomato* finds *Tomatoes*. These views use the `ShoppingItem` model from the block above."
    },
    { t: "p", text: "`@Query` only works inside a view. In other code, for example a function that counts the items for a badge, build a `FetchDescriptor` and pass it to the model context." },
    {
      t: "code",
      file: "ShoppingQueries.swift",
      check: "ios",
      ctx: `import SwiftData
import Foundation

@Model
final class ShoppingItem {
    var name: String
    var isDone: Bool
    var createdAt: Date
    init(name: String) {
        self.name = name
        self.isDone = false
        self.createdAt = .now
    }
}`,
      code: `import SwiftData

func doneItems(in context: ModelContext) throws -> [ShoppingItem] {
    let descriptor = FetchDescriptor<ShoppingItem>(
        predicate: #Predicate { $0.isDone },
        sortBy: [SortDescriptor(\\.createdAt, order: .reverse)]
    )
    return try context.fetch(descriptor)
}

func itemsLeft(in context: ModelContext) throws -> Int {
    try context.fetchCount(FetchDescriptor<ShoppingItem>(predicate: #Predicate { !$0.isDone }))
}

func clearDone(in context: ModelContext) throws {
    try context.delete(model: ShoppingItem.self, where: #Predicate { $0.isDone })
}`
    },
    { t: "warn", title: "Changing a model after release", text: "SwiftData builds its tables from your `@Model` classes. Simple changes, like adding a new optional property, are migrated automatically. To rename a property and keep its data, mark it with `@Attribute(originalName: \"oldName\")`. Bigger changes need a migration plan (`VersionedSchema` and `SchemaMigrationPlan`).\n\nDuring development, if the app crashes at launch after you changed a model, delete the app from the Simulator and run it again." },

    { t: "h", text: "JSON files: expo-file-system → FileManager" },
    { t: "p", text: "Sometimes a database is too much. For one document, like the last API response or a draft, a JSON file is enough. In Swift, a type that is `Codable` can be turned into JSON and back with `JSONEncoder` and `JSONDecoder`. `Data` is a buffer of bytes, and it can write itself to a file." },
    {
      t: "compare",
      title: "Save and load a list of orders",
      rnFile: "orders-file.ts",
      swiftFile: "OrderStore.swift",
      rnLang: "ts",
      rn: `import { File, Paths } from "expo-file-system";

type Order = { id: string; item: string; total: number };

const file = new File(Paths.document, "orders.json");

export function saveOrders(orders: Order[]) {
  if (!file.exists) file.create();
  file.write(JSON.stringify(orders));
}

export async function loadOrders(): Promise<Order[]> {
  if (!file.exists) return [];
  return JSON.parse(await file.text());
}`,
      swift: `import Foundation

struct Order: Codable, Identifiable {
    var id: String
    var item: String
    var total: Double
}

enum OrderStore {
    static let fileURL = URL.documentsDirectory.appending(path: "orders.json")

    static func save(_ orders: [Order]) throws {
        let data = try JSONEncoder().encode(orders)
        try data.write(to: fileURL, options: .atomic)
    }

    static func load() throws -> [Order] {
        guard FileManager.default.fileExists(atPath: fileURL.path()) else {
            return []
        }
        let data = try Data(contentsOf: fileURL)
        return try JSONDecoder().decode([Order].self, from: data)
    }
}`,
      check: "ios",
      note: "`.atomic` writes to a temporary file first and then swaps it in, so a crash never leaves half a file. `JSON.parse` trusts the file, but `JSONDecoder` checks every field and throws if the JSON does not match `Order`. See [fetch → URLSession](#networking) for more about `Codable`."
    },
    { t: "p", text: "Pick the folder by what the file is:" },
    {
      t: "list",
      items: [
        "`URL.documentsDirectory` is for the user's data. It is included in backups. It is the same folder as `Paths.document`.",
        "`URL.cachesDirectory` is for data you can download again. It is not backed up, and iOS can delete it when the phone is low on space. It is the same folder as `Paths.cache`.",
        "`URL.temporaryDirectory` is for short-lived files. Delete them when you are done."
      ]
    },
    { t: "tip", title: "File or database?", text: "A JSON file is fine when you always read and write the whole thing. If you change one record at a time, or you need to search and sort, use SwiftData. Rewriting a large file for every small change gets slow." },

    { t: "h", text: "What to use when" },
    {
      t: "table",
      head: ["You want to save", "In Expo", "In SwiftUI", "Why"],
      rows: [
        ["A setting or a flag (theme, units, has seen the welcome screen)", "AsyncStorage, MMKV", "`@AppStorage`, `UserDefaults`", "Small and synchronous. Ready before the first frame."],
        ["A token, a password, a secret key", "expo-secure-store", "The Keychain (`KeychainStore`)", "Encrypted by the system."],
        ["Many records that you add, edit, sort and search", "expo-sqlite, WatermelonDB", "SwiftData (`@Model`, `@Query`)", "Live queries, no SQL, saves for you."],
        ["One JSON document, like a cached API response", "expo-file-system", "`Codable` + `Data.write(to:)`", "One read and one write. Simple."],
        ["Downloaded images and other files", "expo-file-system", "Files in `URL.cachesDirectory`", "You can download them again, so iOS may clear them."]
      ]
    },

    { t: "h", text: "API by API" },
    {
      t: "map",
      rows: [
        ["`AsyncStorage.getItem` + `setItem` in a screen", "`@AppStorage(\"key\") var x = default`", "One property reads and writes. No `await`, no loading state."],
        ["`AsyncStorage.getItem` in a helper", "`UserDefaults.standard.string(forKey:)`", "Also `bool`, `integer`, `double` and `data(forKey:)`."],
        ["`AsyncStorage.setItem`", "`UserDefaults.standard.set(value, forKey:)`", "Saves the real type, not a string."],
        ["`AsyncStorage.removeItem`", "`UserDefaults.standard.removeObject(forKey:)`", "An `@AppStorage` property goes back to its default."],
        ["`JSON.stringify` before saving", "the value itself", "`Bool`, `Int`, `Double`, `String`, `URL`, `Data`, `Date`, or a `String`/`Int` enum."],
        ["`SecureStore.setItemAsync`", "`SecItemAdd`", "Delete the old item first, or use `SecItemUpdate`."],
        ["`SecureStore.getItemAsync`", "`SecItemCopyMatching`", "`errSecItemNotFound` means nothing is saved, like `null`."],
        ["`SecureStore.deleteItemAsync`", "`SecItemDelete`", "Treat `errSecItemNotFound` as success."],
        ["`keychainAccessible: SecureStore.WHEN_UNLOCKED`", "`kSecAttrAccessibleWhenUnlocked`", "Use `kSecAttrAccessibleAfterFirstUnlock` if code in the background must read the item."],
        ["`CREATE TABLE`", "`@Model final class`", "Properties become columns."],
        ["`SQLiteProvider` / `openDatabaseAsync`", "`.modelContainer(for:)`", "Set it once on the `WindowGroup` for the whole app."],
        ["`SELECT ... WHERE ... ORDER BY`", "`@Query(filter: #Predicate { }, sort:)`", "Live: the view updates by itself."],
        ["`INSERT` / `DELETE`", "`modelContext.insert(_:)` / `modelContext.delete(_:)`", "To update, change a property of the object."],
        ["a query in a helper file", "`FetchDescriptor` + `context.fetch(_:)`", "Also `fetchCount(_:)` and `delete(model:where:)`."],
        ["`new File(Paths.document, name)`", "`URL.documentsDirectory.appending(path:)`", "`Paths.cache` is `URL.cachesDirectory`."],
        ["`file.write(...)` / `await file.text()`", "`data.write(to:)` / `Data(contentsOf:)`", "With `JSONEncoder` and `JSONDecoder` for JSON."]
      ]
    },

    {
      t: "exercise",
      title: "Show the welcome screen once",
      prompt: "Make a `RootView`. The first time the app opens, it shows the text **Welcome!** and a **Get Started** button. After the user taps the button, it shows the text **Home**, and it keeps showing **Home** every time the app opens again.",
      hint: "Use `@AppStorage(\"hasSeenWelcome\") private var hasSeenWelcome = false` and an `if` in `body`.",
      solution: `struct RootView: View {
    @AppStorage("hasSeenWelcome") private var hasSeenWelcome = false

    var body: some View {
        if hasSeenWelcome {
            Text("Home")
        } else {
            VStack(spacing: 20) {
                Text("Welcome!")
                    .font(.largeTitle.bold())
                Button("Get Started") {
                    hasSeenWelcome = true
                }
                .buttonStyle(.borderedProminent)
            }
        }
    }
}

#Preview {
    RootView()
}`,
      check: "ios",
      explain: "Because `@AppStorage` saves the value, the welcome screen is shown only once. To see it again in the Simulator, delete the app and run it again."
    },
    {
      t: "exercise",
      title: "A notes list with SwiftData",
      prompt: "Make a `Note` model with `text` and `createdAt`. Make a `NotesView` that lists the notes with the newest first. Add a **New Note** toolbar button that inserts a note with the text *New note*, and let the user swipe a row to delete it. Add a `#Preview` that uses an in-memory container.",
      hint: "You need `@Model`, `@Environment(\\.modelContext)`, `@Query(sort: \\Note.createdAt, order: .reverse)`, `.onDelete` and `.modelContainer(for: Note.self, inMemory: true)`.",
      solution: `import SwiftUI
import SwiftData

@Model
final class Note {
    var text: String
    var createdAt: Date

    init(text: String) {
        self.text = text
        self.createdAt = .now
    }
}

struct NotesView: View {
    @Environment(\\.modelContext) private var modelContext
    @Query(sort: \\Note.createdAt, order: .reverse) private var notes: [Note]

    var body: some View {
        NavigationStack {
            List {
                ForEach(notes) { note in
                    VStack(alignment: .leading) {
                        Text(note.text)
                        Text(note.createdAt, style: .time)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
                .onDelete { offsets in
                    for index in offsets {
                        modelContext.delete(notes[index])
                    }
                }
            }
            .navigationTitle("Notes")
            .toolbar {
                Button("New Note", systemImage: "plus") {
                    modelContext.insert(Note(text: "New note"))
                }
            }
        }
    }
}

#Preview {
    NotesView()
        .modelContainer(for: Note.self, inMemory: true)
}`,
      check: "ios",
      explain: "You never reload the list. `insert` and `delete` change the database, and `@Query` redraws the view."
    },
    {
      t: "quiz",
      q: "Where should you save the user's login token?",
      options: ["`@AppStorage(\"token\")`", "The Keychain", "A SwiftData model", "A JSON file in `URL.documentsDirectory`"],
      answer: 1,
      why: "The Keychain is the encrypted store for secrets. It is what expo-secure-store used for you. `UserDefaults`, SwiftData and files have no extra encryption."
    },
    {
      t: "quiz",
      q: "You call `modelContext.insert(item)`. What must you do so that a list using `@Query` shows the new item?",
      options: ["Nothing. `@Query` updates the view by itself.", "Call a `load()` function again.", "Call `modelContext.save()` and then reload the view.", "Change a `@State` value to force a redraw."],
      answer: 0,
      why: "`@Query` is a live query. It watches the database and redraws the view when the data changes, so there is no manual reload."
    }
  ]
});

GUIDE.add({
  id: "notifications",
  section: "device",
  order: 3,
  title: "Notifications",
  navTitle: "Notifications",
  rn: ["expo-notifications", "requestPermissionsAsync", "scheduleNotificationAsync", "setNotificationHandler", "addNotificationResponseReceivedListener", "getExpoPushTokenAsync"],
  swift: ["UserNotifications", "UNUserNotificationCenter", "UNMutableNotificationContent", "UNCalendarNotificationTrigger", "UNUserNotificationCenterDelegate", "@UIApplicationDelegateAdaptor", "APNs"],
  summary: "expo-notifications is a wrapper around Apple's UserNotifications framework. Here you use that framework directly: ask for permission, schedule local reminders, show banners while the app is open, open the right screen on a tap, and receive push notifications from APNs.",
  minutes: 30,
  blocks: [
    { t: "h", text: "From expo-notifications to UserNotifications" },
    { t: "p", text: "On iOS, expo-notifications calls Apple's **UserNotifications** framework for you. In Swift you use that framework directly. Almost every call goes through one object: `UNUserNotificationCenter.current()`, the notification center of your app.\n\nThere are two kinds of notifications:" },
    {
      t: "list",
      items: [
        "**Local notifications** are scheduled by the app, on the phone. A daily reminder is a local notification. No server is involved.",
        "**Push notifications** (also called remote notifications) are sent by your server through **APNs**, the Apple Push Notification service."
      ]
    },
    { t: "rn", title: "No Expo push service in the middle", text: "With Expo you usually get an `ExponentPushToken[...]` and send messages to Expo's push service, which forwards them to Apple. In a native app there is no middle step. You get the raw APNs device token, and your server sends to APNs itself, or through a push provider that you choose." },

    { t: "h", text: "Asking for permission" },
    { t: "p", text: "An app must ask before it shows notifications. iOS shows the system alert only once. If the user taps **Don't Allow**, the next request returns `false` without showing anything. From then on, only the user can change it, in the Settings app.\n\n`requestAuthorization(options:)` is `async` and returns `true` when the user allows notifications. The options say what you want to use: `.alert` (banners and the Lock Screen), `.sound`, and `.badge` (the red number on the app icon)." },
    {
      t: "compare",
      title: "Ask, then check the status",
      rnFile: "ReminderSettings.tsx",
      swiftFile: "ReminderSettings.swift",
      rn: `import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { Button, Linking, Text, View } from "react-native";

export default function ReminderSettings() {
  const [status, setStatus] = useState("undetermined");

  useEffect(() => {
    Notifications.getPermissionsAsync().then((p) => setStatus(p.status));
  }, []);

  async function enable() {
    const result = await Notifications.requestPermissionsAsync();
    setStatus(result.status);
  }

  return (
    <View style={styles.screen}>
      {status === "denied" ? (
        <Button title="Open Settings" onPress={() => Linking.openSettings()} />
      ) : (
        <Button title="Turn On Reminders" onPress={enable} disabled={status === "granted"} />
      )}
      <Text style={styles.footer}>We send one reminder a day.</Text>
    </View>
  );
}
// ...styles`,
      swift: `import SwiftUI
import UserNotifications

struct ReminderSettings: View {
    @State private var status: UNAuthorizationStatus = .notDetermined
    @Environment(\\.openURL) private var openURL

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    if status == .denied {
                        Button("Open Settings") {
                            if let url = URL(string: UIApplication.openNotificationSettingsURLString) {
                                openURL(url)
                            }
                        }
                    } else {
                        Button("Turn On Reminders") {
                            Task { await enable() }
                        }
                        .disabled(status == .authorized)
                    }
                } footer: {
                    Text("We send one reminder a day.")
                }
            }
            .navigationTitle("Reminders")
            .task {
                status = await UNUserNotificationCenter.current().notificationSettings().authorizationStatus
            }
        }
    }

    private func enable() async {
        let center = UNUserNotificationCenter.current()
        _ = try? await center.requestAuthorization(options: [.alert, .sound, .badge])
        status = await center.notificationSettings().authorizationStatus
    }
}

#Preview {
    ReminderSettings()
}`,
      check: "ios",
      note: "`UNAuthorizationStatus` has five cases: `.notDetermined` (not asked yet), `.denied`, `.authorized`, `.provisional` and `.ephemeral`. `openNotificationSettingsURLString` opens the notification settings of your app, inside the Settings app."
    },
    {
      t: "preview",
      height: 560,
      html: `<div class="ios-nav"><div class="large">Reminders</div></div>
<div class="ios-list">
  <div class="ios-group" style="margin-top:8px"><button class="ios-row action" data-open="perm">Turn On Reminders</button></div>
  <div class="ios-footer">We send one reminder a day.</div>
</div>
<div class="ios-layer alert" data-layer="perm">
  <div class="ios-alert ios-permission">
    <div class="a-title">“Plants” Would Like to Send You Notifications</div>
    <div class="a-msg">Notifications may include alerts, sounds, and icon badges. These can be configured in Settings.</div>
    <div class="a-actions"><button data-close>Don’t Allow</button><button class="primary" data-close>Allow</button></div>
  </div>
</div>`,
      caption: "Tap **Turn On Reminders**. iOS draws this alert, not your app, so you cannot change its text or its buttons."
    },
    { t: "tip", title: "Ask at the right moment", text: "Notifications need no usage text in `Info.plist`, unlike the camera or location. But you still get only one chance. Ask when the user turns on a feature that needs notifications, like the button above, not at the first launch. People say yes more often when they can see why you ask." },

    { t: "h", text: "Scheduling a local notification" },
    { t: "p", text: "A notification request has three parts: the **content** (title, body, sound and your own data), the **trigger** (when to show it) and an **identifier** (a string you choose, so you can replace or cancel it later). In Expo all three go in one object. In Swift you build the content and the trigger as two objects, then put them together with the identifier in a `UNNotificationRequest`." },
    {
      t: "compare",
      title: "Remind me in one minute",
      rnFile: "remind.ts",
      swiftFile: "Remind.swift",
      rnLang: "ts",
      rn: `import * as Notifications from "expo-notifications";

export async function remindLater() {
  await Notifications.scheduleNotificationAsync({
    identifier: "order-ready",
    content: {
      title: "Your order is ready",
      body: "Pick it up at the counter.",
      sound: true,
      data: { orderID: "A-1042" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 60,
    },
  });
}`,
      swift: `import UserNotifications

func remindLater() async throws {
    let content = UNMutableNotificationContent()
    content.title = "Your order is ready"
    content.body = "Pick it up at the counter."
    content.sound = .default
    content.userInfo = ["orderID": "A-1042"]

    let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 60, repeats: false)
    let request = UNNotificationRequest(
        identifier: "order-ready",
        content: content,
        trigger: trigger
    )

    try await UNUserNotificationCenter.current().add(request)
}`,
      check: "ios",
      note: "`userInfo` is Expo's `data`. If you add a request with an identifier that is already scheduled, the new request replaces the old one. A `nil` trigger shows the notification right away."
    },
    { t: "warn", title: "Repeating needs at least 60 seconds", text: "`UNTimeIntervalNotificationTrigger(timeInterval: 10, repeats: true)` crashes the app. A repeating time interval must be 60 seconds or more. For \"every day at 8:30\", use a calendar trigger instead." },

    { t: "h3", text: "A daily reminder" },
    { t: "p", text: "`UNCalendarNotificationTrigger` fires when the phone's clock matches the date parts that you set. `DateComponents` holds those parts: year, month, day, hour, minute, weekday and more. Set only the ones that must match." },
    {
      t: "compare",
      rnFile: "daily.ts",
      swiftFile: "DailyReminder.swift",
      rnLang: "ts",
      rn: `import * as Notifications from "expo-notifications";

export async function scheduleDailyReminder() {
  await Notifications.scheduleNotificationAsync({
    identifier: "daily-plants",
    content: {
      title: "Water the plants",
      body: "Your plants are thirsty.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 8,
      minute: 30,
    },
  });
}`,
      swift: `import UserNotifications

func scheduleDailyReminder() async throws {
    let content = UNMutableNotificationContent()
    content.title = "Water the plants"
    content.body = "Your plants are thirsty."
    content.sound = .default

    var time = DateComponents()
    time.hour = 8
    time.minute = 30
    let trigger = UNCalendarNotificationTrigger(dateMatching: time, repeats: true)

    let request = UNNotificationRequest(identifier: "daily-plants", content: content, trigger: trigger)
    try await UNUserNotificationCenter.current().add(request)
}`,
      check: "ios",
      note: "Only `hour` and `minute` are set, so it fires every day at 8:30. Add `time.weekday = 2` and it fires every Monday at 8:30 instead (1 is Sunday)."
    },
    {
      t: "preview",
      screen: "lock",
      height: 700,
      html: `<div class="lock-clock"><div class="date">Tuesday 9 June</div><div class="time">9:41</div></div>
<div class="lock-stack">
  <div class="ios-notif"><div class="ios-appicon sm bg-orange"><i class="sym" data-s="cup"></i></div><div><div class="n-title">Your order is ready</div><div class="n-body">Pick it up at the counter.</div></div><span class="n-time">now</span></div>
  <div class="ios-notif"><div class="ios-appicon sm bg-indigo"><i class="sym" data-s="shippingbox"></i></div><div><div class="n-title">Your parcel is on the way</div><div class="n-body">Order A-1042 will arrive today.</div></div><span class="n-time">20m ago</span></div>
  <div class="ios-notif"><div class="ios-appicon sm bg-green"><i class="sym" data-s="leaf.fill"></i></div><div><div class="n-title">Water the plants</div><div class="n-body">Your plants are thirsty.</div></div><span class="n-time">1h ago</span></div>
</div>`,
      caption: "Delivered notifications wait on the Lock Screen, newest first. Your code is the same whether the phone is locked or not."
    },

    { t: "h3", text: "Cancelling, listing and the badge" },
    {
      t: "compare",
      rnFile: "cleanup.ts",
      swiftFile: "CleanUp.swift",
      rnLang: "ts",
      rn: `import * as Notifications from "expo-notifications";

export async function cleanUp() {
  // Cancel one, or all
  await Notifications.cancelScheduledNotificationAsync("daily-plants");
  await Notifications.cancelAllScheduledNotificationsAsync();

  // What is still scheduled?
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  console.log(pending.map((n) => n.identifier));

  // Remove the ones already in Notification Center
  await Notifications.dismissAllNotificationsAsync();

  // The red number on the app icon
  await Notifications.setBadgeCountAsync(0);
}`,
      swift: `import UserNotifications

func cleanUp() async throws {
    let center = UNUserNotificationCenter.current()

    // Cancel one, or all
    center.removePendingNotificationRequests(withIdentifiers: ["daily-plants"])
    center.removeAllPendingNotificationRequests()

    // What is still scheduled?
    let pending = await center.pendingNotificationRequests()
    print(pending.map(\\.identifier))

    // Remove the ones already in Notification Center
    center.removeAllDeliveredNotifications()

    // The red number on the app icon
    try await center.setBadgeCount(0)
}`,
      check: "ios",
      note: "*Pending* means scheduled but not shown yet. *Delivered* means already shown and still in Notification Center. iOS keeps only the 64 pending local notifications that fire soonest, so do not schedule one request for every day of the year. Use one repeating trigger."
    },

    { t: "h", text: "Showing banners while the app is open" },
    { t: "p", text: "By default, iOS does **not** show a banner when a notification arrives while your app is on screen. It expects your app to show the news itself. To show the banner anyway, you need a **delegate**. A delegate is an object that the system calls when something happens, like an event listener. For notifications, it is a class that adopts the `UNUserNotificationCenterDelegate` protocol.\n\nA SwiftUI app has no app delegate by default. You add one with `@UIApplicationDelegateAdaptor`. Then you set the notification delegate when the app finishes launching." },
    {
      t: "compare",
      title: "Show banners in the foreground",
      rnFile: "app/_layout.tsx",
      swiftFile: "PlantsApp.swift",
      rn: `import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";

// Runs once, when this file loads
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function RootLayout() {
  return <Stack />;
}

// app/index.tsx
import { Button } from "react-native";

export function Home() {
  async function sendTest() {
    await Notifications.scheduleNotificationAsync({
      content: { title: "Water the plants", body: "Your plants are thirsty." },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3 },
    });
  }
  return <Button title="Send a Test Notification" onPress={sendTest} />;
}`,
      swift: `import SwiftUI
import UserNotifications

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    // Called when a notification arrives while the app is open
    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification
    ) async -> UNNotificationPresentationOptions {
        [.banner, .list, .sound]
    }
}

@main
struct PlantsApp: App {
    @UIApplicationDelegateAdaptor private var appDelegate: AppDelegate

    var body: some Scene {
        WindowGroup {
            HomeView()
        }
    }
}

struct HomeView: View {
    var body: some View {
        Button("Send a Test Notification") {
            Task {
                let content = UNMutableNotificationContent()
                content.title = "Water the plants"
                content.body = "Your plants are thirsty."
                let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 3, repeats: false)
                let request = UNNotificationRequest(identifier: "test", content: content, trigger: trigger)
                try? await UNUserNotificationCenter.current().add(request)
            }
        }
        .buttonStyle(.borderedProminent)
    }
}`,
      check: "ios",
      note: "Return `[]` to hide the banner, for example when the user is already looking at the chat that a message belongs to. `.list` also keeps the notification in Notification Center."
    },
    {
      t: "preview",
      height: 520,
      plain: true,
      html: `<div class="vstack" style="height:100%;justify-content:center">
  <button class="ios-btn prominent" data-open="banner">Send a Test Notification</button>
</div>
<div class="ios-layer notif" data-layer="banner" data-autoclose="4000">
  <div class="ios-notif" style="top:56px" data-close><div class="ios-appicon sm bg-green"><i class="sym" data-s="leaf.fill"></i></div><div><div class="n-title">Water the plants</div><div class="n-body">Your plants are thirsty.</div></div><span class="n-time">now</span></div>
</div>`,
      caption: "Tap the button. In the real app the banner comes 3 seconds later. Without `willPresent`, iOS would show nothing while the app is open."
    },
    { t: "rn", title: "Why a class, and why NSObject?", text: "UIKit, Apple's older UI framework, talks to delegates through Objective-C. So the delegate must be a class that inherits from `NSObject`. You write it once and forget it. `@UIApplicationDelegateAdaptor` tells SwiftUI to create this class at launch and keep it alive for the whole run of the app, a bit like a module-level object in JavaScript." },
    { t: "warn", title: "Set the delegate before launch finishes", text: "Set `UNUserNotificationCenter.current().delegate` in `didFinishLaunchingWithOptions`, not in a view's `.task`. When a tap on a notification launches your app, iOS delivers that tap very early. If the delegate is not set yet, the tap can be lost, and the app opens on its first screen." },

    { t: "h", text: "Handling a tap and opening a screen" },
    { t: "p", text: "When the user taps a notification, iOS opens your app and calls `userNotificationCenter(_:didReceive:)` on the delegate. The response holds the notification, so you can read the `userInfo` that you set when you scheduled it, and then navigate.\n\nThe delegate is not a view, so it cannot change a `NavigationStack` directly. Give it a small `@Observable` router. The app passes the same router to the views with `.environment`, so a change made by the delegate moves the stack. See [Stack navigation](#stack) and [Deep links](#deep-links) for navigation paths." },
    {
      t: "compare",
      title: "Open the order that the notification is about",
      rnFile: "app/_layout.tsx",
      swiftFile: "ShopApp.swift",
      rn: `import * as Notifications from "expo-notifications";
import { router, Stack } from "expo-router";
import { useEffect } from "react";

export default function RootLayout() {
  useEffect(() => {
    // A tap that launched the app
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) openOrder(response);
    });

    // A tap while the app was running
    const sub = Notifications.addNotificationResponseReceivedListener(openOrder);
    return () => sub.remove();
  }, []);

  return <Stack />;
}

function openOrder(response: Notifications.NotificationResponse) {
  const orderID = response.notification.request.content.data?.orderID;
  if (typeof orderID === "string") router.push(\`/orders/\${orderID}\`);
}`,
      swift: `import SwiftUI
import UserNotifications

@Observable
final class Router {
    var path: [String] = []
}

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    let router = Router()

    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    // Called when the user taps a notification
    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse
    ) async {
        let info = response.notification.request.content.userInfo
        if let orderID = info["orderID"] as? String {
            router.path = [orderID]
        }
    }
}

@main
struct ShopApp: App {
    @UIApplicationDelegateAdaptor private var appDelegate: AppDelegate

    var body: some Scene {
        WindowGroup {
            OrdersView()
                .environment(appDelegate.router)
        }
    }
}

struct OrdersView: View {
    @Environment(Router.self) private var router

    var body: some View {
        @Bindable var router = router
        NavigationStack(path: $router.path) {
            List {
                NavigationLink("Order A-1042", value: "A-1042")
            }
            .navigationTitle("Orders")
            .navigationDestination(for: String.self) { orderID in
                Text("Order \\(orderID)")
            }
        }
    }
}`,
      check: "ios",
      note: "One method handles both cases from the Expo code: a tap while the app runs, and a tap that launches the app. `userInfo` is a dictionary of `Any` values, so `as? String` checks the type. `@Bindable` lets you make a `$` binding to an object that came from the environment. In a real app, put `willPresent` from the previous section in the same class."
    },
    {
      t: "preview",
      height: 560,
      html: `<div class="ios-screen" data-screen="orders">
  <div class="ios-nav"><div class="large">Orders</div></div>
  <div class="ios-list">
    <div class="ios-group" style="margin-top:8px"><button class="ios-row" data-go="order"><span class="label">Order A-1042</span><i class="sym chev" data-s="chevron.right"></i></button></div>
    <div class="vstack" style="margin-top:48px"><button class="ios-btn bordered small" data-open="shipped">Show the notification</button></div>
  </div>
</div>
<div class="ios-screen" data-screen="order">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="navbtn" data-go="back"><i class="sym" data-s="chevron.left"></i>Orders</button></div><div class="title"></div><div class="trail"></div></div></div>
  <div class="vstack" style="padding-top:160px"><span class="t-body">Order A-1042</span></div>
</div>
<div class="ios-layer notif" data-layer="shipped">
  <div class="ios-notif" style="top:56px" data-go="order" data-close><div class="ios-appicon sm bg-indigo"><i class="sym" data-s="shippingbox"></i></div><div><div class="n-title">Your parcel is on the way</div><div class="n-body">Order A-1042 will arrive today.</div></div><span class="n-time">now</span></div>
</div>`,
      caption: "Tap **Show the notification** (a stand-in for a real delivery), then tap the banner. `didReceive` sets `router.path`, and the stack opens the order."
    },
    { t: "rn", title: "One delegate instead of listeners", text: "In Expo you add a listener and remove it in the cleanup function. A delegate is set once and lives as long as the app, so there is nothing to remove. There is also no twin of `getLastNotificationResponseAsync`: when a tap launches the app, iOS calls `didReceive` too." },

    { t: "h", text: "Action buttons" },
    { t: "p", text: "When the user long-presses a notification, iOS can show buttons under it, like **Mark as Done** or **Snooze 1 Hour**. You register the buttons once, in a **category**. Each notification then names the category it uses. When the user taps a button, `didReceive` runs and `response.actionIdentifier` tells you which button it was." },
    {
      t: "compare",
      title: "Mark as Done and Snooze",
      rnFile: "categories.ts",
      swiftFile: "Categories.swift",
      rnLang: "ts",
      rn: `import * as Notifications from "expo-notifications";

// Once, at startup
export async function registerCategories() {
  await Notifications.setNotificationCategoryAsync("reminder", [
    { identifier: "done", buttonTitle: "Mark as Done", options: { opensAppToForeground: false } },
    { identifier: "snooze", buttonTitle: "Snooze 1 Hour", options: { opensAppToForeground: false } },
  ]);
}

// When you schedule:
// content: { title: "Water the plants", categoryIdentifier: "reminder" }

// When the user taps
export function handle(response: Notifications.NotificationResponse) {
  switch (response.actionIdentifier) {
    case "done": console.log("Mark as done"); break;
    case "snooze": console.log("Snooze"); break;
    case Notifications.DEFAULT_ACTION_IDENTIFIER: console.log("Tapped the notification"); break;
  }
}`,
      swift: `import UserNotifications

// Once, in didFinishLaunchingWithOptions
func registerCategories() {
    let done = UNNotificationAction(identifier: "done", title: "Mark as Done")
    let snooze = UNNotificationAction(identifier: "snooze", title: "Snooze 1 Hour")
    let reminder = UNNotificationCategory(
        identifier: "reminder",
        actions: [done, snooze],
        intentIdentifiers: []
    )
    UNUserNotificationCenter.current().setNotificationCategories([reminder])
}

// When you schedule:
// content.categoryIdentifier = "reminder"

// Call this from didReceive in your delegate
func handle(_ response: UNNotificationResponse) {
    switch response.actionIdentifier {
    case "done":
        print("Mark as done")
    case "snooze":
        print("Snooze")
    case UNNotificationDefaultActionIdentifier:
        print("Tapped the notification")
    default:
        break
    }
}`,
      check: "ios",
      note: "By default a button runs your code in the background without opening the app. Add `options: [.foreground]` to open the app, or `options: [.destructive]` to show the button in red. `UNTextInputNotificationAction` adds a text field for a quick reply."
    },

    { t: "h", text: "Push notifications" },
    { t: "p", text: "A push notification comes from your server. It travels like this:" },
    {
      t: "steps",
      items: [
        "Your app registers with APNs and gets a **device token**. The token is a unique address for this app on this phone.",
        "Your app sends the token to your server.",
        "Later, your server sends a message for that token to APNs.",
        "APNs delivers the message to the phone, and iOS shows it."
      ]
    },
    { t: "p", text: "The same delegate methods run for a push as for a local notification: `willPresent` while the app is open, and `didReceive` on a tap. So the code from the sections above works for pushes too." },
    { t: "h3", text: "Setting up push in your app" },
    {
      t: "steps",
      items: [
        "In Xcode, select your app target, open **Signing & Capabilities**, click **+ Capability** and add **Push Notifications**. This needs a paid Apple Developer account. In an Expo project, the expo-notifications config plugin and EAS did this for you.",
        "Ask for permission when it makes sense, as shown above.",
        "Call `registerForRemoteNotifications()` at every launch. Apple asks for this because the token can change. Registering does not show any alert.",
        "Receive the token in `application(_:didRegisterForRemoteNotificationsWithDeviceToken:)`, and send it to your server."
      ]
    },
    {
      t: "compare",
      title: "Get the token and send it to your server",
      rnFile: "push.ts",
      swiftFile: "AppDelegate.swift",
      rnLang: "ts",
      rn: `import Constants from "expo-constants";
import * as Notifications from "expo-notifications";

export async function registerForPush() {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== "granted") return;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
  // token looks like "ExponentPushToken[xxxxxxxx]"

  await fetch("https://api.example.com/push-tokens", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
}`,
      swift: `import UIKit

final class AppDelegate: NSObject, UIApplicationDelegate {
    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        application.registerForRemoteNotifications()
        return true
    }

    func application(
        _ application: UIApplication,
        didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data
    ) {
        // The token is raw bytes. Servers expect a hex string.
        let token = deviceToken.map { String(format: "%02x", $0) }.joined()
        Task { try? await sendToServer(token) }
    }

    func application(
        _ application: UIApplication,
        didFailToRegisterForRemoteNotificationsWithError error: any Error
    ) {
        print("Push registration failed:", error.localizedDescription)
    }

    private func sendToServer(_ token: String) async throws {
        var request = URLRequest(url: URL(string: "https://api.example.com/push-tokens")!)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONEncoder().encode(["token": token])
        _ = try await URLSession.shared.data(for: request)
    }
}`,
      check: "ios",
      note: "In Expo, `getDevicePushTokenAsync()` returns this same raw APNs token. `getExpoPushTokenAsync()` returns a token for Expo's push service, which works only if your server sends through Expo. If registration fails, check that the Push Notifications capability is added."
    },
    { t: "warn", title: "Development and production tokens", text: "A build that you run from Xcode talks to the **development** APNs server (`api.sandbox.push.apple.com`). TestFlight and App Store builds talk to the **production** server (`api.push.apple.com`). Your server must send to the server that matches the build. This mix-up is a very common reason for pushes that never arrive." },

    { t: "h3", text: "What your server sends" },
    { t: "p", text: "The message is JSON. Everything that iOS reads goes inside the `aps` key. Your own keys go next to `aps`, and you read them from `userInfo` in the delegate, like `data` in Expo. The whole payload can be at most 4 KB." },
    {
      t: "code",
      lang: "json",
      file: "payload.json",
      code: `{
  "aps": {
    "alert": {
      "title": "Your parcel is on the way",
      "body": "Order A-1042 will arrive today."
    },
    "sound": "default",
    "badge": 1,
    "category": "order",
    "thread-id": "orders"
  },
  "orderID": "A-1042"
}`,
      note: "`category` picks the action buttons, like `categoryIdentifier`. `thread-id` groups notifications together in Notification Center, like `threadIdentifier` on local content. `badge` sets the number on the app icon."
    },
    { t: "p", text: "Your server sends this JSON in an HTTPS request to APNs. You can write that code yourself, or use a push provider service that does it for you. The request has three parts:" },
    {
      t: "list",
      items: [
        "**URL**: `https://api.push.apple.com/3/device/` followed by the device token. Development builds use `api.sandbox.push.apple.com`.",
        "**Headers**: `authorization: bearer` followed by a JWT signed with an APNs key (a `.p8` file from your Apple Developer account), `apns-topic` set to your app's bundle ID, and `apns-push-type: alert`.",
        "**Body**: the JSON payload above."
      ]
    },

    { t: "h3", text: "Testing in the Simulator" },
    { t: "p", text: "You do not need a server to test how your app handles a push. Save a payload in a file with the `.apns` extension and add a `\"Simulator Target Bundle\"` key with your bundle ID. Then send it with `simctl`, or drag the file onto the Simulator window." },
    {
      t: "code",
      lang: "json",
      file: "order-shipped.apns",
      code: `{
  "Simulator Target Bundle": "com.example.shop",
  "aps": {
    "alert": {
      "title": "Your parcel is on the way",
      "body": "Order A-1042 will arrive today."
    },
    "sound": "default"
  },
  "orderID": "A-1042"
}`
    },
    {
      t: "code",
      lang: "bash",
      code: `# "booted" means the Simulator that is running now
xcrun simctl push booted order-shipped.apns

# Or give the bundle ID on the command line
xcrun simctl push booted com.example.shop order-shipped.apns`
    },
    { t: "tip", title: "Images and silent pushes", text: "To show an image in a push, or to change the text before iOS shows it, add a **Notification Service Extension** target and send `\"mutable-content\": 1` inside `aps`. To wake your app in the background without showing anything, send `\"content-available\": 1` and turn on the **Remote notifications** background mode in Signing & Capabilities." },

    { t: "h", text: "API by API" },
    {
      t: "map",
      rows: [
        ["`requestPermissionsAsync()`", "`center.requestAuthorization(options: [.alert, .sound, .badge])`", "Returns `true` or `false`. The system alert is shown only once."],
        ["`getPermissionsAsync()`", "`await center.notificationSettings().authorizationStatus`", "`.notDetermined`, `.denied`, `.authorized`, `.provisional` or `.ephemeral`."],
        ["`Linking.openSettings()`", "`openURL(URL(string: UIApplication.openNotificationSettingsURLString)!)`", "Opens your app's notification settings."],
        ["`scheduleNotificationAsync({ content, trigger })`", "`UNNotificationRequest` + `center.add(_:)`", "Content, trigger and identifier are three objects."],
        ["`content.data`", "`content.userInfo`", "Read it back with `response.notification.request.content.userInfo`."],
        ["`content.categoryIdentifier`", "`content.categoryIdentifier`", "Same name, same job."],
        ["`TIME_INTERVAL` trigger", "`UNTimeIntervalNotificationTrigger(timeInterval:repeats:)`", "At least 60 seconds if it repeats."],
        ["`DAILY` trigger with `hour` and `minute`", "`UNCalendarNotificationTrigger(dateMatching:repeats: true)`", "Set only the `DateComponents` that must match."],
        ["`trigger: null`", "`trigger: nil`", "Shows the notification right away."],
        ["`cancelScheduledNotificationAsync(id)`", "`removePendingNotificationRequests(withIdentifiers:)`", "`removeAllPendingNotificationRequests()` cancels everything."],
        ["`getAllScheduledNotificationsAsync()`", "`await center.pendingNotificationRequests()`", "iOS keeps at most 64."],
        ["`dismissAllNotificationsAsync()`", "`center.removeAllDeliveredNotifications()`", "Clears your notifications from Notification Center."],
        ["`setBadgeCountAsync(n)`", "`try await center.setBadgeCount(n)`", "Set it to `0` to remove the badge."],
        ["`setNotificationHandler`", "`willPresent` in `UNUserNotificationCenterDelegate`", "Return `[.banner, .list, .sound]`, or `[]` to show nothing."],
        ["`addNotificationResponseReceivedListener`", "`didReceive` in the delegate", "Also runs when the tap launches the app."],
        ["`setNotificationCategoryAsync`", "`UNNotificationCategory` + `setNotificationCategories(_:)`", "Register at launch."],
        ["`DEFAULT_ACTION_IDENTIFIER`", "`UNNotificationDefaultActionIdentifier`", "The user tapped the notification, not a button."],
        ["`getExpoPushTokenAsync()`", "`didRegisterForRemoteNotificationsWithDeviceToken`", "A raw APNs token. Convert the bytes to hex."],
        ["the Expo push service", "APNs, called by your server", "Directly, or through a push provider."]
      ]
    },

    {
      t: "exercise",
      title: "A daily reminder you can turn off",
      prompt: "Make a `DailyReminderToggle` view with a `Form` and one toggle, **Daily reminder**. Remember the toggle with `@AppStorage`. When the user turns it on, ask for permission and schedule a notification titled *Time to stretch* every day at 9:00, with the identifier `\"daily\"`. If permission is refused, switch the toggle back off. When the user turns it off, cancel the request.",
      hint: "Watch the toggle with `.onChange(of: isOn) { _, newValue in ... }` and start a `Task` inside it. Use `UNCalendarNotificationTrigger` with `hour = 9` and `minute = 0`, and `removePendingNotificationRequests(withIdentifiers: [\"daily\"])` to cancel.",
      solution: `import SwiftUI
import UserNotifications

struct DailyReminderToggle: View {
    @AppStorage("dailyReminder") private var isOn = false

    var body: some View {
        Form {
            Toggle("Daily reminder", isOn: $isOn)
        }
        .onChange(of: isOn) { _, newValue in
            Task {
                if newValue {
                    await scheduleReminder()
                } else {
                    UNUserNotificationCenter.current()
                        .removePendingNotificationRequests(withIdentifiers: ["daily"])
                }
            }
        }
    }

    private func scheduleReminder() async {
        let center = UNUserNotificationCenter.current()
        let allowed = (try? await center.requestAuthorization(options: [.alert, .sound])) ?? false
        guard allowed else {
            isOn = false
            return
        }

        let content = UNMutableNotificationContent()
        content.title = "Time to stretch"
        content.sound = .default

        var time = DateComponents()
        time.hour = 9
        time.minute = 0
        let trigger = UNCalendarNotificationTrigger(dateMatching: time, repeats: true)
        let request = UNNotificationRequest(identifier: "daily", content: content, trigger: trigger)
        try? await center.add(request)
    }
}

#Preview {
    DailyReminderToggle()
}`,
      check: "ios",
      explain: "`try?` turns an error into `nil`, and `?? false` turns `nil` into `false`. So a refused permission and an error both switch the toggle back off. Because the identifier is always `\"daily\"`, turning the toggle on twice replaces the request instead of adding a second one."
    },
    {
      t: "quiz",
      q: "Your app is open and a notification arrives, but nothing appears on screen. What is the most likely reason?",
      options: ["Your delegate has no `willPresent` method that returns options like `.banner`.", "The user denied permission.", "Local notifications do not work in the Simulator.", "You must call `registerForRemoteNotifications()` first."],
      answer: 0,
      why: "While your app is in the foreground, iOS shows nothing unless the delegate's `willPresent` says how to present it. This is what `setNotificationHandler` did in Expo."
    },
    {
      t: "quiz",
      q: "Where does a SwiftUI app get its APNs device token?",
      options: ["The return value of `requestAuthorization(options:)`", "`application(_:didRegisterForRemoteNotificationsWithDeviceToken:)` in the app delegate", "A `deviceToken` property on `UNUserNotificationCenter`", "The `Info.plist` file"],
      answer: 1,
      why: "After `registerForRemoteNotifications()`, iOS calls this app delegate method with the token as `Data`. You convert it to a hex string and send it to your server."
    }
  ]
});

GUIDE.add({
  id: "device-apis",
  section: "device",
  order: 4,
  title: "Camera, photos, location & haptics",
  navTitle: "Camera, location & more",
  rn: ["expo-image-picker", "expo-camera", "expo-location", "react-native-maps", "expo-haptics", "expo-clipboard", "Share"],
  swift: ["PhotosPicker", "UIImagePickerController", "UIViewControllerRepresentable", "CLLocationUpdate", "Map", "Marker", ".sensoryFeedback", "UIPasteboard", "ShareLink"],
  summary: "Each Expo device module wraps an Apple framework. Here you call those frameworks yourself: PhotosUI for the photo picker, UIKit or AVFoundation for the camera, Core Location, MapKit, `.sensoryFeedback` for haptics, the clipboard and the share sheet.",
  minutes: 28,
  blocks: [
    { t: "h", text: "Expo modules are Apple frameworks" },
    { t: "p", text: "Every package on this page is a thin layer over an Apple framework. expo-image-picker uses PhotosUI and UIKit, expo-location uses Core Location, react-native-maps uses MapKit on iOS by default, and expo-haptics uses UIKit's feedback generators.\n\nIn a SwiftUI app you import the framework and use it directly. Most of them now have a SwiftUI view or modifier, so the code is often shorter than the Expo version." },
    { t: "rn", title: "Permission texts move from app.json to Info.plist", text: "In Expo you write permission texts in `app.json`, in each module's config plugin. A native app puts the same texts in `Info.plist`. The table near the end of this page lists the keys. Read it before you test on a phone, because a missing camera or photo library key crashes the app." },

    { t: "h", text: "Picking a photo: expo-image-picker → PhotosPicker" },
    { t: "p", text: "`PhotosPicker` is a SwiftUI view from the PhotosUI framework. It draws a button. When the user taps it, the system photo picker opens. The picker runs outside your app, so it needs **no permission** and no `Info.plist` key. Your app only gets the photos that the user picks.\n\nThe selection is a `PhotosPickerItem`. It is a reference to the photo, not the image itself. You load the data with `loadTransferable(type:)`. It is `async`, because a big photo can take time to load, or even to download from iCloud." },
    {
      t: "compare",
      title: "A profile photo",
      rnFile: "ProfilePhoto.tsx",
      swiftFile: "ProfilePhotoView.swift",
      rn: `import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Button, View } from "react-native";

export default function ProfilePhoto() {
  const [uri, setUri] = useState<string | null>(null);

  async function pick() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });
    if (!result.canceled) setUri(result.assets[0].uri);
  }

  return (
    <View style={styles.container}>
      <Image
        source={uri ? { uri } : require("./placeholder.png")}
        style={styles.avatar}
      />
      <Button title="Choose Photo" onPress={pick} />
    </View>
  );
}
// ...styles: the avatar is 120 x 120 with borderRadius 60`,
      swift: `import SwiftUI
import PhotosUI

struct ProfilePhotoView: View {
    @State private var selection: PhotosPickerItem?
    @State private var photo: Image?

    var body: some View {
        VStack(spacing: 20) {
            Group {
                if let photo {
                    photo
                        .resizable()
                        .scaledToFill()
                } else {
                    Image(systemName: "person.crop.circle.fill")
                        .resizable()
                        .foregroundStyle(.gray)
                }
            }
            .frame(width: 120, height: 120)
            .clipShape(.circle)

            PhotosPicker(selection: $selection, matching: .images) {
                Label("Choose Photo", systemImage: "photo")
            }
            .buttonStyle(.bordered)
        }
        .task(id: selection) {
            guard let selection else { return }
            if let data = try? await selection.loadTransferable(type: Data.self),
               let uiImage = UIImage(data: data) {
                photo = Image(uiImage: uiImage)
            }
        }
    }
}

#Preview {
    ProfilePhotoView()
}`,
      check: "ios",
      note: "`.task(id: selection)` runs again each time `selection` changes, like `useEffect` with `[selection]` as its dependency array. See [useEffect → .task & .onChange](#effects). `UIImage` is the UIKit image type, and `Image(uiImage:)` turns it into a SwiftUI `Image`."
    },
    {
      t: "preview",
      height: 600,
      html: `<div class="vstack" style="--gap:20px;padding-top:150px">
  <div class="ios-avatar" style="width:120px;height:120px;font-size:30px;--img:linear-gradient(135deg,#C7C7CC,#AEAEB2)"><i class="sym xl" data-s="person.fill"></i></div>
  <button class="ios-btn bordered" data-open="picker"><i class="sym" data-s="photo"></i>Choose Photo</button>
</div>
<div class="ios-layer sheet" data-layer="picker">
  <div class="ios-sheet large">
    <div class="grabber"></div>
    <div class="ios-nav"><div class="bar"><div class="lead"><button class="navbtn" data-close>Cancel</button></div><div class="title">Photos</div><div class="trail"></div></div></div>
    <div class="ios-grid" style="--cols:3;--gap:2px">
      <div class="ios-img img-sky square r0 mountains" data-close></div>
      <div class="ios-img img-sunset square r0" data-close></div>
      <div class="ios-img img-forest square r0 mountains" data-close></div>
      <div class="ios-img img-ocean square r0" data-close></div>
      <div class="ios-img img-food square r0" data-close></div>
      <div class="ios-img img-dusk square r0 mountains" data-close></div>
      <div class="ios-img img-sand square r0" data-close></div>
      <div class="ios-img img-night square r0" data-close></div>
      <div class="ios-img img-sky square r0" data-close></div>
    </div>
  </div>
</div>`,
      caption: "Tap **Choose Photo**. iOS draws the real picker with the user's own photos. Tap a photo to close it."
    },
    { t: "warn", title: "You get an item, not a file", text: "expo-image-picker gives you a file `uri` right away. `PhotosPicker` gives you an item, and the data arrives later. Always handle the case where loading fails or returns `nil`, for example when a photo is stored only in iCloud and the phone is offline." },
    { t: "tip", title: "More than one photo", text: "Bind the picker to an array to let the user pick several photos: `PhotosPicker(selection: $items, maxSelectionCount: 5, matching: .images)`. Use `matching: .videos` for videos, or `.any(of: [.images, .videos])` for both." },

    { t: "h", text: "Taking a photo: the camera" },
    { t: "p", text: "Expo gives you two ways to use the camera. `ImagePicker.launchCameraAsync()` opens the system camera screen. expo-camera's `CameraView` lets you build your own camera screen. iOS has the same two choices:" },
    {
      t: "list",
      items: [
        "**`UIImagePickerController`** with `sourceType = .camera` is the system camera screen. It is a UIKit view controller, so you wrap it for SwiftUI, as shown below.",
        "**AVFoundation** (`AVCaptureSession`, `AVCapturePhotoOutput` and `AVCaptureVideoPreviewLayer`) is for a custom camera: your own buttons, a live preview inside your layout, or barcode scanning. It is much more code, like expo-camera."
      ]
    },
    { t: "p", text: "SwiftUI has no camera view of its own. To show a UIKit view controller, you write a struct that adopts `UIViewControllerRepresentable`. It has one function that makes the controller and one that updates it. A **coordinator** is a helper class that receives the controller's delegate calls and passes the result back to SwiftUI." },
    {
      t: "compare",
      title: "The system camera",
      rnFile: "ReceiptScanner.tsx",
      swiftFile: "CameraPicker.swift",
      rn: `import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Button, Image, View } from "react-native";

export default function ReceiptScanner() {
  const [uri, setUri] = useState<string | null>(null);

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled) setUri(result.assets[0].uri);
  }

  return (
    <View style={{ flex: 1, padding: 16, gap: 16 }}>
      {uri && <Image source={{ uri }} style={{ flex: 1 }} resizeMode="contain" />}
      <Button title="Take Photo" onPress={takePhoto} />
    </View>
  );
}`,
      swift: `import SwiftUI

struct CameraPicker: UIViewControllerRepresentable {
    @Binding var image: UIImage?
    @Environment(\\.dismiss) private var dismiss

    func makeUIViewController(context: Context) -> UIImagePickerController {
        let picker = UIImagePickerController()
        picker.sourceType = .camera
        picker.delegate = context.coordinator
        return picker
    }

    func updateUIViewController(_ picker: UIImagePickerController, context: Context) {}

    func makeCoordinator() -> Coordinator {
        Coordinator(parent: self)
    }

    final class Coordinator: NSObject, UIImagePickerControllerDelegate, UINavigationControllerDelegate {
        let parent: CameraPicker

        init(parent: CameraPicker) {
            self.parent = parent
        }

        func imagePickerController(
            _ picker: UIImagePickerController,
            didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey: Any]
        ) {
            parent.image = info[.originalImage] as? UIImage
            parent.dismiss()
        }

        func imagePickerControllerDidCancel(_ picker: UIImagePickerController) {
            parent.dismiss()
        }
    }
}

struct ReceiptScanner: View {
    @State private var photo: UIImage?
    @State private var showCamera = false

    var body: some View {
        VStack(spacing: 16) {
            if let photo {
                Image(uiImage: photo)
                    .resizable()
                    .scaledToFit()
            }
            Button("Take Photo") {
                showCamera = true
            }
            .buttonStyle(.borderedProminent)
            .disabled(!UIImagePickerController.isSourceTypeAvailable(.camera))
        }
        .padding()
        .fullScreenCover(isPresented: $showCamera) {
            CameraPicker(image: $photo)
                .ignoresSafeArea()
        }
    }
}`,
      check: "ios",
      note: "iOS asks for camera permission the first time the camera opens, with the text from `NSCameraUsageDescription`. You do not call a request function. The Simulator has no camera, so `isSourceTypeAvailable(.camera)` is `false` there and the button is disabled. Test the camera on a real iPhone. `.fullScreenCover` is explained on [Modals, sheets & alerts](#modals)."
    },
    { t: "rn", title: "UIKit inside SwiftUI", text: "`UIViewControllerRepresentable` is how you use any UIKit screen that has no SwiftUI version yet. There is also `UIViewRepresentable` for a single UIKit view. In React Native, the same job needs a native module written in Swift or Objective-C. Here it is a few lines in the same language and the same file." },
    { t: "tip", title: "Scanning barcodes and text", text: "For QR codes, barcodes and printed text, VisionKit has `DataScannerViewController`. You wrap it with `UIViewControllerRepresentable` in the same way. It is much less code than building an AVFoundation camera yourself." },

    { t: "h", text: "Location: expo-location → Core Location" },
    { t: "p", text: "Core Location is the framework for the user's position. Since iOS 17 you can read positions as an **async sequence** with `CLLocationUpdate.liveUpdates()`. An async sequence is a list of values that arrive over time. You read it with `for try await`, like reading a stream. Each update has an optional `location`.\n\nSince iOS 18, Core Location asks for permission by itself when you start reading `liveUpdates()`. To say clearly that your feature needs location, create a `CLServiceSession(authorization: .whenInUse)` and keep it while you read. Your app also needs `NSLocationWhenInUseUsageDescription` in `Info.plist`." },
    {
      t: "compare",
      title: "Follow the user's position",
      rnFile: "RunTracker.tsx",
      swiftFile: "RunTracker.swift",
      rn: `import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text } from "react-native";

export default function RunTracker() {
  const [coords, setCoords] = useState<Location.LocationObjectCoords | null>(null);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    let sub: Location.LocationSubscription | undefined;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return setDenied(true);
      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 10 },
        (loc) => setCoords(loc.coords)
      );
    })();
    return () => sub?.remove();
  }, []);

  if (denied) return <Text>Location is off. Turn it on in Settings.</Text>;
  if (!coords) return <ActivityIndicator />;
  return <Text>{coords.latitude.toFixed(4)}, {coords.longitude.toFixed(4)}</Text>;
}`,
      swift: `import SwiftUI
import CoreLocation

struct RunTracker: View {
    @State private var location: CLLocation?
    @State private var isDenied = false

    var body: some View {
        Group {
            if isDenied {
                Text("Location is off. Turn it on in Settings.")
            } else if let location {
                Text("\\(location.coordinate.latitude, specifier: "%.4f"), \\(location.coordinate.longitude, specifier: "%.4f")")
            } else {
                ProgressView("Finding you...")
            }
        }
        .task {
            let session = CLServiceSession(authorization: .whenInUse)
            do {
                for try await update in CLLocationUpdate.liveUpdates(.fitness) {
                    if update.authorizationDenied {
                        isDenied = true
                        break
                    }
                    if let newLocation = update.location {
                        location = newLocation
                    }
                }
            } catch {
                print("Location stopped:", error)
            }
            session.invalidate()
        }
    }
}`,
      check: "ios",
      note: "The `.task` stops when the view goes away, and the loop stops with it. This is the cleanup function from `useEffect`, done for you. `.fitness` tells Core Location how you use the position. The other options are `.default`, `.automotiveNavigation`, `.otherNavigation` and `.airborne`."
    },
    {
      t: "preview",
      height: 600,
      html: `<div class="vstack" style="height:100%;justify-content:center;--gap:10px">
  <div class="ios-progress"></div>
  <span class="t-body secondary">Finding you...</span>
</div>
<div class="ios-layer alert open" data-layer="loc">
  <div class="ios-alert ios-permission">
    <div class="a-title">Allow “Runner” to use your location?</div>
    <div class="a-msg">Your position is used to draw your route on the map.</div>
    <div class="ios-img" style="height:96px;margin-top:12px;--img:linear-gradient(135deg,#DDEFD9,#F3EBD8)"><span class="ios-pill blue">Precise: On</span></div>
    <div class="a-actions stacked"><button data-close>Allow Once</button><button data-close>Allow While Using App</button><button data-close>Don’t Allow</button></div>
  </div>
</div>`,
      caption: "The alert opens when the `.task` starts reading locations. The line under the title is your `NSLocationWhenInUseUsageDescription` text. Pick an answer to see the screen behind it."
    },
    { t: "h3", text: "One position, not a stream" },
    { t: "p", text: "For `getCurrentPositionAsync`, read the sequence until the first update that has a location, then `return`. Leaving the loop stops the updates." },
    {
      t: "compare",
      rnFile: "where.ts",
      swiftFile: "CurrentLocation.swift",
      rnLang: "ts",
      rn: `import * as Location from "expo-location";

export async function currentLocation() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") return null;
  return Location.getCurrentPositionAsync({});
}`,
      swift: `import CoreLocation

func currentLocation() async throws -> CLLocation? {
    for try await update in CLLocationUpdate.liveUpdates() {
        if update.authorizationDenied {
            return nil
        }
        if let location = update.location {
            return location
        }
    }
    return nil
}`,
      check: "ios"
    },
    { t: "tip", title: "Fake positions in the Simulator", text: "The Simulator has no GPS. Use the menu **Features > Location** to choose a fixed position, or a moving route such as **City Run**. Your `liveUpdates()` loop receives these positions like real ones." },
    { t: "warn", title: "Background location is a different feature", text: "The code above works while your app is on screen. Tracking in the background needs more setup: the **Location updates** background mode, often the Always permission with its own key (`NSLocationAlwaysAndWhenInUseUsageDescription`), and a clear reason that App Review accepts. Start with When In Use, and ask for more only if a feature truly needs it." },

    { t: "h", text: "Maps: react-native-maps → MapKit" },
    { t: "p", text: "MapKit's `Map` is a SwiftUI view. You put map content inside it with a closure, like children in JSX: `Marker` for a standard pin, `Annotation` for any SwiftUI view on the map, and `UserAnnotation` for the blue dot at the user's position.\n\nThe visible area is a `MapCameraPosition`. Bind it with `position:` so that you can move the map from code, for example to centre it on a shop." },
    {
      t: "compare",
      title: "Shops on a map",
      rnFile: "ShopsMap.tsx",
      swiftFile: "ShopsMap.swift",
      rn: `import MapView, { Marker } from "react-native-maps";

const shops = [
  { id: "1", name: "Bakery", latitude: 51.5079, longitude: -0.1281 },
  { id: "2", name: "Market", latitude: 51.5055, longitude: -0.1235 },
];

export default function ShopsMap() {
  return (
    <MapView
      style={{ flex: 1 }}
      initialRegion={{
        latitude: 51.5072,
        longitude: -0.1276,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      }}
      showsUserLocation
    >
      {shops.map((shop) => (
        <Marker
          key={shop.id}
          coordinate={{ latitude: shop.latitude, longitude: shop.longitude }}
          title={shop.name}
          pinColor="orange"
        />
      ))}
    </MapView>
  );
}`,
      swift: `import SwiftUI
import MapKit

struct Shop: Identifiable {
    let id: String
    let name: String
    let symbol: String
    let coordinate: CLLocationCoordinate2D
}

struct ShopsMap: View {
    let shops = [
        Shop(id: "1", name: "Bakery", symbol: "cup.and.saucer.fill",
             coordinate: CLLocationCoordinate2D(latitude: 51.5079, longitude: -0.1281)),
        Shop(id: "2", name: "Market", symbol: "cart.fill",
             coordinate: CLLocationCoordinate2D(latitude: 51.5055, longitude: -0.1235))
    ]

    @State private var position: MapCameraPosition = .region(
        MKCoordinateRegion(
            center: CLLocationCoordinate2D(latitude: 51.5072, longitude: -0.1276),
            span: MKCoordinateSpan(latitudeDelta: 0.02, longitudeDelta: 0.02)
        )
    )

    var body: some View {
        Map(position: $position) {
            ForEach(shops) { shop in
                Marker(shop.name, systemImage: shop.symbol, coordinate: shop.coordinate)
                    .tint(.orange)
            }
            UserAnnotation()
        }
        .mapControls {
            MapUserLocationButton()
        }
    }
}

#Preview {
    ShopsMap()
}`,
      check: "ios",
      note: "`latitudeDelta` and `longitudeDelta` become `MKCoordinateSpan`. `showsUserLocation` becomes `UserAnnotation()`. The blue dot only appears after the user allows location, so this map still needs the permission from the section above."
    },
    {
      t: "preview",
      height: 600,
      html: `<div style="position:relative;height:100%;overflow:hidden;color:#1C1C1E;background:linear-gradient(160deg,#E9F1E4,#F5F0E7 55%,#E4EDF5)">
  <div style="position:absolute;left:-20px;right:-20px;top:300px;height:14px;background:#fff;transform:rotate(-8deg)"></div>
  <div style="position:absolute;top:-20px;bottom:-20px;left:210px;width:12px;background:#fff"></div>
  <div style="position:absolute;left:30px;top:90px;width:130px;height:110px;border-radius:24px;background:#CDE6C3"></div>
  <div style="position:absolute;left:0;right:0;bottom:60px;height:70px;background:#BFDDF0"></div>
  <div class="vstack" style="position:absolute;left:100px;top:226px;--gap:2px"><span class="ios-icon bg-orange" style="border-radius:15px;box-shadow:0 2px 6px rgba(0,0,0,.25)"><i class="sym" data-s="cup.fill"></i></span><span class="t-caption2 semibold">Bakery</span></div>
  <div class="vstack" style="position:absolute;left:262px;top:330px;--gap:2px"><span class="ios-icon bg-orange" style="border-radius:15px;box-shadow:0 2px 6px rgba(0,0,0,.25)"><i class="sym" data-s="cart.fill"></i></span><span class="t-caption2 semibold">Market</span></div>
  <span style="position:absolute;left:184px;top:392px;width:22px;height:22px;border-radius:11px;background:var(--ios-blue);border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.3)"></span>
  <div style="position:absolute;right:12px;top:8px"><button class="glass-btn" aria-label="Show my location"><i class="sym c-blue" data-s="location.fill"></i></button></div>
</div>`,
      caption: "Two orange markers, the blue dot from `UserAnnotation()`, and the location button from `.mapControls`. On a phone the map is real and can be dragged and zoomed."
    },

    { t: "h", text: "Haptics, the clipboard and sharing" },
    { t: "p", text: "These three APIs are small, so they share a section.\n\n**Haptics** are the small taps and vibrations the phone makes. In SwiftUI you add `.sensoryFeedback(_:trigger:)` to a view. When the `trigger` value changes, the phone plays the feedback. You do not call a function at the right moment. You say which state change the user should feel.\n\n**The clipboard** is `UIPasteboard.general`. Set its `string` property to copy text.\n\n**Sharing** uses `ShareLink`, a SwiftUI view that opens the system share sheet." },
    {
      t: "compare",
      title: "Copy a coupon code, or share it",
      rnFile: "Coupon.tsx",
      swiftFile: "CouponCard.swift",
      rn: `import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Button, Share, Text, View } from "react-native";

const code = "SPRING25";

export default function Coupon() {
  async function copy() {
    await Clipboard.setStringAsync(code);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function share() {
    Share.share({ message: \`Use my code \${code} for 25% off.\` });
  }

  return (
    <View style={styles.card}>
      <Text style={styles.code}>{code}</Text>
      <View style={styles.row}>
        <Button title="Copy" onPress={copy} />
        <Button title="Share" onPress={share} />
      </View>
    </View>
  );
}
// ...styles`,
      swift: `import SwiftUI

struct CouponCard: View {
    let code = "SPRING25"
    @State private var copyCount = 0

    var body: some View {
        VStack(spacing: 16) {
            Text(code)
                .font(.title.monospaced().bold())

            HStack(spacing: 12) {
                Button("Copy", systemImage: "doc.on.doc") {
                    UIPasteboard.general.string = code
                    copyCount += 1
                }
                .buttonStyle(.bordered)

                ShareLink(item: "Use my code \\(code) for 25% off.") {
                    Label("Share", systemImage: "square.and.arrow.up")
                }
                .buttonStyle(.borderedProminent)
            }
        }
        .padding(24)
        .background(.background.secondary, in: .rect(cornerRadius: 20))
        .sensoryFeedback(.success, trigger: copyCount)
    }
}

#Preview {
    CouponCard()
}`,
      check: "ios",
      note: "`copyCount` exists only to trigger the haptic. Each copy adds 1, the value changes, and the phone plays `.success`. `ShareLink` can share a `String`, a `URL`, an `Image`, or any type that is `Transferable`."
    },
    {
      t: "preview",
      height: 600,
      plain: true,
      html: `<div class="vstack" style="height:100%;justify-content:center;padding:0 16px">
  <div class="ios-card flat fill-w" style="background:var(--ios-bg);padding:24px">
    <div class="vstack" style="--gap:16px">
      <span class="t-title mono bold">SPRING25</span>
      <div class="hstack" style="--gap:12px">
        <button class="ios-btn bordered pressable"><i class="sym" data-s="doc.text"></i>Copy</button>
        <button class="ios-btn prominent" data-open="share"><i class="sym" data-s="square.and.arrow.up"></i>Share</button>
      </div>
    </div>
  </div>
</div>
<div class="ios-layer sheet" data-layer="share">
  <div class="ios-sheet medium">
    <div class="grabber"></div>
    <div class="hstack pad" style="--gap:12px"><div class="ios-appicon sm bg-gray"><i class="sym" data-s="doc.text"></i></div><div class="grow"><div class="t-subheadline semibold lines-1">Use my code SPRING25 for 25% off.</div><div class="t-footnote secondary">Plain Text</div></div><button class="icon-btn" data-close aria-label="Close"><i class="sym" data-s="xmark"></i></button></div>
    <div class="divider"></div>
    <div class="hstack pad" style="--gap:24px;justify-content:center">
      <div class="vstack" style="--gap:6px"><div class="ios-appicon bg-green"><i class="sym" data-s="message.fill"></i></div><span class="t-caption">Messages</span></div>
      <div class="vstack" style="--gap:6px"><div class="ios-appicon bg-blue"><i class="sym" data-s="envelope.fill"></i></div><span class="t-caption">Mail</span></div>
      <div class="vstack" style="--gap:6px"><div class="ios-appicon bg-yellow"><i class="sym" data-s="doc.text"></i></div><span class="t-caption">Notes</span></div>
    </div>
    <div class="ios-list"><div class="ios-group"><button class="ios-row" data-close><span class="label">Copy</span><i class="sym" data-s="doc.text"></i></button></div></div>
  </div>
</div>`,
      caption: "Tap **Share** to open a stand-in for the system share sheet. On a real iPhone, **Copy** also plays a success tap that you can feel."
    },
    { t: "p", text: "There are more feedback types. `.selection` is the light tick of a picker wheel. `.impact(weight:)` is a physical tap, and `.success`, `.warning` and `.error` are for results. You can also read the text that the user wants to paste with `PasteButton`." },
    {
      t: "code",
      file: "MoreFeedback.swift",
      check: "ios",
      code: `struct MoreFeedback: View {
    @State private var isFavorite = false
    @State private var level = 3
    @State private var pasted = ""

    var body: some View {
        Form {
            // A light tap each time the star changes
            Button("Favourite", systemImage: isFavorite ? "star.fill" : "star") {
                isFavorite.toggle()
            }
            .sensoryFeedback(.impact(weight: .light), trigger: isFavorite)

            // A tick for each step, like a picker wheel
            Stepper("Level \\(level)", value: $level, in: 1...5)
                .sensoryFeedback(.selection, trigger: level)

            // Paste without the "Allow Paste" alert
            PasteButton(payloadType: String.self) { strings in
                pasted = strings.first ?? ""
            }
            Text(pasted)
        }
    }
}`,
      note: "In code that is not a view, UIKit's generators still work: `UIImpactFeedbackGenerator(style: .medium).impactOccurred()`."
    },
    { t: "warn", title: "Reading the clipboard shows an alert", text: "Writing to `UIPasteboard` is silent. But when your code *reads* `UIPasteboard.general.string`, iOS asks the user with an **Allow Paste** alert. expo-clipboard's `getStringAsync()` causes the same alert. Use `PasteButton` instead: the user taps it, so iOS knows they want to paste and shows no alert." },

    { t: "h", text: "Permission keys: app.json → Info.plist" },
    { t: "p", text: "Before iOS shows a permission alert, it reads a **usage description** from your app's `Info.plist`. This is the text under the alert title, where you explain why you need the access. If the key is missing for the camera, the microphone or the photo library, the app crashes the moment it asks. If the location key is missing, the alert never appears. In Expo you set these texts in `app.json`, and the config plugins copy them into `Info.plist` when you build." },
    {
      t: "table",
      head: ["Feature", "Info.plist key", "Expo config", "Needed for"],
      rows: [
        ["Camera", "`NSCameraUsageDescription`", "`cameraPermission` in the expo-camera or expo-image-picker plugin", "`UIImagePickerController` with `.camera`, AVFoundation"],
        ["Photo library, full access", "`NSPhotoLibraryUsageDescription`", "`photosPermission` in the expo-image-picker or expo-media-library plugin", "Reading the whole library with the Photos framework. **Not** needed for `PhotosPicker`."],
        ["Saving photos only", "`NSPhotoLibraryAddUsageDescription`", "`savePhotosPermission` in the expo-media-library plugin", "Saving an image to the user's library"],
        ["Microphone", "`NSMicrophoneUsageDescription`", "`microphonePermission` in the expo-camera plugin", "Recording video with sound, or audio"],
        ["Location while the app is open", "`NSLocationWhenInUseUsageDescription`", "`locationWhenInUsePermission` in the expo-location plugin", "`CLLocationUpdate.liveUpdates()`, `UserAnnotation()`"],
        ["Face ID", "`NSFaceIDUsageDescription`", "`faceIDPermission` in the expo-local-authentication plugin", "The LocalAuthentication framework"]
      ]
    },
    {
      t: "code",
      lang: "json",
      file: "app.json",
      label: "Expo",
      code: `{
  "expo": {
    "plugins": [
      ["expo-image-picker", { "cameraPermission": "The camera is used to scan your receipts." }],
      ["expo-location", { "locationWhenInUsePermission": "Your position is used to draw your route on the map." }]
    ]
  }
}`
    },
    {
      t: "code",
      lang: "plist",
      file: "Info.plist",
      code: `<key>NSCameraUsageDescription</key>
<string>The camera is used to scan your receipts.</string>
<key>NSLocationWhenInUseUsageDescription</key>
<string>Your position is used to draw your route on the map.</string>`,
      note: "These are the same texts as in `app.json`, written as `Info.plist` keys."
    },
    {
      t: "steps",
      items: [
        "In Xcode, select your project at the top of the navigator, then select your app target.",
        "Open the **Info** tab. Find the list **Custom iOS Target Properties**.",
        "Hover over any row and click the **+** button. Start typing *Privacy - Camera* and pick **Privacy - Camera Usage Description**.",
        "Type your text in the **Value** column. Xcode saves it as `NSCameraUsageDescription`."
      ]
    },
    { t: "tip", title: "Write a real reason", text: "App Review rejects vague texts like *We need your camera.* Say what the feature does with the access: *The camera is used to scan your receipts.*" },

    { t: "h", text: "API by API" },
    {
      t: "map",
      rows: [
        ["`launchImageLibraryAsync()`", "`PhotosPicker(selection:matching: .images)`", "No permission and no `Info.plist` key."],
        ["`allowsMultipleSelection` + `selectionLimit`", "`PhotosPicker(selection: $items, maxSelectionCount: 5, matching:)`", "Bind to an array of `PhotosPickerItem`."],
        ["`mediaTypes: [\"videos\"]`", "`matching: .videos`", "Or `.any(of: [.images, .videos])`."],
        ["`result.assets[0].uri`", "`try await item.loadTransferable(type: Data.self)`", "Then `UIImage(data:)` and `Image(uiImage:)`."],
        ["`launchCameraAsync()`", "`UIImagePickerController` with `sourceType = .camera`", "Wrap it with `UIViewControllerRepresentable`."],
        ["`allowsEditing: true`", "`picker.allowsEditing = true`", "Only on `UIImagePickerController`. `PhotosPicker` has no crop step."],
        ["`<CameraView>` from expo-camera", "AVFoundation: `AVCaptureSession`", "For a custom camera screen."],
        ["`requestForegroundPermissionsAsync()`", "`CLServiceSession(authorization: .whenInUse)`", "Since iOS 18, `liveUpdates()` also asks by itself."],
        ["`watchPositionAsync(options, callback)`", "`for try await update in CLLocationUpdate.liveUpdates()`", "Stops when the `.task` ends."],
        ["`getCurrentPositionAsync()`", "the first `update.location` of `liveUpdates()`", "`return` inside the loop to stop."],
        ["`<MapView initialRegion>`", "`Map(position: $position)` with `.region(...)`", "`MapCameraPosition` can also be `.automatic` or `.userLocation(fallback:)`."],
        ["`<Marker coordinate title pinColor>`", "`Marker(title, systemImage:, coordinate:)` + `.tint(_:)`", "`Annotation` shows any SwiftUI view."],
        ["`showsUserLocation`", "`UserAnnotation()`", "Needs location permission."],
        ["`Haptics.impactAsync(Medium)`", "`.sensoryFeedback(.impact(weight: .medium), trigger:)`", "Plays when `trigger` changes."],
        ["`Haptics.notificationAsync(Success)`", "`.sensoryFeedback(.success, trigger:)`", "Also `.warning` and `.error`."],
        ["`Haptics.selectionAsync()`", "`.sensoryFeedback(.selection, trigger:)`", "For pickers and steppers."],
        ["`Clipboard.setStringAsync(text)`", "`UIPasteboard.general.string = text`", "Synchronous and silent."],
        ["`Clipboard.getStringAsync()`", "`PasteButton(payloadType: String.self)`", "Avoids the Allow Paste alert."],
        ["`Share.share({ message })`", "`ShareLink(item: message)`", "A view, not a function call."],
        ["permission texts in `app.json`", "usage description keys in `Info.plist`", "A missing camera, microphone or photo key crashes the app."]
      ]
    },

    {
      t: "exercise",
      title: "Pick a photo and share it",
      prompt: "Make a `PhotoShareView`. It has a `PhotosPicker` titled **Choose Photo**. When the user picks a photo, show it with rounded corners, show a `ShareLink` that shares the photo, and play a `.success` haptic.",
      hint: "`Image` is `Transferable`, so `ShareLink(item: photo, preview: SharePreview(\"My photo\", image: photo))` works. Use a counter as the haptic trigger, and add 1 after the photo loads.",
      solution: `import SwiftUI
import PhotosUI

struct PhotoShareView: View {
    @State private var selection: PhotosPickerItem?
    @State private var photo: Image?
    @State private var pickCount = 0

    var body: some View {
        VStack(spacing: 20) {
            if let photo {
                photo
                    .resizable()
                    .scaledToFit()
                    .clipShape(.rect(cornerRadius: 16))
                ShareLink(item: photo, preview: SharePreview("My photo", image: photo))
            }
            PhotosPicker("Choose Photo", selection: $selection, matching: .images)
        }
        .padding()
        .sensoryFeedback(.success, trigger: pickCount)
        .task(id: selection) {
            guard let selection,
                  let data = try? await selection.loadTransferable(type: Data.self),
                  let uiImage = UIImage(data: data) else { return }
            photo = Image(uiImage: uiImage)
            pickCount += 1
        }
    }
}

#Preview {
    PhotoShareView()
}`,
      check: "ios",
      explain: "One `guard` checks three things: there is a selection, the data loaded, and the data is an image. If any of them fails, the task stops quietly. The counter changes only after a photo really loads, so the haptic matches what the user sees."
    },
    {
      t: "quiz",
      q: "Your app lets the user choose a photo with `PhotosPicker`. Which `Info.plist` key does it need?",
      options: ["`NSPhotoLibraryUsageDescription`", "`NSCameraUsageDescription`", "None. `PhotosPicker` runs outside your app.", "`NSPhotoLibraryAddUsageDescription`"],
      answer: 2,
      why: "The system photo picker runs in its own process and gives your app only the photos the user picks. You need `NSPhotoLibraryUsageDescription` only when you read the whole library with the Photos framework."
    },
    {
      t: "quiz",
      q: "How do you play a success haptic each time `copyCount` changes?",
      options: ["`.sensoryFeedback(.success, trigger: copyCount)`", "`Haptics.success(copyCount)`", "`.haptic(.success, when: copyCount)`", "`.onTapGesture { vibrate(.success) }`"],
      answer: 0,
      why: "`.sensoryFeedback` watches the `trigger` value and plays the feedback when it changes. The other options are not real SwiftUI APIs."
    }
  ]
});

GUIDE.add({
  id: "animations",
  section: "device",
  order: 5,
  title: "Animations & gestures",
  navTitle: "Animations & gestures",
  rn: ["Animated", "react-native-reanimated", "withSpring", "withTiming", "entering / exiting", "react-native-gesture-handler", "Gesture.Pan", "lottie-react-native"],
  swift: ["withAnimation", ".animation(_:value:)", ".spring", ".transition", "matchedGeometryEffect", "PhaseAnimator", "KeyframeAnimator", "DragGesture", "@GestureState"],
  summary: "In SwiftUI you do not animate style values. You change state and say how the change should move. This page maps Animated and Reanimated to `withAnimation`, springs, transitions, shared elements and keyframes, and maps react-native-gesture-handler to SwiftUI gestures.",
  minutes: 32,
  blocks: [
    { t: "h", text: "Animating a state change" },
    { t: "p", text: "In React Native you animate **values**. With Reanimated you create a shared value, write an animated style that reads it, and change the value with `withSpring` or `withTiming`. The style and the state are separate things.\n\nIn SwiftUI you animate **state changes**. Your view already depends on its state, so you only say *how* a change should move: you wrap the change in `withAnimation`. SwiftUI compares the view before and after the change, and it animates every difference: size, position, colour and opacity." },
    {
      t: "compare",
      title: "A card that grows when you tap it",
      rnFile: "GrowingCard.tsx",
      swiftFile: "GrowingCard.swift",
      rn: `import { Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

export default function GrowingCard() {
  const expanded = useSharedValue(false);

  const style = useAnimatedStyle(() => ({
    height: withSpring(expanded.value ? 240 : 120),
    backgroundColor: withTiming(expanded.value ? "#5856D6" : "#007AFF"),
  }));

  return (
    <Pressable onPress={() => (expanded.value = !expanded.value)}>
      <Animated.View style={[{ borderRadius: 20, margin: 16 }, style]} />
    </Pressable>
  );
}`,
      swift: `import SwiftUI

struct GrowingCard: View {
    @State private var expanded = false

    var body: some View {
        RoundedRectangle(cornerRadius: 20)
            .fill(expanded ? Color.indigo : Color.blue)
            .frame(height: expanded ? 240 : 120)
            .padding()
            .onTapGesture {
                withAnimation(.spring) {
                    expanded.toggle()
                }
            }
    }
}

#Preview {
    GrowingCard()
}`,
      check: "ios",
      note: "`expanded` is normal `@State`. Without `withAnimation`, the card jumps to its new size. With it, the height and the colour both move with the same spring."
    },
    { t: "rn", title: "No shared values, no worklets", text: "You never write `useSharedValue`, `useAnimatedStyle` or a worklet, and there is no JavaScript thread versus UI thread to think about. The state stays the single source of truth. As soon as `withAnimation` runs, `expanded` is already `true`. Only the drawing on screen catches up over time." },

    { t: "h", text: "Implicit animations with .animation(_:value:)" },
    { t: "p", text: "`withAnimation` animates everything that changes because of one state change. Sometimes you want one view to animate **every time** one value changes, no matter which code changes it. Add `.animation(_:value:)` to that view. This is called an **implicit** animation. It is like a `withTiming` inside `useAnimatedStyle`: the style always animates when its input changes.\n\nA press effect is a good example. SwiftUI sets `configuration.isPressed` for you, so there is no place to call `withAnimation`. The implicit animation handles it." },
    {
      t: "compare",
      title: "Cards that shrink a little when pressed",
      rnFile: "PressableCard.tsx",
      swiftFile: "PressableStyle.swift",
      rn: `import { Pressable, Text } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PressableCard({ title, onPress }: { title: string; onPress: () => void }) {
  const pressed = useSharedValue(false);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: withTiming(pressed.value ? 0.97 : 1, { duration: 150 }) }],
    opacity: withTiming(pressed.value ? 0.8 : 1, { duration: 150 }),
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => (pressed.value = true)}
      onPressOut={() => (pressed.value = false)}
      style={[styles.card, style]}
    >
      <Text style={styles.title}>{title}</Text>
    </AnimatedPressable>
  );
}
// ...styles`,
      swift: `import SwiftUI

struct PressableStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .opacity(configuration.isPressed ? 0.8 : 1)
            .animation(.snappy(duration: 0.15), value: configuration.isPressed)
    }
}

struct PlanCards: View {
    var body: some View {
        VStack(spacing: 12) {
            ForEach(["Basic", "Plus", "Family"], id: \\.self) { plan in
                Button {
                    print("Picked \\(plan)")
                } label: {
                    Text(plan)
                        .font(.headline)
                        .frame(maxWidth: .infinity, minHeight: 80)
                        .background(.background, in: .rect(cornerRadius: 20))
                }
                .buttonStyle(PressableStyle())
            }
        }
        .padding()
        .frame(maxHeight: .infinity)
        .background(Color(.systemGroupedBackground))
    }
}

#Preview {
    PlanCards()
}`,
      check: "ios",
      note: "A `ButtonStyle` is written once and used on any button, like a shared `Pressable` wrapper component. See [Pressable → Button](#buttons) for more button styles."
    },
    {
      t: "preview",
      height: 520,
      html: `<div class="vstack stretch pad" style="--gap:12px;padding-top:120px">
  <button class="ios-card flat pressable t-headline center" style="min-height:80px;border:0;font:inherit;font-weight:600;color:inherit;cursor:pointer">Basic</button>
  <button class="ios-card flat pressable t-headline center" style="min-height:80px;border:0;font:inherit;font-weight:600;color:inherit;cursor:pointer">Plus</button>
  <button class="ios-card flat pressable t-headline center" style="min-height:80px;border:0;font:inherit;font-weight:600;color:inherit;cursor:pointer">Family</button>
</div>`,
      caption: "Press and hold a card. It shrinks to 97% and fades a little, and it springs back when you let go."
    },
    { t: "warn", title: "Always pass value:", text: "Old tutorials use `.animation(.default)` with no `value:`. That version is deprecated, because it animates every change of the view, even changes that you did not plan. Always name the value that should trigger the animation: `.animation(.snappy, value: isOpen)`." },

    { t: "h", text: "Springs and timing curves" },
    { t: "p", text: "Every animation has a curve. The curve says how the value moves over time. SwiftUI has three ready-made springs: `.smooth` (no bounce), `.snappy` (quick, with a small bounce) and `.bouncy` (a clear bounce). A spring moves like a real spring, so it can overshoot a little and then settle. You can also make your own spring with a duration and a bounce, or use a classic timing curve like `.easeInOut`.\n\nPaste this view into a file and tap the buttons in the Xcode preview to feel the difference." },
    {
      t: "code",
      file: "CurvesDemo.swift",
      check: "ios",
      code: `struct CurvesDemo: View {
    @State private var moved = false

    var body: some View {
        VStack(spacing: 20) {
            Circle()
                .fill(.orange)
                .frame(width: 60, height: 60)
                .frame(maxWidth: .infinity, alignment: moved ? .trailing : .leading)

            Button("Smooth") { withAnimation(.smooth) { moved.toggle() } }
            Button("Snappy") { withAnimation(.snappy) { moved.toggle() } }
            Button("Bouncy") { withAnimation(.bouncy) { moved.toggle() } }
            Button("My spring") {
                withAnimation(.spring(duration: 0.6, bounce: 0.4)) { moved.toggle() }
            }
            Button("Ease in and out") {
                withAnimation(.easeInOut(duration: 0.3)) { moved.toggle() }
            }
        }
        .padding()
    }
}

#Preview {
    CurvesDemo()
}`
    },
    {
      t: "table",
      head: ["Reanimated", "SwiftUI", "Notes"],
      rows: [
        ["`withTiming(v, { duration: 300 })`", "`.easeInOut(duration: 0.3)`", "Durations are in **seconds**, not milliseconds."],
        ["`withTiming(v, { easing: Easing.linear })`", "`.linear(duration: 0.3)`", "Also `.easeIn` and `.easeOut`."],
        ["`withSpring(v)`", "`.spring`, `.smooth`, `.snappy`, `.bouncy`", "`.spring` and `.smooth` do not bounce. Use `.snappy` or `.bouncy` for a bounce."],
        ["`withSpring(v, { damping, stiffness })`", "`.interpolatingSpring(stiffness: 170, damping: 15)`", "Or `.spring(duration: 0.5, bounce: 0.3)`, which you tune with a time and a bounce."],
        ["`withDelay(200, anim)`", "`.snappy.delay(0.2)`", "Add `.delay` to any animation."],
        ["`withRepeat(anim, -1, true)`", "`.easeInOut.repeatForever(autoreverses: true)`", "Runs until the view goes away."],
        ["`withSequence(a, b, c)`", "`PhaseAnimator` or `KeyframeAnimator`", "See the section on multi-step animations below."],
        ["the callback of `withTiming(v, config, callback)`", "`withAnimation(.snappy) { ... } completion: { ... }`", "The completion closure runs when the animation ends."]
      ]
    },

    { t: "h", text: "Transitions: views that come and go" },
    { t: "p", text: "A **transition** says how a view comes in and goes out when an `if` adds or removes it. It is the SwiftUI version of Reanimated's `entering` and `exiting` props. Put `.transition(...)` on the view inside the `if`, and change the state inside `withAnimation`. Without an animation, the transition does not play." },
    {
      t: "compare",
      title: "A toast that slides up",
      rnFile: "AddToCart.tsx",
      swiftFile: "AddToCartView.swift",
      rn: `import { useEffect, useState } from "react";
import { Button, Text, View } from "react-native";
import Animated, { FadeOutDown, SlideInDown } from "react-native-reanimated";

export default function AddToCart() {
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (!showToast) return;
    const timer = setTimeout(() => setShowToast(false), 1500);
    return () => clearTimeout(timer);
  }, [showToast]);

  return (
    <View style={styles.screen}>
      <Button title="Add to Cart" onPress={() => setShowToast(true)} />
      {showToast && (
        <Animated.View entering={SlideInDown.springify()} exiting={FadeOutDown} style={styles.toast}>
          <Text style={styles.toastText}>Added to cart</Text>
        </Animated.View>
      )}
    </View>
  );
}
// ...styles`,
      swift: `import SwiftUI

struct AddToCartView: View {
    @State private var showToast = false

    var body: some View {
        ZStack(alignment: .bottom) {
            Button("Add to Cart") {
                withAnimation(.snappy) {
                    showToast = true
                }
            }
            .buttonStyle(.borderedProminent)
            .frame(maxWidth: .infinity, maxHeight: .infinity)

            if showToast {
                Label("Added to cart", systemImage: "checkmark.circle")
                    .padding(.horizontal, 18)
                    .padding(.vertical, 12)
                    .foregroundStyle(.background)
                    .background(.primary, in: .capsule)
                    .padding(.bottom, 40)
                    .transition(.move(edge: .bottom).combined(with: .opacity))
                    .task {
                        try? await Task.sleep(for: .seconds(1.5))
                        withAnimation(.snappy) {
                            showToast = false
                        }
                    }
            }
        }
    }
}

#Preview {
    AddToCartView()
}`,
      check: "ios",
      note: "The `.task` on the toast starts when the toast appears and is cancelled if it goes away early. This replaces the `setTimeout` and the cleanup function in the `useEffect`."
    },
    {
      t: "preview",
      height: 520,
      plain: true,
      html: `<div class="vstack" style="height:100%;justify-content:center">
  <button class="ios-btn prominent" data-open="toast">Add to Cart</button>
</div>
<div class="ios-layer toast" data-layer="toast" data-autoclose="1500"><div class="ios-toast"><i class="sym" data-s="checkmark.circle"></i>Added to cart</div></div>`,
      caption: "Tap **Add to Cart**. The toast moves up and fades in, then leaves after 1.5 seconds."
    },
    {
      t: "table",
      head: ["Reanimated", "SwiftUI transition"],
      rows: [
        ["`FadeIn` / `FadeOut`", "`.opacity` (the default)"],
        ["`SlideInDown` / `SlideOutDown`", "`.move(edge: .bottom)`"],
        ["`SlideInRight` / `SlideOutRight`", "`.move(edge: .trailing)`"],
        ["`ZoomIn` / `ZoomOut`", "`.scale`, or `.scale(scale: 0.5, anchor: .top)`"],
        ["two effects at once", "`.move(edge: .bottom).combined(with: .opacity)`"],
        ["a different `entering` and `exiting`", "`.asymmetric(insertion: .scale, removal: .opacity)`"],
        ["`layout={LinearTransition}` on the other items", "Nothing. Inside `withAnimation`, the other views move to their new places by themselves."]
      ]
    },

    { t: "h3", text: "Expanding a row" },
    { t: "p", text: "One `withAnimation` can drive several things at once. Here it turns the chevron and slides the text in. SwiftUI also has a ready-made `DisclosureGroup` that does this for you. See [Accordion → DisclosureGroup](#accordion)." },
    {
      t: "code",
      file: "ShippingRow.swift",
      check: "ios",
      code: `struct ShippingRow: View {
    @State private var isOpen = false

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Button {
                withAnimation(.snappy) {
                    isOpen.toggle()
                }
            } label: {
                HStack {
                    Text("Shipping")
                        .foregroundStyle(.primary)
                    Spacer()
                    Image(systemName: "chevron.right")
                        .rotationEffect(.degrees(isOpen ? 90 : 0))
                }
            }

            if isOpen {
                Text("Orders ship within 2 days. Delivery is free on orders over 30 euros.")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .transition(.opacity.combined(with: .move(edge: .top)))
            }
        }
        .padding()
        .background(.background, in: .rect(cornerRadius: 26))
        .padding()
    }
}`
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-group">
  <details class="ios-disclosure"><summary class="ios-row"><span class="label">Shipping</span><i class="sym disc" data-s="chevron.right"></i></summary><div class="disc-body">Orders ship within 2 days. Delivery is free on orders over 30 euros.</div></details>
</div>`,
      caption: "Tap the row. The chevron turns and the text slides in, both from the same `withAnimation`."
    },

    { t: "h", text: "Shared elements: matchedGeometryEffect" },
    { t: "p", text: "A shared element is one view that seems to fly from one place to another, like a tab underline that slides to the selected tab. In React Native you usually measure each tab with `onLayout` and animate the position and width yourself.\n\nIn SwiftUI, `matchedGeometryEffect` does the measuring. You give views the same `id` inside the same `@Namespace`. A namespace is a group name for these ids. When one view with the id goes away and another one appears inside `withAnimation`, SwiftUI moves and resizes it from the old frame to the new one." },
    {
      t: "compare",
      title: "A sliding tab underline",
      rnFile: "MailTabs.tsx",
      swiftFile: "MailTabs.swift",
      rn: `import { useRef } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

const tabs = ["All", "Unread", "Flagged"];

export function MailTabs({ selected, onSelect }: { selected: string; onSelect: (t: string) => void }) {
  const layouts = useRef<Record<string, { x: number; width: number }>>({});
  const x = useSharedValue(0);
  const width = useSharedValue(0);

  const underline = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
    width: width.value,
  }));

  function select(tab: string) {
    const layout = layouts.current[tab];
    x.value = withSpring(layout.x);
    width.value = withSpring(layout.width);
    onSelect(tab);
  }

  return (
    <View style={styles.row}>
      {tabs.map((tab) => (
        <Pressable
          key={tab}
          onPress={() => select(tab)}
          onLayout={(e) => (layouts.current[tab] = e.nativeEvent.layout)}
        >
          <Text style={tab === selected ? styles.selected : styles.tab}>{tab}</Text>
        </Pressable>
      ))}
      <Animated.View style={[styles.underline, underline]} />
    </View>
  );
}`,
      swift: `import SwiftUI

struct MailTabs: View {
    let tabs = ["All", "Unread", "Flagged"]
    @State private var selected = "All"
    @Namespace private var underline

    var body: some View {
        HStack(spacing: 24) {
            ForEach(tabs, id: \\.self) { tab in
                Button {
                    withAnimation(.snappy) {
                        selected = tab
                    }
                } label: {
                    Text(tab)
                        .fontWeight(selected == tab ? .semibold : .regular)
                        .padding(.vertical, 8)
                        .overlay(alignment: .bottom) {
                            if selected == tab {
                                Capsule()
                                    .frame(height: 3)
                                    .matchedGeometryEffect(id: "underline", in: underline)
                            }
                        }
                }
                .buttonStyle(.plain)
            }
        }
    }
}

#Preview {
    MailTabs()
}`,
      check: "ios",
      note: "Only one tab draws the `Capsule` at a time. Because each capsule has the id `\"underline\"`, SwiftUI treats the old one and the new one as the same view and animates it across."
    },
    { t: "h3", text: "Zooming into a detail screen" },
    { t: "p", text: "For a photo grid that opens a photo, iOS 18 added a zoom transition for navigation. Mark the tapped view with `.matchedTransitionSource(id:in:)`, and give the destination `.navigationTransition(.zoom(sourceID:in:))`. The new screen grows out of the tapped view, and it shrinks back into it when you go back." },
    {
      t: "code",
      file: "Gallery.swift",
      check: "ios",
      code: `struct Photo: Identifiable, Hashable {
    let id: Int
    let color: Color
}

struct Gallery: View {
    let photos = [
        Photo(id: 1, color: .orange), Photo(id: 2, color: .teal),
        Photo(id: 3, color: .indigo), Photo(id: 4, color: .pink)
    ]
    @Namespace private var zoom

    var body: some View {
        NavigationStack {
            LazyVGrid(columns: [GridItem(), GridItem()]) {
                ForEach(photos) { photo in
                    NavigationLink(value: photo) {
                        RoundedRectangle(cornerRadius: 12)
                            .fill(photo.color)
                            .frame(height: 140)
                            .matchedTransitionSource(id: photo.id, in: zoom)
                    }
                }
            }
            .padding()
            .navigationTitle("Photos")
            .navigationDestination(for: Photo.self) { photo in
                photo.color
                    .ignoresSafeArea()
                    .navigationTransition(.zoom(sourceID: photo.id, in: zoom))
            }
        }
    }
}`,
      note: "The zoom transition also works on `.sheet` and `.fullScreenCover`. See [Stack navigation](#stack) for `NavigationLink(value:)` and `.navigationDestination`."
    },

    { t: "h", text: "Multi-step animations and symbol effects" },
    { t: "p", text: "Reanimated's `withSequence` runs animations one after another. SwiftUI has two tools for this:" },
    {
      t: "list",
      items: [
        "**`PhaseAnimator`** steps through a list of phases. A phase is one value, and the view is drawn for each phase in turn. Without a trigger it loops forever. With `trigger:` it runs once each time the trigger value changes.",
        "**`KeyframeAnimator`** (or the `.keyframeAnimator` modifier) is for exact timing. You describe one track per property, like a timeline in a video editor."
      ]
    },
    {
      t: "compare",
      title: "Ring the bell",
      rnFile: "BellButton.tsx",
      swiftFile: "BellButton.swift",
      rn: `import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

export function BellButton() {
  const angle = useSharedValue(0);
  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: \`\${angle.value}deg\` }],
  }));

  function ring() {
    angle.value = withSequence(
      withTiming(-20, { duration: 120 }),
      withTiming(20, { duration: 120 }),
      withTiming(0, { duration: 120 })
    );
  }

  return (
    <Pressable onPress={ring}>
      <Animated.View style={style}>
        <Ionicons name="notifications" size={34} />
      </Animated.View>
    </Pressable>
  );
}`,
      swift: `import SwiftUI

struct BellButton: View {
    @State private var rings = 0

    var body: some View {
        Button {
            rings += 1
        } label: {
            PhaseAnimator([0.0, -20.0, 20.0, 0.0], trigger: rings) { angle in
                Image(systemName: "bell.fill")
                    .font(.largeTitle)
                    .rotationEffect(.degrees(angle), anchor: .top)
            } animation: { _ in
                .snappy(duration: 0.12)
            }
        }
    }
}

#Preview {
    BellButton()
}`,
      check: "ios",
      note: "Each time `rings` changes, SwiftUI animates through the phases `-20`, `20` and `0`. The `animation` closure gets the phase and returns the curve for that step."
    },
    {
      t: "code",
      file: "JumpingStar.swift",
      check: "ios",
      code: `struct JumpValues {
    var scale = 1.0
    var y = 0.0
}

struct JumpingStar: View {
    @State private var taps = 0

    var body: some View {
        Image(systemName: "star.fill")
            .font(.system(size: 48))
            .foregroundStyle(.yellow)
            .keyframeAnimator(initialValue: JumpValues(), trigger: taps) { content, value in
                content
                    .scaleEffect(value.scale)
                    .offset(y: value.y)
            } keyframes: { _ in
                KeyframeTrack(\\.y) {
                    SpringKeyframe(-40, duration: 0.25)
                    SpringKeyframe(0, duration: 0.4, spring: .bouncy)
                }
                KeyframeTrack(\\.scale) {
                    LinearKeyframe(1.3, duration: 0.15)
                    CubicKeyframe(1.0, duration: 0.3)
                }
            }
            .onTapGesture {
                taps += 1
            }
    }
}`,
      note: "The two tracks run at the same time: the star jumps up and grows, then falls back with a bounce. `LinearKeyframe`, `CubicKeyframe`, `SpringKeyframe` and `MoveKeyframe` decide how the value travels to each key value."
    },
    { t: "h3", text: "Numbers and SF Symbols" },
    { t: "p", text: "Two small modifiers make common UI feel alive, and neither has a one-line version in React Native. `.contentTransition(.numericText())` rolls the digits of a number when it changes. `.symbolEffect` animates an SF Symbol, with effects such as `.bounce`, `.pulse`, `.wiggle` and `.rotate`." },
    {
      t: "code",
      file: "LikeButton.swift",
      check: "ios",
      code: `struct LikeButton: View {
    @State private var liked = false
    @State private var likes = 128

    var body: some View {
        Button {
            withAnimation(.snappy) {
                liked.toggle()
                likes += liked ? 1 : -1
            }
        } label: {
            HStack(spacing: 6) {
                Image(systemName: "heart.fill")
                    .symbolEffect(.bounce, value: liked)
                Text(likes, format: .number)
                    .contentTransition(.numericText(value: Double(likes)))
                    .monospacedDigit()
            }
            .font(.title3)
            .foregroundStyle(liked ? Color.red : Color.secondary)
        }
        .buttonStyle(.plain)
        .sensoryFeedback(.impact(weight: .light), trigger: liked)
    }
}

#Preview {
    LikeButton()
}`,
      note: "`.numericText(value:)` gets the number so it knows which way to roll: up when the number grows, down when it shrinks. The haptic comes from [`.sensoryFeedback`](#device-apis)."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="hstack" style="justify-content:center;padding:24px 0">
  <button class="hstack pressable c-gray" style="--gap:6px;background:none;border:0;padding:8px;font:inherit;font-size:20px;cursor:pointer" data-swap="128|129" data-swap-class="c-gray|c-red"><i class="sym" data-s="heart.fill"></i><span data-swap-label style="font-variant-numeric:tabular-nums">128</span></button>
</div>`,
      caption: "Tap the heart. The preview shows the colour and the number change. On an iPhone, the heart also bounces and the digits roll."
    },
    { t: "tip", title: "Lottie", text: "If your Expo app plays Lottie files with lottie-react-native, the native **lottie-ios** package plays the same JSON files. Add it in Xcode with **File > Add Package Dependencies**. Its recent versions include a SwiftUI view. Before you add a package, check whether `PhaseAnimator`, `KeyframeAnimator` or a symbol effect can do the job." },

    { t: "h", text: "Gestures: gesture-handler → SwiftUI gestures" },
    { t: "p", text: "react-native-gesture-handler builds a gesture object, like `Gesture.Pan()`, and wraps the view in a `GestureDetector`. SwiftUI works the same way. You build a gesture value, like `DragGesture()`, and attach it with `.gesture(...)`. The callback names are close: `onUpdate` becomes `onChanged`, and `onEnd` becomes `onEnded`." },
    {
      t: "compare",
      title: "A card that springs back",
      rnFile: "SwipeCard.tsx",
      swiftFile: "SwipeCard.swift",
      rn: `import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

export function SwipeCard() {
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      x.value = e.translationX;
      y.value = e.translationY;
    })
    .onEnd(() => {
      x.value = withSpring(0);
      y.value = withSpring(0);
    });

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value },
      { translateY: y.value },
      { rotate: \`\${x.value / 20}deg\` },
    ],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, style]} />
    </GestureDetector>
  );
}`,
      swift: `import SwiftUI

struct SwipeCard: View {
    @State private var offset: CGSize = .zero

    var body: some View {
        RoundedRectangle(cornerRadius: 20)
            .fill(.blue.gradient)
            .frame(width: 280, height: 180)
            .offset(offset)
            .rotationEffect(.degrees(offset.width / 20))
            .gesture(
                DragGesture()
                    .onChanged { value in
                        offset = value.translation
                    }
                    .onEnded { _ in
                        withAnimation(.bouncy) {
                            offset = .zero
                        }
                    }
            )
    }
}

#Preview {
    SwipeCard()
}`,
      check: "ios",
      note: "`value.translation` is how far the finger has moved since the drag began, like `translationX` and `translationY`. The value also has `location`, `velocity` and `predictedEndTranslation`, which is where a flick would end."
    },
    { t: "rn", title: "Normal closures, not worklets", text: "With Reanimated, gesture callbacks run as worklets on the UI thread. SwiftUI gesture callbacks are normal closures that set normal `@State`, and SwiftUI redraws. This is smooth for most screens. Keep `onChanged` small, because it runs for every movement of the finger." },

    { t: "h3", text: "@GestureState resets by itself" },
    { t: "p", text: "Often a value only matters while the finger is down, like the offset of a chip that jumps back when you let go. `@GestureState` is made for this. You set it inside `.updating(...)`, and SwiftUI puts it back to its first value when the gesture ends. With `resetTransaction`, that reset is animated." },
    {
      t: "code",
      file: "DraggableChip.swift",
      check: "ios",
      code: `struct DraggableChip: View {
    @GestureState(resetTransaction: Transaction(animation: .bouncy))
    private var drag = CGSize.zero

    var body: some View {
        Text("Drag me")
            .padding()
            .background(.orange, in: .capsule)
            .offset(drag)
            .gesture(
                DragGesture()
                    .updating($drag) { value, state, _ in
                        state = value.translation
                    }
            )
    }
}`,
      note: "Inside `.updating`, `state` is the gesture state that you may change. The third value is the transaction, which you can use to set an animation for this change."
    },

    { t: "h3", text: "Pinch, rotate, long press and combining" },
    { t: "p", text: "`MagnifyGesture` is `Gesture.Pinch()`, `RotateGesture` is `Gesture.Rotation()`, and `LongPressGesture` is `Gesture.LongPress()`. You combine gestures with three methods:" },
    {
      t: "list",
      items: [
        "`a.simultaneously(with: b)` runs both at once, like `Gesture.Simultaneous`. Pinch and rotate together is the classic case.",
        "`a.sequenced(before: b)` starts `b` only after `a` succeeds, for example a long press and then a drag.",
        "`a.exclusively(before: b)` lets only one of them succeed, and `a` wins if it can, like `Gesture.Exclusive`."
      ]
    },
    {
      t: "code",
      file: "ZoomPhoto.swift",
      check: "ios",
      code: `struct ZoomPhoto: View {
    @State private var scale = 1.0
    @State private var angle = Angle.zero
    @GestureState private var pinch = 1.0
    @GestureState private var twist = Angle.zero

    var body: some View {
        RoundedRectangle(cornerRadius: 16)
            .fill(.teal.gradient)
            .frame(width: 200, height: 200)
            .scaleEffect(scale * pinch)
            .rotationEffect(angle + twist)
            .gesture(
                MagnifyGesture()
                    .updating($pinch) { value, state, _ in
                        state = value.magnification
                    }
                    .onEnded { value in
                        scale *= value.magnification
                    }
                    .simultaneously(with:
                        RotateGesture()
                            .updating($twist) { value, state, _ in
                                state = value.rotation
                            }
                            .onEnded { value in
                                angle += value.rotation
                            }
                    )
            )
    }
}`,
      note: "During the gesture, `pinch` and `twist` hold the live values. When it ends, they reset, and the final values are added to `scale` and `angle`, which stay."
    },
    {
      t: "code",
      file: "HoldToConfirm.swift",
      check: "ios",
      code: `struct HoldToConfirm: View {
    @GestureState private var isHolding = false
    @State private var confirmed = false

    var body: some View {
        Circle()
            .fill(confirmed ? Color.green : Color.orange)
            .frame(width: 120, height: 120)
            .scaleEffect(isHolding ? 1.2 : 1)
            .animation(.snappy, value: isHolding)
            .gesture(
                LongPressGesture(minimumDuration: 1)
                    .updating($isHolding) { value, state, _ in
                        state = value
                    }
                    .onEnded { _ in
                        confirmed = true
                    }
            )
            .sensoryFeedback(.success, trigger: confirmed)
    }
}`,
      note: "The circle grows while the finger is down. After one second the press succeeds, the circle turns green and the phone plays a success haptic. For a simple case, `.onLongPressGesture(minimumDuration: 1) { }` is shorter."
    },
    { t: "warn", title: "Gestures inside a ScrollView", text: "A drag inside a `ScrollView` or a `List` can fight with scrolling. Two modifiers change how gestures share a touch: `.simultaneousGesture(...)` lets your gesture run together with the others, and `.highPriorityGesture(...)` lets yours win over the gestures that the view already has. After you add a drag to a scrolling screen, test it on a real phone." },

    { t: "h", text: "API by API" },
    {
      t: "map",
      rows: [
        ["`useSharedValue` + `useAnimatedStyle`", "`@State` + normal modifiers", "The view already reads the state."],
        ["`sv.value = withSpring(x)`", "`withAnimation(.spring) { state = x }`", "Animates every change that this state change causes."],
        ["`withTiming(x, { duration: 300 })`", "`withAnimation(.easeInOut(duration: 0.3))`", "Seconds, not milliseconds."],
        ["`withSpring` with a config", "`.spring(duration:bounce:)`, `.smooth`, `.snappy`, `.bouncy`", "`.interpolatingSpring(stiffness:damping:)` for physics values."],
        ["`withDelay` / `withRepeat`", "`.delay(_:)` / `.repeatForever(autoreverses:)`", "Added to any animation."],
        ["`withSequence(a, b, c)`", "`PhaseAnimator` or `.keyframeAnimator`", "Phases for steps, keyframes for exact timing."],
        ["animation callback", "`withAnimation { } completion: { }`", "Runs when the animation ends."],
        ["an animated style that reacts to a value", "`.animation(.snappy, value: x)`", "Always pass `value:`."],
        ["`entering` / `exiting`", "`.transition(...)`", "Only plays inside an animation."],
        ["`FadeIn`, `SlideInDown`, `ZoomIn`", "`.opacity`, `.move(edge: .bottom)`, `.scale`", "Join them with `.combined(with:)`."],
        ["different `entering` and `exiting`", "`.asymmetric(insertion:removal:)`", ""],
        ["`layout={LinearTransition}`", "nothing", "Other views move into place inside `withAnimation`."],
        ["measure with `onLayout`, then animate", "`.matchedGeometryEffect(id:in:)`", "Needs a `@Namespace`."],
        ["a shared element screen transition", "`.navigationTransition(.zoom(sourceID:in:))`", "iOS 18 and later."],
        ["an animated counter", "`.contentTransition(.numericText(value:))`", "The digits roll."],
        ["an animated icon", "`.symbolEffect(.bounce, value:)`", "For SF Symbols."],
        ["`Gesture.Pan()`", "`DragGesture()`", "`onUpdate` → `onChanged`, `onEnd` → `onEnded`."],
        ["`Gesture.Pinch()`", "`MagnifyGesture()`", "`value.magnification`"],
        ["`Gesture.Rotation()`", "`RotateGesture()`", "`value.rotation` is an `Angle`."],
        ["`Gesture.LongPress().minDuration(500)`", "`LongPressGesture(minimumDuration: 0.5)`", "Or `.onLongPressGesture { }`."],
        ["`Gesture.Tap().numberOfTaps(2)`", "`.onTapGesture(count: 2) { }`", ""],
        ["`Gesture.Simultaneous(a, b)`", "`a.simultaneously(with: b)`", ""],
        ["`Gesture.Exclusive(a, b)`", "`a.exclusively(before: b)`", "The first one wins if it can."],
        ["`<GestureDetector gesture={g}>`", "`.gesture(g)`", "Or `.simultaneousGesture` and `.highPriorityGesture`."],
        ["a shared value that resets on release", "`@GestureState`", "Reset happens by itself."],
        ["lottie-react-native", "the lottie-ios package", "Added with Swift Package Manager."]
      ]
    },
    { t: "warn", title: "Respect Reduce Motion", text: "Some users turn on **Reduce Motion** in Settings. Read it with `@Environment(\\.accessibilityReduceMotion) private var reduceMotion` and skip big movements: `withAnimation(reduceMotion ? nil : .bouncy) { ... }`. A `nil` animation makes the change happen at once. This is like `useReducedMotion()` in Reanimated." },

    {
      t: "exercise",
      title: "Swipe a card away",
      prompt: "Make a `DismissCard` view with an orange card that follows the finger left and right. When the user lets go after dragging more than 150 points to either side, the card disappears with a scale and fade transition. Otherwise it springs back to the middle. Add a **Reset** button that brings the card back.",
      hint: "Keep `offset` and `isGone` in `@State`. In `onEnded`, check `abs(value.translation.width) > 150`. Put the card inside `if !isGone { }` with `.transition(.scale.combined(with: .opacity))`, and change `isGone` inside `withAnimation`.",
      solution: `import SwiftUI

struct DismissCard: View {
    @State private var offset: CGSize = .zero
    @State private var isGone = false

    var body: some View {
        VStack(spacing: 32) {
            if !isGone {
                RoundedRectangle(cornerRadius: 20)
                    .fill(.orange.gradient)
                    .frame(width: 280, height: 180)
                    .offset(x: offset.width)
                    .rotationEffect(.degrees(offset.width / 20))
                    .gesture(
                        DragGesture()
                            .onChanged { value in
                                offset = value.translation
                            }
                            .onEnded { value in
                                if abs(value.translation.width) > 150 {
                                    withAnimation(.snappy) { isGone = true }
                                } else {
                                    withAnimation(.bouncy) { offset = .zero }
                                }
                            }
                    )
                    .transition(.scale.combined(with: .opacity))
            }

            Button("Reset") {
                offset = .zero
                withAnimation(.bouncy) { isGone = false }
            }
        }
    }
}

#Preview {
    DismissCard()
}`,
      check: "ios",
      explain: "`offset` changes without an animation while the finger moves, so the card follows the finger exactly. Only the release uses `withAnimation`: a bounce back, or the transition that removes the card."
    },
    {
      t: "quiz",
      q: "You want the change of `isOpen` to be animated. Which code is right?",
      options: ["`withAnimation(.snappy) { isOpen.toggle() }`", "`isOpen = withSpring(!isOpen)`", "`.animation(.snappy)` with no `value:`", "`useAnimatedStyle { isOpen }`"],
      answer: 0,
      why: "In SwiftUI you animate a state change by wrapping it in `withAnimation`. `.animation` without `value:` is deprecated, and the other two are React Native ideas."
    },
    {
      t: "quiz",
      q: "A view inside `if showToast { }` has `.transition(.move(edge: .bottom))`, but it appears with no movement. What is the most likely reason?",
      options: ["`showToast` was changed without `withAnimation`.", "Transitions only work inside a `List`.", "`.move(edge:)` needs iOS 26.", "You must also add `.opacity`."],
      answer: 0,
      why: "A transition plays only when the insert or removal happens inside an animation. Change `showToast` inside `withAnimation`, or put `.animation(_:value:)` on a parent view."
    }
  ]
});
