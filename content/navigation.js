GUIDE.add({
  id: "stack",
  section: "navigation",
  order: 1,
  title: "Stack navigation",
  navTitle: "Stack navigation",
  rn: ["Stack", "Link", "router.push", "router.back", "router.replace", "router.dismissAll", "useLocalSearchParams", "Stack.Screen options", "headerRight", "headerShown", "createNativeStackNavigator"],
  swift: ["NavigationStack", "NavigationLink", "navigationDestination", "NavigationPath", "navigationTitle", "navigationBarTitleDisplayMode", "toolbar", "ToolbarItem", "dismiss"],
  summary: "expo-router's `Stack` becomes `NavigationStack`. You push typed values instead of URLs, you set the header with modifiers on each screen, and you control the whole stack from code with a path array.",
  minutes: 22,
  blocks: [
    { t: "h", text: "From Stack to NavigationStack" },
    { t: "p", text: "In expo-router, every file in the `app` folder is a screen. A `Stack` layout shows those screens as a **native stack**. A native stack is the normal iOS push navigation: the new screen slides in from the right, and the back button or a swipe from the left edge takes you back. You open a screen with `<Link href>` or `router.push()`, and you name it with a URL.\n\nSwiftUI has the same native stack. It is called `NavigationStack`. There are no route files and no URLs. A `NavigationLink` pushes a **value**, for example an `Order`. Then `.navigationDestination(for: Order.self)` tells the stack which view to show for that type of value. The back button and the swipe-back gesture work exactly like in your Expo app." },
    {
      t: "compare",
      title: "An order list that pushes a detail screen",
      rnFile: "app/index.tsx",
      swiftFile: "OrdersView.swift",
      rn: `// app/_layout.tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}

// app/index.tsx
import { Link, Stack } from "expo-router";

export default function Orders() {
  return (
    <ScrollView>
      <Stack.Screen options={{ title: "Orders" }} />
      {orders.map((order) => (
        <Link
          key={order.id}
          href={{ pathname: "/order/[id]", params: { id: order.id } }}
          style={styles.row}
        >
          {order.item}
        </Link>
      ))}
    </ScrollView>
  );
}

// app/order/[id].tsx
import { Stack, useLocalSearchParams } from "expo-router";

export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = orders.find((o) => o.id === Number(id));

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: order?.item }} />
      <Text>Order #{order?.id}</Text>
      <Text>Total: {formatPrice(order?.total)}</Text>
    </View>
  );
}`,
      swift: `import SwiftUI

struct Order: Identifiable, Hashable {
    let id: Int
    let item: String
    let total: Double
}

struct OrdersView: View {
    let orders = [
        Order(id: 1042, item: "Desk lamp", total: 39),
        Order(id: 1043, item: "Notebook", total: 12.5),
        Order(id: 1044, item: "Coffee mug", total: 9)
    ]

    var body: some View {
        NavigationStack {
            List(orders) { order in
                NavigationLink(value: order) {
                    VStack(alignment: .leading) {
                        Text(order.item)
                        Text("Order #\\(order.id)")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .navigationTitle("Orders")
            .navigationDestination(for: Order.self) { order in
                OrderDetailView(order: order)
            }
        }
    }
}

struct OrderDetailView: View {
    let order: Order

    var body: some View {
        Form {
            LabeledContent("Order", value: "#\\(order.id)")
            LabeledContent("Total", value: order.total, format: .currency(code: "USD"))
        }
        .navigationTitle(order.item)
        .navigationBarTitleDisplayMode(.inline)
    }
}

#Preview {
    OrdersView()
}`,
      check: "ios",
      note: "`NavigationLink(value:)` only says **what** to push. `.navigationDestination(for:)` says **how** to show it. You write the destination once, on the root view inside the `NavigationStack`, not once per row."
    },
    {
      t: "preview",
      height: 520,
      html: `<div class="ios-screen" data-screen="list">
  <div class="ios-nav"><div class="large">Orders</div></div>
  <div class="ios-list">
    <div class="ios-group">
      <button class="ios-row" data-go="o1042"><span class="label">Desk lamp<span class="sub">Order #1042</span></span><i class="sym chev" data-s="chevron.right"></i></button>
      <button class="ios-row" data-go="o1043"><span class="label">Notebook<span class="sub">Order #1043</span></span><i class="sym chev" data-s="chevron.right"></i></button>
      <button class="ios-row" data-go="o1044"><span class="label">Coffee mug<span class="sub">Order #1044</span></span><i class="sym chev" data-s="chevron.right"></i></button>
    </div>
  </div>
</div>
<div class="ios-screen" data-screen="o1042">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title">Desk lamp</div><div class="trail"></div></div></div>
  <div class="ios-list" style="padding-top:12px">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Order</span><span class="value">#1042</span></div>
      <div class="ios-row"><span class="label">Total</span><span class="value">$39.00</span></div>
    </div>
  </div>
</div>
<div class="ios-screen" data-screen="o1043">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title">Notebook</div><div class="trail"></div></div></div>
  <div class="ios-list" style="padding-top:12px">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Order</span><span class="value">#1043</span></div>
      <div class="ios-row"><span class="label">Total</span><span class="value">$12.50</span></div>
    </div>
  </div>
</div>
<div class="ios-screen" data-screen="o1044">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title">Coffee mug</div><div class="trail"></div></div></div>
  <div class="ios-list" style="padding-top:12px">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Order</span><span class="value">#1044</span></div>
      <div class="ios-row"><span class="label">Total</span><span class="value">$9.00</span></div>
    </div>
  </div>
</div>`,
      caption: "Tap an order to push its detail screen, then tap the back button. The large title on the list and the small inline title on the detail come from the code above. The preview draws the iOS 26 style, where the back button is a round glass button."
    },
    { t: "rn", title: "Screens are views, not files", text: "In expo-router the URL decides which screen opens, and the params arrive as strings. In SwiftUI no router reads a URL. A screen is a normal view struct, and you create it yourself inside `.navigationDestination`. Because you pass a real `Order`, the detail screen gets every field with the right type. You never parse an `id` string, and a typo in a route name cannot happen.\n\nWith React Navigation (without expo-router) the idea is the same: `createNativeStackNavigator` becomes `NavigationStack`, `navigation.navigate(\"Order\", { id })` becomes `NavigationLink(value:)`, and `route.params` becomes the value that the destination closure receives." },
    { t: "tip", title: "Pushed values must be Hashable", text: "A value that you push must conform to `Hashable`. Hashable means Swift can check if two values are equal and can make a short fingerprint of a value. SwiftUI uses this to keep track of the screens in the stack. For a struct with simple fields, writing `: Hashable` is enough. Swift writes the code for you." },

    { t: "h", text: "Params become typed values" },
    { t: "p", text: "`useLocalSearchParams()` gives you strings, because they come from a URL. You turn `\"1042\"` into a number and look up the order yourself.\n\nIn SwiftUI you choose what to push. There are two common choices:" },
    { t: "list", items: [
      "**Push the whole value** when the next screen only shows it. This is the simplest choice.",
      "**Push an ID** when the data can change while the screen is open, for example an order status that comes from the server. The detail screen then reads the latest data from a shared store (see [Context & stores → @Observable](#shared-state))."
    ] },
    { t: "p", text: "One stack can push many types of values. You add one `.navigationDestination` for each type." },
    {
      t: "compare",
      title: "Two value types in one stack",
      rnFile: "app/order/[id].tsx",
      swiftFile: "OrdersView.swift",
      rn: `// app/order/[id].tsx
export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(Number(id)); // id is a string here

  return (
    <View style={styles.screen}>
      <Text>{order.item}</Text>
      <Link
        href={{
          pathname: "/customer/[email]",
          params: { email: order.customer.email },
        }}
      >
        {order.customer.name}
      </Link>
    </View>
  );
}

// app/customer/[email].tsx
export default function CustomerScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const customer = useCustomer(email);
  return <Text>{customer.name}</Text>;
}`,
      swift: `struct Customer: Hashable {
    let name: String
    let email: String
}

struct Order: Identifiable, Hashable {
    let id: Int
    let item: String
    let customer: Customer
}

struct OrdersView: View {
    let orders = [
        Order(id: 1042, item: "Desk lamp",
              customer: Customer(name: "Ada Park", email: "ada@example.com"))
    ]

    var body: some View {
        NavigationStack {
            List(orders) { order in
                NavigationLink(order.item, value: order)
            }
            .navigationTitle("Orders")
            // One destination for each type. Both sit on the root view.
            .navigationDestination(for: Order.self) { order in
                Form {
                    NavigationLink(value: order.customer) {
                        LabeledContent("Customer", value: order.customer.name)
                    }
                }
                .navigationTitle(order.item)
            }
            .navigationDestination(for: Customer.self) { customer in
                Text(customer.email)
                    .navigationTitle(customer.name)
            }
        }
    }
}`,
      check: "ios",
      note: "The customer link is on the detail screen, but its destination is on the root view. A destination that you add to the root works for every screen in that stack."
    },
    { t: "warn", title: "Do not put .navigationDestination inside a row", text: "If you attach `.navigationDestination` to a row inside `List` or `ForEach`, the stack may not find it. Lazy containers like `List` only build the rows that are on screen. Xcode prints a warning about this in the console. Attach the destination to the `List` itself, or to another view outside the lazy container.\n\nIf a `NavigationLink(value:)` has no matching destination, tapping it does nothing, and Xcode prints a warning. When a link does not open, check this first." },

    { t: "h", text: "Screen options: titles and header buttons" },
    { t: "p", text: "In expo-router you set header options in `_layout.tsx`, or from inside the screen with `<Stack.Screen options={...} />`. In SwiftUI, every option is a modifier on the screen's content. The nearest `NavigationStack` reads those modifiers and draws the bar." },
    { t: "list", items: [
      "`.navigationTitle(\"Orders\")` sets the title, like `title` in the options.",
      "`.navigationBarTitleDisplayMode(.large)` shows the big title under the bar, like `headerLargeTitle: true`. `.inline` shows a small title in the middle of the bar.",
      "`.toolbar { ToolbarItem(placement: .topBarTrailing) { ... } }` puts a button on the right, like `headerRight`. Use `.topBarLeading` for the left side, like `headerLeft`."
    ] },
    { t: "p", text: "The root screen shows a large title by default. A pushed screen keeps the display mode of the screen before it, so most detail screens set `.inline` themselves." },
    {
      t: "compare",
      title: "A title and header buttons",
      rnFile: "app/index.tsx",
      swiftFile: "OrdersView.swift",
      rn: `// app/index.tsx
export default function Orders() {
  return (
    <>
      <Stack.Screen
        options={{
          title: "Orders",
          headerLargeTitle: true,
          headerRight: () => (
            <Pressable onPress={() => router.push("/new-order")}>
              <Ionicons name="add" size={24} color="#007AFF" />
            </Pressable>
          ),
        }}
      />
      <OrderList />
    </>
  );
}

// app/order/[id].tsx
export default function OrderDetail() {
  const [saved, setSaved] = useState(false);

  return (
    <>
      <Stack.Screen
        options={{
          title: "Desk lamp",
          headerRight: () => (
            <Button
              title={saved ? "Saved" : "Save"}
              onPress={() => setSaved(!saved)}
            />
          ),
        }}
      />
      <OrderInfo />
    </>
  );
}`,
      swift: `struct OrdersView: View {
    var body: some View {
        NavigationStack {
            List {
                NavigationLink("Desk lamp", value: "Desk lamp")
            }
            .navigationTitle("Orders")
            .navigationBarTitleDisplayMode(.large)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("New Order", systemImage: "plus") {
                        // show a sheet here
                    }
                }
            }
            .navigationDestination(for: String.self) { item in
                OrderDetailView(item: item)
            }
        }
    }
}

struct OrderDetailView: View {
    let item: String
    @State private var saved = false

    var body: some View {
        Form {
            LabeledContent("Status", value: "Shipped")
        }
        .navigationTitle(item)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button(saved ? "Saved" : "Save") {
                    saved.toggle()
                }
            }
        }
    }
}

#Preview {
    OrdersView()
}`,
      check: "ios",
      note: "In a toolbar, `Button(\"New Order\", systemImage: \"plus\")` shows only the icon. VoiceOver still reads the title, so always give the button a real title."
    },
    {
      t: "preview",
      height: 520,
      html: `<div class="ios-screen" data-screen="list">
  <div class="ios-nav"><div class="bar"><div class="lead"></div><div class="title"></div><div class="trail"><button class="glass-btn" aria-label="New Order"><i class="sym" data-s="plus"></i></button></div></div><div class="large">Orders</div></div>
  <div class="ios-list">
    <div class="ios-group">
      <button class="ios-row" data-go="detail"><span class="label">Desk lamp</span><i class="sym chev" data-s="chevron.right"></i></button>
    </div>
  </div>
</div>
<div class="ios-screen" data-screen="detail">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title">Desk lamp</div><div class="trail"><button class="ios-btn glass" data-swap="Save|Saved">Save</button></div></div></div>
  <div class="ios-list" style="padding-top:12px">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Status</span><span class="value">Shipped</span></div>
    </div>
  </div>
</div>`,
      caption: "The **+** button and the large title come from the list screen. Tap the row, then tap **Save** on the detail screen: its own `.toolbar` adds that button."
    },

    { t: "h", text: "Navigating from code with a path" },
    { t: "p", text: "Sometimes your code decides where to go, not a tap on a link. Examples: after a form is sent, after a payment, or when a notification is opened. In expo-router you call `router.push`, `router.back`, `router.replace` or `router.dismissAll`.\n\nIn SwiftUI you give the `NavigationStack` a **path**. A path is an array that holds the values of the pushed screens, in order. The root screen is not in the array. You change the array, and the stack changes to match it:" },
    { t: "list", items: [
      "`path.append(x)` pushes a screen, like `router.push`.",
      "`path.removeLast()` goes back one screen, like `router.back()`.",
      "`path.removeAll()` goes back to the root, like `router.dismissAll()`.",
      "`path.removeLast()` and then `path.append(x)` swaps the top screen, like `router.replace`.",
      "`path = [a, b]` opens a deep screen in one step, with a back button for each level."
    ] },
    { t: "p", text: "The binding works both ways. When the user taps Back or swipes back, SwiftUI removes the last item from your array." },
    {
      t: "compare",
      title: "A checkout flow",
      rnFile: "app/checkout/*.tsx",
      swiftFile: "CartView.swift",
      rn: `// app/cart.tsx
<Button title="Checkout" onPress={() => router.push("/checkout/address")} />

// app/checkout/address.tsx
<Button title="Continue" onPress={() => router.push("/checkout/payment")} />

// app/checkout/payment.tsx
<Button title="Place Order" onPress={() => router.push("/checkout/done")} />

// app/checkout/done.tsx
export default function Done() {
  return (
    <View style={styles.center}>
      <Stack.Screen options={{ headerBackVisible: false, gestureEnabled: false }} />
      <Text style={styles.title}>Thank you!</Text>
      <Button title="Back to Shop" onPress={() => router.dismissAll()} />
    </View>
  );
}`,
      swift: `enum CheckoutStep: Hashable {
    case address
    case payment
    case done
}

struct CartView: View {
    @State private var path: [CheckoutStep] = []

    var body: some View {
        NavigationStack(path: $path) {
            List {
                Text("Desk lamp")
                Text("Notebook")
                Button("Checkout") {
                    path.append(.address)
                }
            }
            .navigationTitle("Cart")
            .navigationDestination(for: CheckoutStep.self) { step in
                switch step {
                case .address:
                    Button("Continue") { path.append(.payment) }
                        .navigationTitle("Address")
                case .payment:
                    Button("Place Order") { path.append(.done) }
                        .navigationTitle("Payment")
                case .done:
                    VStack(spacing: 16) {
                        Image(systemName: "checkmark.circle")
                            .font(.system(size: 56))
                            .foregroundStyle(.green)
                        Text("Thank you!")
                            .font(.title2.bold())
                        Button("Back to Shop") {
                            path.removeAll()
                        }
                        .buttonStyle(.borderedProminent)
                    }
                    .navigationBarBackButtonHidden(true)
                }
            }
        }
    }
}

#Preview {
    CartView()
}`,
      check: "ios",
      note: "`path.removeAll()` pops three screens at once with one animation, exactly like `router.dismissAll()`."
    },
    {
      t: "preview",
      height: 560,
      html: `<div class="ios-screen" data-screen="cart">
  <div class="ios-nav"><div class="large">Cart</div></div>
  <div class="ios-list">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Desk lamp</span></div>
      <div class="ios-row"><span class="label">Notebook</span></div>
      <button class="ios-row action" data-go="address">Checkout</button>
    </div>
  </div>
</div>
<div class="ios-screen" data-screen="address">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title"></div><div class="trail"></div></div><div class="large">Address</div></div>
  <div class="vstack" style="padding-top:140px"><button class="ios-btn" data-go="payment">Continue</button></div>
</div>
<div class="ios-screen" data-screen="payment">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title"></div><div class="trail"></div></div><div class="large">Payment</div></div>
  <div class="vstack" style="padding-top:140px"><button class="ios-btn" data-go="done">Place Order</button></div>
</div>
<div class="ios-screen" data-screen="done">
  <div class="ios-nav"><div class="bar"></div></div>
  <div class="vstack" style="--gap:16px;padding-top:120px">
    <i class="sym xl c-green" data-s="checkmark.circle" style="width:56px;height:56px"></i>
    <span class="t-title2 bold">Thank you!</span>
    <button class="ios-btn prominent" data-go="root">Back to Shop</button>
  </div>
</div>`,
      caption: "Tap **Checkout**, **Continue** and **Place Order**. The last screen has no back button. **Back to Shop** runs `path.removeAll()` and returns to the cart in one step."
    },

    { t: "h", text: "A Route enum and a shared router" },
    { t: "p", text: "As the app grows, many screens push many kinds of values. A common pattern is one `Route` enum that lists every screen that can be pushed. An enum case can carry data, so `case order(id: Int)` works like a typed URL param. One `.navigationDestination(for: Route.self)` with a `switch` then builds every screen. Swift checks that the `switch` covers every case, so you cannot forget a screen.\n\nexpo-router gives you a global `router` object. In SwiftUI you write your own: a small `@Observable` class that owns the path. You put it in the environment, so any screen can push or go back. [Context & stores → @Observable](#shared-state) explains `@Observable` and `.environment`." },
    {
      t: "compare",
      title: "Routes in one place",
      rnFile: "lib/routes.ts",
      swiftFile: "Router.swift",
      rnLang: "ts",
      rn: `// lib/routes.ts: one place that knows every screen URL
export const routes = {
  order: (id: number) => \`/order/\${id}\` as const,
  customer: (email: string) => \`/customer/\${encodeURIComponent(email)}\` as const,
  settings: "/settings" as const,
};

// in any screen
import { router } from "expo-router";

router.push(routes.order(1042));
router.replace(routes.settings);
router.back();
router.dismissAll();

if (router.canGoBack()) {
  router.back();
}`,
      swift: `enum Route: Hashable {
    case order(id: Int)
    case customer(email: String)
    case settings
}

@Observable
final class Router {
    var path: [Route] = []

    var canGoBack: Bool { !path.isEmpty }

    func push(_ route: Route) { path.append(route) }
    func back() { if canGoBack { path.removeLast() } }
    func popToRoot() { path.removeAll() }
    func replace(with route: Route) {
        back()
        path.append(route)
    }
}

struct RootView: View {
    @State private var router = Router()

    var body: some View {
        NavigationStack(path: $router.path) {
            HomeView()
                .navigationDestination(for: Route.self) { route in
                    switch route {
                    case .order(let id): OrderView(id: id)
                    case .customer(let email): Text(email)
                    case .settings: Text("Settings")
                    }
                }
        }
        .environment(router)
    }
}

struct HomeView: View {
    @Environment(Router.self) private var router

    var body: some View {
        List {
            Button("Open order 1042") { router.push(.order(id: 1042)) }
            Button("Settings") { router.push(.settings) }
        }
        .navigationTitle("Home")
    }
}

struct OrderView: View {
    let id: Int
    @Environment(Router.self) private var router

    var body: some View {
        VStack(spacing: 16) {
            Text("Order #\\(id)")
            Button("Show customer") {
                router.push(.customer(email: "ada@example.com"))
            }
            Button("Back to Home") { router.popToRoot() }
        }
        .navigationTitle("Order")
    }
}

#Preview {
    RootView()
}`,
      check: "ios",
      note: "`$router.path` is a binding to one property of the router. If you turn on `typedRoutes` in expo-router, TypeScript checks your `href` strings at build time. A Swift enum gives you that check, and also the typed data in each case."
    },
    { t: "h3", text: "NavigationPath: a path that holds any type" },
    { t: "p", text: "A `[Route]` array is the best choice for most apps. You can read it, print it and test it. SwiftUI also has `NavigationPath`. It is a **type-erased** list. Type-erased means it can hold values of different types (an `Int`, then a `String`), but it forgets their types, so you cannot loop over it or read the items back. Use it when separate parts of the app push their own types and you do not want one big enum." },
    {
      t: "code",
      file: "LibraryView.swift",
      check: "ios",
      code: `struct LibraryView: View {
    @State private var path = NavigationPath()

    var body: some View {
        NavigationStack(path: $path) {
            List {
                Button("Open book 7") { path.append(7) }
                Button("Open author") { path.append("Ada Park") }
            }
            .navigationTitle("Library")
            .navigationDestination(for: Int.self) { id in
                Button("Back to Library") {
                    path.removeLast(path.count)
                }
                .navigationTitle("Book \\(id)")
            }
            .navigationDestination(for: String.self) { name in
                Text(name)
            }
        }
    }
}`,
      note: "`NavigationPath` has `append`, `removeLast(_:)`, `count` and `isEmpty`. `path.removeLast(path.count)` goes back to the root."
    },
    { t: "tip", title: "After sign-in, switch the root instead of pushing", text: "Do not push a Home screen after the user signs in. Show one root or the other with an `if`: `if session.isSignedIn { MainTabView() } else { SignInView() }`. This is like `<Redirect href=\"/sign-in\" />` in expo-router. The user cannot swipe back to the sign-in screen, because it is no longer in the view tree." },

    { t: "h", text: "Hiding the bar and custom back actions" },
    { t: "p", text: "A welcome screen or a full-screen photo often has no navigation bar. In expo-router you write `headerShown: false`. In SwiftUI you hide the bar with `.toolbar(.hidden, for: .navigationBar)` on that screen. The other screens in the stack still show their bar." },
    {
      t: "compare",
      title: "A screen without a bar",
      rnFile: "app/_layout.tsx",
      swiftFile: "WelcomeView.swift",
      rn: `// app/_layout.tsx
export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ title: "Home" }} />
    </Stack>
  );
}`,
      swift: `struct WelcomeView: View {
    var body: some View {
        VStack(spacing: 20) {
            Text("Welcome")
                .font(.largeTitle.bold())
            NavigationLink("Get Started", value: "home")
                .buttonStyle(.borderedProminent)
        }
        .toolbar(.hidden, for: .navigationBar)
        .navigationDestination(for: String.self) { _ in
            Text("Home")
                .navigationTitle("Home")
        }
    }
}

#Preview {
    NavigationStack {
        WelcomeView()
    }
}`,
      check: "ios"
    },
    { t: "p", text: "A **custom back action** is for screens that must ask before they close, for example a form with unsaved changes. You need three things:" },
    { t: "steps", items: [
      "Hide the system back button with `.navigationBarBackButtonHidden(true)`.",
      "Add your own button with `ToolbarItem(placement: .topBarLeading)`.",
      "Close the screen with `dismiss()`. You get it from `@Environment(\\.dismiss)`. It pops a pushed screen and closes a sheet, like `router.back()`."
    ] },
    {
      t: "compare",
      title: "Ask before leaving a form",
      rnFile: "app/edit-profile.tsx",
      swiftFile: "EditProfileView.swift",
      rn: `import { usePreventRemove } from "@react-navigation/native";
import { useNavigation } from "expo-router";

export default function EditProfile() {
  const navigation = useNavigation();
  const [name, setName] = useState("Ada");
  const hasChanges = name !== "Ada";

  usePreventRemove(hasChanges, ({ data }) => {
    Alert.alert("Discard your changes?", undefined, [
      { text: "Keep Editing", style: "cancel" },
      {
        text: "Discard Changes",
        style: "destructive",
        onPress: () => navigation.dispatch(data.action),
      },
    ]);
  });

  return (
    <TextInput value={name} onChangeText={setName} style={styles.field} />
  );
}`,
      swift: `struct EditProfileView: View {
    @Environment(\\.dismiss) private var dismiss
    @State private var name = "Ada"
    @State private var showDiscard = false
    private let savedName = "Ada"

    private var hasChanges: Bool { name != savedName }

    var body: some View {
        Form {
            TextField("Name", text: $name)
        }
        .navigationTitle("Edit Profile")
        .navigationBarTitleDisplayMode(.inline)
        .navigationBarBackButtonHidden(true)
        .toolbar {
            ToolbarItem(placement: .topBarLeading) {
                Button("Cancel") {
                    if hasChanges {
                        showDiscard = true
                    } else {
                        dismiss()
                    }
                }
            }
            ToolbarItem(placement: .topBarTrailing) {
                Button("Save") { dismiss() }
            }
        }
        .confirmationDialog("Discard your changes?", isPresented: $showDiscard, titleVisibility: .visible) {
            Button("Discard Changes", role: .destructive) { dismiss() }
            Button("Keep Editing", role: .cancel) { }
        }
    }
}

#Preview {
    NavigationStack {
        EditProfileView()
    }
}`,
      check: "ios",
      note: "`.confirmationDialog` is the SwiftUI action sheet. [Modals, sheets & alerts](#modals) covers it in detail."
    },
    {
      t: "preview",
      height: 560,
      html: `<div class="ios-screen" data-screen="profile">
  <div class="ios-nav"><div class="large">Profile</div></div>
  <div class="ios-list">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Name</span><span class="value">Ada</span></div>
      <button class="ios-row" data-go="edit"><span class="label">Edit Profile</span><i class="sym chev" data-s="chevron.right"></i></button>
    </div>
  </div>
</div>
<div class="ios-screen" data-screen="edit">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="ios-btn glass" data-open="discard">Cancel</button></div><div class="title">Edit Profile</div><div class="trail"><button class="ios-btn glass" data-go="back">Save</button></div></div></div>
  <div class="ios-list" style="padding-top:12px">
    <div class="ios-group">
      <div class="ios-row"><input class="ios-field" value="Ada L." aria-label="Name"></div>
    </div>
  </div>
</div>
<div class="ios-layer dialog" data-layer="discard">
  <div class="ios-dialog">
    <div class="d-group"><div class="d-title">Discard your changes?</div><button class="destructive" data-close data-go="back">Discard Changes</button></div>
    <div class="d-group"><button class="cancel" data-close>Keep Editing</button></div>
  </div>
</div>`,
      caption: "Tap **Edit Profile**, then **Cancel**. The name already has a change, so the dialog asks first. **Discard Changes** calls `dismiss()`. There is no back button, and the swipe-back gesture is off."
    },
    { t: "warn", title: "Hiding the back button also turns off swipe-back", text: "With `.navigationBarBackButtonHidden(true)`, the user can no longer swipe from the left edge to go back. That is right for a form with unsaved changes. Do not hide the back button only to change how it looks, because people expect the swipe to work on every screen." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`<Stack>` / `createNativeStackNavigator`", "`NavigationStack { RootView() }`", "Wrap only the root screen. Pushed screens are not listed anywhere."],
        ["`<Link href=\"/order/42\">`", "`NavigationLink(value: order) { label }`", "Pushes a value, not a URL."],
        ["`app/order/[id].tsx`", "`.navigationDestination(for: Order.self) { order in ... }`", "One destination per type, on the root view."],
        ["`useLocalSearchParams()`", "the value in the destination closure", "Typed. No string parsing."],
        ["`router.push(href)`", "`path.append(route)`", "Needs `NavigationStack(path: $path)`."],
        ["`router.back()`", "`path.removeLast()` or `dismiss()`", "`dismiss` comes from `@Environment(\\.dismiss)`."],
        ["`router.replace(href)`", "`path.removeLast()` then `path.append(route)`", "For sign-in flows, switch the root view with an `if` instead."],
        ["`router.dismissAll()`", "`path.removeAll()`", "The root screen is not in the path."],
        ["`router.canGoBack()`", "`!path.isEmpty`", ""],
        ["`title`", "`.navigationTitle(\"...\")`", "Set on the screen's content, not on the stack."],
        ["`headerLargeTitle: true`", "`.navigationBarTitleDisplayMode(.large)`", "Large is the default on the root screen."],
        ["`headerRight` / `headerLeft`", "`ToolbarItem(placement: .topBarTrailing)` / `.topBarLeading`", "Inside `.toolbar { }`."],
        ["`headerShown: false`", "`.toolbar(.hidden, for: .navigationBar)`", ""],
        ["`headerBackVisible: false`", "`.navigationBarBackButtonHidden(true)`", "This also turns off swipe-back."],
        ["`usePreventRemove`", "hidden back button + your own `Cancel` + `.confirmationDialog`", ""],
        ["`headerSearchBarOptions`", "`.searchable(text: $query)`", "See [FlatList → List](#flatlist)."],
        ["`presentation: \"modal\"`", "`.sheet(isPresented:)`", "Not part of the stack. See [Modals, sheets & alerts](#modals)."]
      ]
    },

    {
      t: "exercise",
      title: "A recipe stack with a path",
      prompt: "Make a `RecipesView` with `NavigationStack(path:)` and a `[Recipe]` path. Show a list of three recipes. Each row pushes a detail screen with the recipe name as a small inline title. On the detail screen, add a trailing toolbar button **Start Over** that goes back to the list from code.",
      hint: "Make `Recipe` a `Hashable` struct. Use `NavigationLink(recipe.name, value: recipe)` and `.navigationDestination(for: Recipe.self)`. In the button, call `path.removeAll()`.",
      solution: `struct Recipe: Identifiable, Hashable {
    let id: Int
    let name: String
}

struct RecipesView: View {
    @State private var path: [Recipe] = []
    let recipes = [
        Recipe(id: 1, name: "Pancakes"),
        Recipe(id: 2, name: "Tomato soup"),
        Recipe(id: 3, name: "Fried rice")
    ]

    var body: some View {
        NavigationStack(path: $path) {
            List(recipes) { recipe in
                NavigationLink(recipe.name, value: recipe)
            }
            .navigationTitle("Recipes")
            .navigationDestination(for: Recipe.self) { recipe in
                Text("Steps for \\(recipe.name)")
                    .navigationTitle(recipe.name)
                    .navigationBarTitleDisplayMode(.inline)
                    .toolbar {
                        ToolbarItem(placement: .topBarTrailing) {
                            Button("Start Over") {
                                path.removeAll()
                            }
                        }
                    }
            }
        }
    }
}

#Preview {
    RecipesView()
}`,
      check: "ios",
      explain: "The destination closure is written inside `RecipesView`, so it can change `path` directly. In a bigger app you would move the path into a `Router` class and read it from the environment."
    },
    {
      t: "quiz",
      q: "What does `.navigationDestination(for: Order.self) { order in ... }` do?",
      options: [
        "It tells the stack which view to show when an `Order` value is pushed",
        "It pushes an `Order` screen right away",
        "It creates a URL route, like `app/order/[id].tsx`",
        "It reads an `Order` from the URL params"
      ],
      answer: 0,
      why: "`NavigationLink(value:)` or `path.append` pushes the value. The destination only describes the screen for that type. No URLs are involved."
    },
    {
      t: "quiz",
      q: "Your stack uses `NavigationStack(path: $path)`. Which line does the same job as `router.dismissAll()`?",
      options: ["`path.removeAll()`", "`path.removeLast()`", "`dismiss()`", "`path.append(.root)`"],
      answer: 0,
      why: "The root screen is never in the path. An empty path means only the root is showing. `removeLast()` and `dismiss()` go back only one screen."
    }
  ]
});

GUIDE.add({
  id: "tabs",
  section: "navigation",
  order: 2,
  title: "Bottom tabs → TabView",
  navTitle: "Tabs → TabView",
  rn: ["Tabs", "Tabs.Screen", "tabBarIcon", "tabBarBadge", "tabBarStyle", "router.navigate", "createBottomTabNavigator", "react-native-pager-view"],
  swift: ["TabView", "Tab", "badge", "TabView(selection:)", "toolbar(.hidden, for: .tabBar)", "tabBarMinimizeBehavior", "tabViewStyle(.page)"],
  summary: "expo-router's `Tabs` layout becomes `TabView` with one `Tab` per screen. You get the real iOS tab bar, badges with one modifier, tab switching from code through a binding, and a swipeable pager from the same view.",
  minutes: 18,
  blocks: [
    { t: "h", text: "From Tabs to TabView" },
    { t: "p", text: "In expo-router, a `Tabs` layout in `app/(tabs)/_layout.tsx` shows a bottom tab bar. Each file in that folder is one tab, and you set its title and icon in `options`.\n\nIn SwiftUI, `TabView` is the tab bar. Inside it, each `Tab` has a title, an SF Symbol name and the view to show. `Tab` needs iOS 18 or newer. The tab bar is the real iOS one, so it looks right on every iOS version with no styling code." },
    {
      t: "compare",
      title: "Three tabs with a badge",
      rnFile: "app/(tabs)/_layout.tsx",
      swiftFile: "MainTabView.swift",
      rn: `import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: "#007AFF" }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: "Orders",
          tabBarBadge: 3,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cube" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}`,
      swift: `struct MainTabView: View {
    var body: some View {
        TabView {
            Tab("Home", systemImage: "house") {
                HomeScreen()
            }
            Tab("Orders", systemImage: "shippingbox") {
                OrdersScreen()
            }
            .badge(3)
            Tab("Settings", systemImage: "gear") {
                SettingsScreen()
            }
        }
    }
}

struct HomeScreen: View {
    var body: some View {
        NavigationStack {
            Text("Welcome back")
                .navigationTitle("Home")
        }
    }
}

struct OrdersScreen: View {
    var body: some View {
        NavigationStack {
            List {
                Text("Desk lamp")
                Text("Notebook")
                Text("Coffee mug")
            }
            .navigationTitle("Orders")
        }
    }
}

struct SettingsScreen: View {
    @State private var notifications = true

    var body: some View {
        NavigationStack {
            Form {
                Toggle("Notifications", isOn: $notifications)
            }
            .navigationTitle("Settings")
        }
    }
}

#Preview {
    MainTabView()
}`,
      check: "ios",
      note: "Write `house`, not `house.fill`. On iOS the tab bar uses the filled version of each symbol for you. The selected tab uses the app's tint colour, which is blue unless you set `.tint()` on the `TabView`."
    },
    {
      t: "preview",
      height: 600,
      html: `<div data-pane="home" class="with-tabbar">
  <div class="ios-nav"><div class="large">Home</div></div>
  <div class="vstack" style="padding-top:160px"><span class="t-body">Welcome back</span></div>
</div>
<div data-pane="orders" class="with-tabbar" hidden>
  <div class="ios-nav"><div class="large">Orders</div></div>
  <div class="ios-list">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Desk lamp</span></div>
      <div class="ios-row"><span class="label">Notebook</span></div>
      <div class="ios-row"><span class="label">Coffee mug</span></div>
    </div>
  </div>
</div>
<div data-pane="settings" class="with-tabbar" hidden>
  <div class="ios-nav"><div class="large">Settings</div></div>
  <div class="ios-list">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Notifications</span><button class="ios-toggle" role="switch" aria-checked="true" aria-label="Notifications"></button></div>
    </div>
  </div>
</div>
<div class="ios-tabbar">
  <button data-tab="home" aria-selected="true"><i class="sym" data-s="house.fill"></i>Home</button>
  <button data-tab="orders" aria-selected="false"><i class="sym" data-s="shippingbox.fill"></i>Orders<span class="ios-badge">3</span></button>
  <button data-tab="settings" aria-selected="false"><i class="sym" data-s="gear.fill"></i>Settings</button>
</div>`,
      caption: "Tap the tabs. Each tab shows its own screen with its own title. This is the iOS 26 floating tab bar that `TabView` draws when you build with the iOS 26 SDK or newer."
    },
    { t: "rn", title: "No tabBarIcon function", text: "React Navigation draws its tab bar in JavaScript, so you pass a function that draws each icon in the right colour and size. In SwiftUI you pass a symbol name. iOS draws the icon, the selected colour, the badge and the VoiceOver labels. You also do not add bottom padding for the home indicator. The tab bar and the safe area handle it.\n\nWith React Navigation (without expo-router), `createBottomTabNavigator` becomes `TabView`, and each `Tab.Screen` becomes a `Tab`." },

    { t: "h", text: "Badges that follow your data" },
    { t: "p", text: "`tabBarBadge` becomes the `.badge()` modifier on a `Tab`. You can pass a number or a short text. A count of `0` shows no badge, so you can pass your data's count directly and never write an `if`." },
    {
      t: "code",
      file: "ShopTabs.swift",
      check: "ios",
      code: `@Observable
final class Cart {
    var items: [String] = []
}

struct ShopTabs: View {
    @State private var cart = Cart()

    var body: some View {
        TabView {
            Tab("Shop", systemImage: "bag") {
                Button("Add a mug") {
                    cart.items.append("Mug")
                }
            }
            Tab("Cart", systemImage: "cart") {
                List(cart.items, id: \\.self) { item in
                    Text(item)
                }
            }
            .badge(cart.items.count)   // 0 shows no badge

            Tab("News", systemImage: "newspaper") {
                Text("What's new")
            }
            .badge("New")
        }
    }
}

#Preview {
    ShopTabs()
}`,
      note: "The badge updates by itself when `cart.items` changes, because `Cart` is `@Observable`. You never call a `setOptions` function."
    },

    { t: "h", text: "Each tab has its own NavigationStack" },
    { t: "p", text: "In expo-router, a tab that pushes screens is a folder with its own `_layout.tsx` that returns a `<Stack />`. In SwiftUI you put a `NavigationStack` inside the `Tab`.\n\nEach tab then keeps its own history. If the user opens an order in the Orders tab, goes to another tab and comes back, the order is still open. The tab bar stays visible on pushed screens, which is the normal iOS behaviour." },
    {
      t: "compare",
      title: "A stack inside one tab",
      rnFile: "app/(tabs)/orders/_layout.tsx",
      swiftFile: "MainTabView.swift",
      rn: `// app/(tabs)/orders/_layout.tsx
import { Stack } from "expo-router";

export default function OrdersLayout() {
  return <Stack />;
}

// app/(tabs)/orders/index.tsx   the order list (first screen of the tab)
// app/(tabs)/orders/[id].tsx    the order detail, pushed inside this tab
// app/(tabs)/profile.tsx        a tab with no stack of its own`,
      swift: `struct MainTabView: View {
    var body: some View {
        TabView {
            Tab("Orders", systemImage: "shippingbox") {
                NavigationStack {
                    OrderList()
                }
            }
            Tab("Profile", systemImage: "person") {
                NavigationStack {
                    Text("Ada Park")
                        .navigationTitle("Profile")
                }
            }
        }
    }
}

struct OrderList: View {
    let ids = [1042, 1043]

    var body: some View {
        List(ids, id: \\.self) { id in
            NavigationLink("Order #\\(id)", value: id)
        }
        .navigationTitle("Orders")
        .navigationDestination(for: Int.self) { id in
            Text("Your order is on its way.")
                .navigationTitle("Order #\\(id)")
                .navigationBarTitleDisplayMode(.inline)
        }
    }
}`,
      check: "ios"
    },
    { t: "warn", title: "Do not wrap the TabView in a NavigationStack", text: "If you put the whole `TabView` inside one `NavigationStack`, every push covers the tab bar, and all tabs share one history. This is a common mistake when you come from a root `Stack` in `app/_layout.tsx`. Put one `NavigationStack` inside each `Tab` instead." },

    { t: "h", text: "Switching tabs from code" },
    { t: "p", text: "In expo-router you switch tabs by navigating to a route inside that tab, for example `router.navigate(\"/orders\")`. In SwiftUI you give `TabView` a `selection` binding, and each `Tab` gets a `value`. Change the state, and the selected tab changes. The user tapping a tab writes to the same state.\n\nThe example goes one step further. A button on Home switches to the Orders tab **and** opens an order. It sets the tab and that tab's path together. Both live in one `@Observable` model, so any screen can do it." },
    {
      t: "compare",
      title: "Open an order from the Home tab",
      rnFile: "app/(tabs)/index.tsx",
      swiftFile: "MainTabView.swift",
      rn: `// app/(tabs)/index.tsx (the Home tab)
import { router } from "expo-router";

export default function Home() {
  return (
    <View style={styles.screen}>
      <Button
        title="Track order #1042"
        onPress={() => router.navigate("/orders/1042")}
      />
    </View>
  );
}

// app/(tabs)/orders/_layout.tsx
// Keep the list under the order, so Back goes to the list:
export const unstable_settings = { initialRouteName: "index" };`,
      swift: `enum AppTab: Hashable {
    case home
    case orders
}

@Observable
final class AppModel {
    var selectedTab: AppTab = .home
    var ordersPath: [Int] = []

    func showOrder(_ id: Int) {
        selectedTab = .orders
        ordersPath = [id]
    }
}

struct MainTabView: View {
    @State private var model = AppModel()

    var body: some View {
        TabView(selection: $model.selectedTab) {
            Tab("Home", systemImage: "house", value: .home) {
                HomeScreen()
            }
            Tab("Orders", systemImage: "shippingbox", value: .orders) {
                NavigationStack(path: $model.ordersPath) {
                    List([1042, 1043], id: \\.self) { id in
                        NavigationLink("Order #\\(id)", value: id)
                    }
                    .navigationTitle("Orders")
                    .navigationDestination(for: Int.self) { id in
                        Text("Your order is on its way.")
                            .navigationTitle("Order #\\(id)")
                            .navigationBarTitleDisplayMode(.inline)
                    }
                }
            }
        }
        .environment(model)
    }
}

struct HomeScreen: View {
    @Environment(AppModel.self) private var model

    var body: some View {
        NavigationStack {
            Button("Track order #1042") {
                model.showOrder(1042)
            }
            .buttonStyle(.borderedProminent)
            .navigationTitle("Home")
        }
    }
}

#Preview {
    MainTabView()
}`,
      check: "ios",
      note: "The selection type can be any `Hashable` type. An enum is the clearest choice, because a typo like `.ordres` does not compile."
    },
    {
      t: "preview",
      height: 600,
      html: `<div data-pane="home">
  <div class="ios-nav"><div class="large">Home</div></div>
  <div class="vstack" style="padding-top:150px"><button class="ios-btn prominent" data-tab="orders" data-go="o1042">Track order #1042</button></div>
  <div class="ios-tabbar">
    <button data-tab="home" style="color:var(--ios-blue);background:var(--ios-fill2)"><i class="sym" data-s="house.fill"></i>Home</button>
    <button data-tab="orders" style="color:var(--ios-label);background:none"><i class="sym" data-s="shippingbox.fill"></i>Orders</button>
  </div>
</div>
<div data-pane="orders" hidden>
  <div class="ios-screen" data-screen="list">
    <div class="ios-nav"><div class="large">Orders</div></div>
    <div class="ios-list">
      <div class="ios-group">
        <button class="ios-row" data-go="o1042"><span class="label">Order #1042</span><i class="sym chev" data-s="chevron.right"></i></button>
        <button class="ios-row" data-go="o1043"><span class="label">Order #1043</span><i class="sym chev" data-s="chevron.right"></i></button>
      </div>
    </div>
  </div>
  <div class="ios-screen" data-screen="o1042">
    <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title">Order #1042</div><div class="trail"></div></div></div>
    <div class="vstack" style="padding-top:150px"><span>Your order is on its way.</span></div>
  </div>
  <div class="ios-screen" data-screen="o1043">
    <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title">Order #1043</div><div class="trail"></div></div></div>
    <div class="vstack" style="padding-top:150px"><span>Your order is on its way.</span></div>
  </div>
  <div class="ios-tabbar">
    <button data-tab="home" style="color:var(--ios-label);background:none"><i class="sym" data-s="house.fill"></i>Home</button>
    <button data-tab="orders" style="color:var(--ios-blue);background:var(--ios-fill2)"><i class="sym" data-s="shippingbox.fill"></i>Orders</button>
  </div>
</div>`,
      caption: "Tap **Track order #1042**. The app switches to Orders and pushes the order in one step. Now tap **Home**, then **Orders** again: the order is still open, because each tab keeps its own stack."
    },

    { t: "h", text: "Hiding the tab bar on a detail screen" },
    { t: "p", text: "Some screens need the full height, for example a photo viewer or a checkout. In expo-router you usually move that screen out of the `(tabs)` group into the root `Stack`, so it covers the tabs. You can also set `tabBarStyle: { display: \"none\" }`.\n\nIn SwiftUI the screen can stay in its tab. Add `.toolbar(.hidden, for: .tabBar)` to the pushed screen. The tab bar hides while that screen is showing, and comes back when the user goes back." },
    {
      t: "compare",
      title: "A full-screen photo inside a tab",
      rnFile: "app/_layout.tsx",
      swiftFile: "PhotoDetailView.swift",
      rn: `// app/_layout.tsx
export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      {/* outside (tabs), so it covers the tab bar */}
      <Stack.Screen name="photo/[id]" options={{ title: "Photo" }} />
    </Stack>
  );
}`,
      swift: `struct PhotoDetailView: View {
    let name: String

    var body: some View {
        Color.black
            .ignoresSafeArea()
            .overlay {
                Image(systemName: "photo")
                    .font(.system(size: 80))
                    .foregroundStyle(.white)
            }
            .navigationTitle(name)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar(.hidden, for: .tabBar)
    }
}

#Preview {
    NavigationStack {
        PhotoDetailView(name: "Beach")
    }
}`,
      check: "ios",
      note: "The same modifier hides other bars: `.toolbar(.hidden, for: .navigationBar)` hides the navigation bar, as on the [Stack navigation](#stack) page."
    },

    { t: "h", text: "The iOS 26 tab bar" },
    { t: "p", text: "When you build with the iOS 26 SDK or newer, `TabView` gets the new floating tab bar with no code changes. It uses **Liquid Glass**, the see-through, glass-like material that iOS 26 uses for bars and buttons. These APIs help you use it well:" },
    { t: "list", items: [
      "`Tab(role: .search) { }` marks the search tab (iOS 18+). On iOS 26 it sits apart from the other tabs, as a round button at the trailing end of the bar. Put `.searchable` on its content.",
      "`.tabBarMinimizeBehavior(.onScrollDown)` makes the bar shrink while the user scrolls down, and grow again when they scroll up (iOS 26+).",
      "`.tabViewBottomAccessory { }` adds a small bar above the tabs, for example a mini music player (iOS 26+)."
    ] },
    {
      t: "compare",
      title: "A search tab and a bar that shrinks",
      rnFile: "app/(tabs)/_layout.tsx",
      swiftFile: "ShopTabView.swift",
      rn: `// app/(tabs)/_layout.tsx
// The Tabs layout draws its bar in JavaScript (React Navigation),
// so it does not get the iOS 26 glass look or the separate search button.
// Newer Expo SDKs have an experimental NativeTabs layout
// (expo-router/unstable-native-tabs) that uses the real iOS tab bar.
export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="saved" options={{ title: "Saved" }} />
      <Tabs.Screen name="search" options={{ title: "Search" }} />
    </Tabs>
  );
}`,
      swift: `struct ShopTabView: View {
    @State private var query = ""

    var body: some View {
        TabView {
            Tab("Home", systemImage: "house") {
                NavigationStack {
                    List(1...30, id: \\.self) { number in
                        Text("Product \\(number)")
                    }
                    .navigationTitle("Home")
                }
            }
            Tab("Saved", systemImage: "heart") {
                NavigationStack {
                    Text("No saved items")
                        .foregroundStyle(.secondary)
                        .navigationTitle("Saved")
                }
            }
            Tab(role: .search) {
                NavigationStack {
                    List {
                        Text("Results for \\(query)")
                    }
                    .navigationTitle("Search")
                    .searchable(text: $query)
                }
            }
        }
        .tabBarMinimizeBehavior(.onScrollDown)
    }
}

#Preview {
    ShopTabView()
}`,
      check: "ios",
      note: "`Tab(role: .search)` with no title uses the system title and the magnifying glass icon. If your app still supports iOS versions before 26, `.tabBarMinimizeBehavior` needs an `if #available(iOS 26, *)` check."
    },
    {
      t: "preview",
      height: 640,
      html: `<div data-pane="home" class="with-tabbar">
  <div class="ios-nav"><div class="large">Home</div></div>
  <div class="ios-list">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Product 1</span></div>
      <div class="ios-row"><span class="label">Product 2</span></div>
      <div class="ios-row"><span class="label">Product 3</span></div>
      <div class="ios-row"><span class="label">Product 4</span></div>
      <div class="ios-row"><span class="label">Product 5</span></div>
      <div class="ios-row"><span class="label">Product 6</span></div>
      <div class="ios-row"><span class="label">Product 7</span></div>
      <div class="ios-row"><span class="label">Product 8</span></div>
      <div class="ios-row"><span class="label">Product 9</span></div>
      <div class="ios-row"><span class="label">Product 10</span></div>
    </div>
  </div>
</div>
<div data-pane="saved" class="with-tabbar" hidden>
  <div class="ios-nav"><div class="large">Saved</div></div>
  <div class="vstack" style="padding-top:160px"><span class="secondary">No saved items</span></div>
</div>
<div data-pane="search" class="with-tabbar" hidden>
  <div class="ios-nav"><div class="large">Search</div></div>
  <div class="ios-search"><i class="sym" data-s="magnifyingglass"></i><input placeholder="Search" aria-label="Search" data-bind="q"></div>
  <div class="ios-list" style="padding-top:16px">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Results for <span data-out="q"></span></span></div>
    </div>
  </div>
</div>
<div class="ios-tabbar" style="right:96px">
  <button data-tab="home" aria-selected="true"><i class="sym" data-s="house.fill"></i>Home</button>
  <button data-tab="saved" aria-selected="false"><i class="sym" data-s="heart.fill"></i>Saved</button>
  <button data-tab="search" aria-selected="false" aria-label="Search" style="position:absolute;top:0;right:-80px;width:64px;height:64px;border-radius:32px;background:var(--ios-glass);box-shadow:0 6px 24px rgba(0,0,0,.14)"><i class="sym" data-s="magnifyingglass"></i></button>
</div>`,
      caption: "Tap the round **search** button. It is a separate tab with the `.search` role. Type a word to see the binding update. iOS decides where to place the search field. This preview draws it under the title."
    },

    { t: "h", text: "Swipeable pages with the page style" },
    { t: "p", text: "For onboarding screens or a photo carousel, React Native apps often use `react-native-pager-view`. SwiftUI has this built in: a `TabView` with `.tabViewStyle(.page)`. There is no tab bar. The user swipes sideways between pages, and small dots show the current page.\n\nHere you use plain views with `.tag()` instead of `Tab`. The `selection` binding holds the tag of the page that is showing, like `onPageSelected`. Set it from code to change the page, like `setPage()`." },
    {
      t: "compare",
      title: "An onboarding pager",
      rnFile: "Onboarding.tsx",
      swiftFile: "OnboardingView.swift",
      rn: `import PagerView from "react-native-pager-view";

export default function Onboarding() {
  const [page, setPage] = useState(0);
  const pager = useRef<PagerView>(null);

  return (
    <View style={{ flex: 1 }}>
      <PagerView
        ref={pager}
        style={{ flex: 1 }}
        initialPage={0}
        onPageSelected={(e) => setPage(e.nativeEvent.position)}
      >
        <IntroPage key="1" icon="cube" title="Track your orders" />
        <IntroPage key="2" icon="notifications" title="Get delivery alerts" />
        <IntroPage key="3" icon="card" title="Pay in one tap" />
      </PagerView>
      <Dots count={3} active={page} />
      <Button
        title={page < 2 ? "Next" : "Get Started"}
        onPress={() => pager.current?.setPage(Math.min(page + 1, 2))}
      />
    </View>
  );
}`,
      swift: `struct OnboardingView: View {
    @State private var page = 0

    var body: some View {
        VStack {
            TabView(selection: $page) {
                IntroPage(icon: "shippingbox", title: "Track your orders").tag(0)
                IntroPage(icon: "bell", title: "Get delivery alerts").tag(1)
                IntroPage(icon: "creditcard", title: "Pay in one tap").tag(2)
            }
            .tabViewStyle(.page)
            .indexViewStyle(.page(backgroundDisplayMode: .always))

            Button(page < 2 ? "Next" : "Get Started") {
                withAnimation {
                    page = min(page + 1, 2)
                }
            }
            .buttonStyle(.borderedProminent)
            .padding(.bottom)
        }
    }
}

struct IntroPage: View {
    let icon: String
    let title: String

    var body: some View {
        VStack(spacing: 16) {
            Image(systemName: icon)
                .font(.system(size: 64))
                .foregroundStyle(.blue)
            Text(title)
                .font(.title2.bold())
        }
    }
}

#Preview {
    OnboardingView()
}`,
      check: "ios",
      note: "You do not draw the dots yourself. The page style adds them, and `.indexViewStyle` gives them a dark background."
    },
    {
      t: "preview",
      height: 700,
      plain: true,
      html: `<div class="ios-hscroll" style="padding:0;gap:0">
  <div class="vstack" style="width:390px;height:540px;padding-top:170px;--gap:16px">
    <i class="sym c-blue" data-s="shippingbox" style="width:64px;height:64px"></i>
    <span class="t-title2 bold">Track your orders</span>
    <div class="spacer"></div>
    <div class="hstack" style="--gap:8px;padding:6px 10px;border-radius:999px;background:rgba(0,0,0,.3);margin-bottom:12px"><span style="width:8px;height:8px;border-radius:4px;background:#fff"></span><span style="width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.45)"></span><span style="width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.45)"></span></div>
  </div>
  <div class="vstack" style="width:390px;height:540px;padding-top:170px;--gap:16px">
    <i class="sym c-blue" data-s="bell" style="width:64px;height:64px"></i>
    <span class="t-title2 bold">Get delivery alerts</span>
    <div class="spacer"></div>
    <div class="hstack" style="--gap:8px;padding:6px 10px;border-radius:999px;background:rgba(0,0,0,.3);margin-bottom:12px"><span style="width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.45)"></span><span style="width:8px;height:8px;border-radius:4px;background:#fff"></span><span style="width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.45)"></span></div>
  </div>
  <div class="vstack" style="width:390px;height:540px;padding-top:170px;--gap:16px">
    <i class="sym c-blue" data-s="creditcard" style="width:64px;height:64px"></i>
    <span class="t-title2 bold">Pay in one tap</span>
    <div class="spacer"></div>
    <div class="hstack" style="--gap:8px;padding:6px 10px;border-radius:999px;background:rgba(0,0,0,.3);margin-bottom:12px"><span style="width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.45)"></span><span style="width:8px;height:8px;border-radius:4px;background:rgba(255,255,255,.45)"></span><span style="width:8px;height:8px;border-radius:4px;background:#fff"></span></div>
  </div>
</div>
<div class="vstack" style="padding-top:12px"><button class="ios-btn prominent">Next</button></div>`,
      caption: "Swipe sideways between the three pages. In this preview only the swipe works. In the app, **Next** also changes `page`, and the pager moves with an animation."
    },
    { t: "warn", title: "The page dots are white by default", text: "On a white background you cannot see the default dots. `.indexViewStyle(.page(backgroundDisplayMode: .always))` draws a dark capsule behind them. To hide the dots, use `.tabViewStyle(.page(indexDisplayMode: .never))`." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`<Tabs>` / `createBottomTabNavigator`", "`TabView { }`", "One `TabView` at the root of the app."],
        ["`<Tabs.Screen name=\"orders\">`", "`Tab(\"Orders\", systemImage: \"shippingbox\") { OrdersScreen() }`", "The view is inside the `Tab`, not in a separate file."],
        ["`title` / `tabBarLabel`", "the first argument of `Tab`", ""],
        ["`tabBarIcon`", "`systemImage:`", "An SF Symbol name. The tab bar uses the filled version."],
        ["`tabBarBadge: 3`", "`.badge(3)` on the `Tab`", "`0` hides it. Text works too: `.badge(\"New\")`."],
        ["`tabBarActiveTintColor`", "`.tint(.orange)` on the `TabView`", ""],
        ["`tabBarInactiveTintColor`", "none", "iOS draws unselected tabs in a neutral colour."],
        ["`tabBarStyle: { display: \"none\" }`", "`.toolbar(.hidden, for: .tabBar)`", "On the pushed screen, not on the `TabView`."],
        ["`href: null` (hide a tab)", "leave the `Tab` out, or wrap it in an `if`", ""],
        ["`router.navigate(\"/orders\")` / `navigation.jumpTo`", "`selection = .orders`", "Needs `TabView(selection:)` and `Tab(value:)`."],
        ["a `<Stack />` inside a tab folder", "`NavigationStack` inside the `Tab`", "Each tab keeps its own history."],
        ["a search tab", "`Tab(role: .search) { }`", "On iOS 26 it is drawn as a separate round button."],
        ["`<PagerView>`", "`TabView` + `.tabViewStyle(.page)`", "Give each page a `.tag()`."],
        ["`onPageSelected`", "`TabView(selection: $page)`", "Add `.onChange(of: page)` for side effects."],
        ["`pager.setPage(n)`", "`withAnimation { page = n }`", ""]
      ]
    },

    {
      t: "exercise",
      title: "A cart badge and a Go to Cart button",
      prompt: "Make `StoreTabs` with two tabs: **Shop** (`bag`) and **Cart** (`cart`). Keep a `cartCount` in `@State`, and a selection for the tabs. On the Shop tab, an **Add to Cart** button adds 1 to the count, and a **Go to Cart** button switches to the Cart tab. The Cart tab shows the count as a badge, and a text like *Items: 2*.",
      hint: "Make an enum `StoreTab: Hashable` with `shop` and `cart`. Use `TabView(selection: $selection)` and `Tab(\"Cart\", systemImage: \"cart\", value: .cart)`. Put `.badge(cartCount)` on the Cart tab.",
      solution: `enum StoreTab: Hashable {
    case shop
    case cart
}

struct StoreTabs: View {
    @State private var selection: StoreTab = .shop
    @State private var cartCount = 0

    var body: some View {
        TabView(selection: $selection) {
            Tab("Shop", systemImage: "bag", value: .shop) {
                VStack(spacing: 16) {
                    Button("Add to Cart") {
                        cartCount += 1
                    }
                    .buttonStyle(.borderedProminent)

                    Button("Go to Cart") {
                        selection = .cart
                    }
                }
            }
            Tab("Cart", systemImage: "cart", value: .cart) {
                Text("Items: \\(cartCount)")
            }
            .badge(cartCount)
        }
    }
}

#Preview {
    StoreTabs()
}`,
      check: "ios",
      explain: "Both the user's tap on a tab and your code write to the same `selection` state. There is no separate \"navigate\" call to learn."
    },
    {
      t: "quiz",
      q: "Where should the `NavigationStack` go in an app with tabs?",
      options: [
        "Inside each `Tab`, so each tab has its own history",
        "Around the whole `TabView`",
        "Only inside the first tab",
        "Nowhere, because `TabView` pushes screens by itself"
      ],
      answer: 0,
      why: "One `NavigationStack` per tab keeps a separate history for each tab and keeps the tab bar visible. A stack around the `TabView` covers the tab bar on every push."
    },
    {
      t: "quiz",
      q: "Which modifier hides the tab bar while one pushed screen is showing?",
      options: ["`.toolbar(.hidden, for: .tabBar)`", "`.tabBarHidden(true)`", "`.badge(0)`", "`.tabViewStyle(.page)`"],
      answer: 0,
      why: "`.toolbar(.hidden, for:)` works for the tab bar and for the navigation bar. `.badge(0)` only removes a badge, and the page style removes the tab bar for the whole `TabView`."
    }
  ]
});

GUIDE.add({
  id: "drawer",
  section: "navigation",
  order: 3,
  title: "Side drawer",
  navTitle: "Side drawer",
  rn: ["Drawer", "expo-router/drawer", "createDrawerNavigator", "DrawerActions.openDrawer", "drawerType", "useDrawerStatus"],
  swift: ["ZStack", "offset", "DragGesture", "withAnimation", "@Observable", "NavigationSplitView", "sidebarAdaptable"],
  summary: "iOS has no built-in side drawer, and Apple recommends tabs for an iPhone app's main sections. When you still need a drawer, you build one from a `ZStack`, an offset, a scrim and a drag gesture. For iPad and Mac, `NavigationSplitView` is the native sidebar.",
  minutes: 18,
  blocks: [
    { t: "h", text: "There is no drawer on iPhone" },
    { t: "p", text: "In expo-router, `Drawer` from `expo-router/drawer` wraps the React Navigation drawer. You get a side menu that slides in from the left, a menu button in the header, and a swipe gesture, all from one layout file.\n\nSwiftUI has **no built-in drawer** for iPhone. This is on purpose. Apple's Human Interface Guidelines recommend a **tab bar** for the main sections of an iPhone app. Tabs are always visible and need only one tap. A drawer hides the sections behind a button, where people may not see them.\n\nSo first ask: does this app need a drawer? If it has a few main sections, use a [TabView](#tabs). If you still need a drawer, for example to match an existing design or because the app has many sections, you build it yourself. It takes about 60 lines, and this page shows how." },
    {
      t: "table",
      title: "What to use on Apple platforms",
      head: ["You need", "Use", "Why"],
      rows: [
        ["A few main sections", "`TabView`", "Always visible, one tap to switch. This is what iPhone users expect."],
        ["Many sections, or rare screens like Help and Account", "a **More** or **Settings** tab with a `List`", "Keeps the tab bar short."],
        ["A sidebar on iPad and Mac", "`NavigationSplitView`", "A real sidebar on large screens. It becomes a stack on iPhone."],
        ["A side menu that matches another design", "a custom drawer (this page)", "You own the code, the gesture and the accessibility."]
      ]
    },

    { t: "h", text: "A basic custom drawer" },
    { t: "p", text: "A drawer is three layers on top of each other, so you use a `ZStack`. A `ZStack` places its children on top of each other, like children with `position: \"absolute\"` inside one `View`." },
    { t: "list", items: [
      "**At the back:** the current screen, inside a `NavigationStack`, with a menu button.",
      "**In the middle:** a **scrim**. A scrim is a see-through dark layer that covers the screen while the menu is open. Tapping it closes the menu.",
      "**At the front:** the drawer panel. `.offset(x:)` moves it off screen to the left when it is closed."
    ] },
    { t: "p", text: "`withAnimation` around the state change makes the panel slide and the scrim fade. You do not write an `Animated.timing` call. SwiftUI animates every view that changes because of that state." },
    {
      t: "compare",
      title: "A drawer with four sections",
      rnFile: "app/_layout.tsx",
      swiftFile: "DrawerRoot.swift",
      rn: `// app/_layout.tsx
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Drawer } from "expo-router/drawer";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer>
        <Drawer.Screen name="index" options={{ title: "Home" }} />
        <Drawer.Screen name="orders" options={{ title: "Orders" }} />
        <Drawer.Screen name="saved" options={{ title: "Saved" }} />
        <Drawer.Screen name="settings" options={{ title: "Settings" }} />
      </Drawer>
    </GestureHandlerRootView>
  );
}

// The panel, the menu button in the header and the swipe
// all come from @react-navigation/drawer.`,
      swift: `enum AppScreen: String, CaseIterable, Identifiable {
    case home = "Home"
    case orders = "Orders"
    case saved = "Saved"
    case settings = "Settings"

    var id: Self { self }

    var icon: String {
        switch self {
        case .home: "house"
        case .orders: "shippingbox"
        case .saved: "heart"
        case .settings: "gear"
        }
    }
}

struct DrawerRoot: View {
    @State private var screen: AppScreen = .home
    @State private var isOpen = false
    private let width: CGFloat = 290

    var body: some View {
        ZStack(alignment: .leading) {
            // 1. The current screen, with a menu button
            NavigationStack {
                Text(screen.rawValue)
                    .navigationTitle(screen.rawValue)
                    .toolbar {
                        ToolbarItem(placement: .topBarLeading) {
                            Button("Menu", systemImage: "line.3.horizontal") {
                                withAnimation(.snappy) { isOpen = true }
                            }
                        }
                    }
            }

            // 2. The scrim: dark while open, tap it to close
            Color.black
                .opacity(isOpen ? 0.3 : 0)
                .ignoresSafeArea()
                .allowsHitTesting(isOpen)
                .onTapGesture {
                    withAnimation(.snappy) { isOpen = false }
                }

            // 3. The panel: moved off screen while closed
            DrawerMenu(selection: $screen) {
                withAnimation(.snappy) { isOpen = false }
            }
            .frame(width: width)
            .offset(x: isOpen ? 0 : -width)
        }
    }
}

struct DrawerMenu: View {
    @Binding var selection: AppScreen
    let close: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            ForEach(AppScreen.allCases) { item in
                Button {
                    selection = item
                    close()
                } label: {
                    Label(item.rawValue, systemImage: item.icon)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(12)
                        .background(
                            item == selection ? Color.blue.opacity(0.12) : Color.clear,
                            in: .rect(cornerRadius: 10)
                        )
                }
                .foregroundStyle(item == selection ? Color.blue : Color.primary)
            }
            Spacer()
        }
        .padding()
        .padding(.top, 40)
        .frame(maxHeight: .infinity)
        .background(.background)
    }
}

#Preview {
    DrawerRoot()
}`,
      check: "ios",
      note: "`.allowsHitTesting(isOpen)` makes sure the scrim never catches a tap while the drawer is closed or closing. Taps then go to the screen behind it."
    },
    {
      t: "preview",
      height: 560,
      html: `<div data-pane="home">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-open="menu-home" aria-label="Menu"><i class="sym" data-s="line.3.horizontal"></i></button></div><div class="title"></div><div class="trail"></div></div><div class="large">Home</div></div>
  <div class="vstack" style="padding-top:150px"><span>Home</span></div>
  <div class="ios-layer drawer" data-layer="menu-home"><div class="ios-drawer">
    <button class="d-item on" data-tab="home" data-close><i class="sym" data-s="house"></i>Home</button>
    <button class="d-item" data-tab="orders" data-close><i class="sym" data-s="shippingbox"></i>Orders</button>
    <button class="d-item" data-tab="saved" data-close><i class="sym" data-s="heart"></i>Saved</button>
    <button class="d-item" data-tab="settings" data-close><i class="sym" data-s="gear"></i>Settings</button>
  </div></div>
</div>
<div data-pane="orders" hidden>
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-open="menu-orders" aria-label="Menu"><i class="sym" data-s="line.3.horizontal"></i></button></div><div class="title"></div><div class="trail"></div></div><div class="large">Orders</div></div>
  <div class="vstack" style="padding-top:150px"><span>Orders</span></div>
  <div class="ios-layer drawer" data-layer="menu-orders"><div class="ios-drawer">
    <button class="d-item" data-tab="home" data-close><i class="sym" data-s="house"></i>Home</button>
    <button class="d-item on" data-tab="orders" data-close><i class="sym" data-s="shippingbox"></i>Orders</button>
    <button class="d-item" data-tab="saved" data-close><i class="sym" data-s="heart"></i>Saved</button>
    <button class="d-item" data-tab="settings" data-close><i class="sym" data-s="gear"></i>Settings</button>
  </div></div>
</div>
<div data-pane="saved" hidden>
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-open="menu-saved" aria-label="Menu"><i class="sym" data-s="line.3.horizontal"></i></button></div><div class="title"></div><div class="trail"></div></div><div class="large">Saved</div></div>
  <div class="vstack" style="padding-top:150px"><span>Saved</span></div>
  <div class="ios-layer drawer" data-layer="menu-saved"><div class="ios-drawer">
    <button class="d-item" data-tab="home" data-close><i class="sym" data-s="house"></i>Home</button>
    <button class="d-item" data-tab="orders" data-close><i class="sym" data-s="shippingbox"></i>Orders</button>
    <button class="d-item on" data-tab="saved" data-close><i class="sym" data-s="heart"></i>Saved</button>
    <button class="d-item" data-tab="settings" data-close><i class="sym" data-s="gear"></i>Settings</button>
  </div></div>
</div>
<div data-pane="settings" hidden>
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-open="menu-settings" aria-label="Menu"><i class="sym" data-s="line.3.horizontal"></i></button></div><div class="title"></div><div class="trail"></div></div><div class="large">Settings</div></div>
  <div class="vstack" style="padding-top:150px"><span>Settings</span></div>
  <div class="ios-layer drawer" data-layer="menu-settings"><div class="ios-drawer">
    <button class="d-item" data-tab="home" data-close><i class="sym" data-s="house"></i>Home</button>
    <button class="d-item" data-tab="orders" data-close><i class="sym" data-s="shippingbox"></i>Orders</button>
    <button class="d-item" data-tab="saved" data-close><i class="sym" data-s="heart"></i>Saved</button>
    <button class="d-item on" data-tab="settings" data-close><i class="sym" data-s="gear"></i>Settings</button>
  </div></div>
</div>`,
      caption: "Tap the menu button to slide the drawer in. Pick a section to change the screen and close the drawer, or tap the dark scrim to close it without a change."
    },
    { t: "rn", title: "State instead of a navigator", text: "In React Navigation the drawer is a **navigator**: each item is a route, and the navigator keeps the state for you. In this SwiftUI version the drawer is only **state**. `isOpen` says if the panel is visible, and `screen` says which content to show. Changing `screen` swaps the view, like switching tabs. Nothing is pushed, so there is no back button between drawer sections. A React Navigation drawer behaves the same way." },

    { t: "h", text: "Opening and closing with a drag" },
    { t: "p", text: "People expect to drag a drawer open and closed. A `DragGesture` reports how far the finger moved in `value.translation`. While the finger moves, you add that distance to the panel's position. When the finger lifts, you decide: open or closed? `value.predictedEndTranslation` tells you where a quick flick would end, so a short, fast swipe also works.\n\nIn React Native you would use `Gesture.Pan()` from react-native-gesture-handler and a Reanimated shared value. In SwiftUI the gesture writes to `@State`, and the views follow it. See [Animations & gestures](#animations) for more about gestures." },
    {
      t: "code",
      file: "SwipeDrawer.swift",
      check: "ios",
      code: `struct SwipeDrawer: View {
    @State private var isOpen = false
    @State private var dragX: CGFloat = 0
    private let width: CGFloat = 290

    // Where the panel is: -width when closed, 0 when open
    private var panelX: CGFloat {
        let start = isOpen ? 0 : -width
        return min(0, max(-width, start + dragX))
    }

    // 0 when closed, 1 when open. The scrim follows the finger.
    private var progress: Double {
        Double(1 + panelX / width)
    }

    private var drag: some Gesture {
        DragGesture()
            .onChanged { value in
                dragX = value.translation.width
            }
            .onEnded { value in
                let start = isOpen ? 0 : -width
                let end = start + value.predictedEndTranslation.width
                withAnimation(.snappy) {
                    isOpen = end > -width / 2
                    dragX = 0
                }
            }
    }

    var body: some View {
        ZStack(alignment: .leading) {
            NavigationStack {
                List(1...20, id: \\.self) { number in
                    Text("Order #\\(1000 + number)")
                }
                .navigationTitle("Orders")
            }

            Color.black
                .opacity(0.3 * progress)
                .ignoresSafeArea()
                .allowsHitTesting(isOpen)
                .onTapGesture {
                    withAnimation(.snappy) { isOpen = false }
                }
                .gesture(drag)

            // A thin strip on the left edge catches the swipe that opens it
            if !isOpen {
                Color.clear
                    .frame(width: 20)
                    .contentShape(.rect)
                    .gesture(drag)
            }

            VStack(alignment: .leading, spacing: 20) {
                Label("Home", systemImage: "house")
                Label("Orders", systemImage: "shippingbox")
                Label("Settings", systemImage: "gear")
                Spacer()
            }
            .padding(24)
            .padding(.top, 40)
            .frame(width: width, alignment: .leading)
            .frame(maxHeight: .infinity)
            .background(.background)
            .offset(x: panelX)
            .gesture(drag)
        }
    }
}

#Preview {
    SwipeDrawer()
}`,
      note: "`panelX` is a **computed property**: it has no stored value and is worked out again each time SwiftUI draws the view. `min` and `max` keep the panel between fully closed and fully open, even if the finger moves further."
    },
    { t: "warn", title: "The edge strip blocks swipe-back", text: "A swipe from the left edge is also the back gesture of `NavigationStack`. If the strip is there on a pushed screen, the user can no longer swipe back. Show the strip only on the root screen, for example `if !isOpen && path.isEmpty`. Many apps open the drawer only with the menu button, which avoids the problem." },

    { t: "h", text: "Sharing drawer state with an @Observable router" },
    { t: "p", text: "With React Navigation, any screen inside the drawer can open it with `navigation.dispatch(DrawerActions.openDrawer())`. In SwiftUI, a child view deep in the tree cannot reach the `@State` of the root view. Move the drawer state into a small `@Observable` class, put it in the environment, and read it in any screen.\n\nThis version also shows a second way to animate the panel. Instead of an offset, the panel and the scrim are inside an `if`, and `.transition` says how they come in and go out." },
    {
      t: "compare",
      title: "Open the drawer from any screen",
      rnFile: "app/orders.tsx",
      swiftFile: "AppRoot.swift",
      rn: `// app/orders.tsx (a screen inside the Drawer)
import { router, useNavigation } from "expo-router";
import { DrawerActions } from "@react-navigation/native";

export default function Orders() {
  const navigation = useNavigation();

  return (
    <View style={styles.screen}>
      <Button
        title="Open menu"
        onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
      />
      <Button
        title="Go to Settings"
        onPress={() => router.navigate("/settings")}
      />
    </View>
  );
}`,
      swift: `enum AppScreen: String, CaseIterable {
    case home = "Home"
    case orders = "Orders"
    case settings = "Settings"
}

@Observable
final class AppRouter {
    var screen: AppScreen = .orders
    var isDrawerOpen = false

    func show(_ screen: AppScreen) {
        self.screen = screen
        isDrawerOpen = false
    }
}

struct AppRoot: View {
    @State private var router = AppRouter()

    var body: some View {
        ZStack(alignment: .leading) {
            NavigationStack {
                switch router.screen {
                case .home: Text("Home").navigationTitle("Home")
                case .orders: OrdersScreen()
                case .settings: Text("Settings").navigationTitle("Settings")
                }
            }
            .accessibilityHidden(router.isDrawerOpen)

            if router.isDrawerOpen {
                Color.black.opacity(0.3)
                    .ignoresSafeArea()
                    .onTapGesture {
                        withAnimation(.snappy) { router.isDrawerOpen = false }
                    }
                    .transition(.opacity)
                    .zIndex(1)

                List(AppScreen.allCases, id: \\.self) { item in
                    Button(item.rawValue) {
                        withAnimation(.snappy) { router.show(item) }
                    }
                }
                .frame(width: 290)
                .transition(.move(edge: .leading))
                .zIndex(2)
                .accessibilityAction(.escape) {
                    withAnimation(.snappy) { router.isDrawerOpen = false }
                }
            }
        }
        .environment(router)
    }
}

struct OrdersScreen: View {
    @Environment(AppRouter.self) private var router

    var body: some View {
        VStack(spacing: 16) {
            Button("Open menu") {
                withAnimation(.snappy) { router.isDrawerOpen = true }
            }
            Button("Go to Settings") {
                withAnimation(.snappy) { router.show(.settings) }
            }
        }
        .navigationTitle("Orders")
    }
}

#Preview {
    AppRoot()
}`,
      check: "ios",
      note: "`.zIndex` keeps the scrim and the panel in front while they animate out. Without it, a view that is leaving a `ZStack` can be drawn behind the others, and you do not see its exit animation."
    },
    { t: "tip", title: "Make the drawer work with VoiceOver", text: "While the drawer is open, `.accessibilityHidden(true)` on the screen behind it stops VoiceOver from reading content the user cannot see. `.accessibilityAction(.escape)` lets VoiceOver users close the drawer with the standard \"escape\" gesture: a two-finger scrub, like drawing a Z. React Navigation does some of this for you. With a custom drawer it is your job." },

    { t: "h", text: "NavigationSplitView: the native sidebar for iPad and Mac" },
    { t: "p", text: "On iPad and Mac, a sidebar is the native way to show many sections. SwiftUI has `NavigationSplitView` for this. It shows two (or three) columns side by side: a sidebar list and a detail view.\n\nOn iPhone, the same code collapses into a stack. The sidebar list is the first screen, and picking a row pushes the detail with a back button. You get the right layout on every device from one view.\n\nReact Native has no direct match. The closest is a permanent drawer (`drawerType: \"permanent\"`) on tablets." },
    {
      t: "compare",
      title: "One sidebar for iPhone, iPad and Mac",
      rnFile: "app/_layout.tsx",
      swiftFile: "ShopSplitView.swift",
      rn: `// app/_layout.tsx
import { useWindowDimensions } from "react-native";
import { Drawer } from "expo-router/drawer";

export default function RootLayout() {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  return (
    <Drawer screenOptions={{ drawerType: isTablet ? "permanent" : "front" }}>
      <Drawer.Screen name="index" options={{ title: "Home" }} />
      <Drawer.Screen name="orders" options={{ title: "Orders" }} />
      <Drawer.Screen name="saved" options={{ title: "Saved" }} />
      <Drawer.Screen name="settings" options={{ title: "Settings" }} />
    </Drawer>
  );
}`,
      swift: `enum Folder: String, CaseIterable, Identifiable {
    case home = "Home"
    case orders = "Orders"
    case saved = "Saved"
    case settings = "Settings"

    var id: Self { self }

    var icon: String {
        switch self {
        case .home: "house"
        case .orders: "shippingbox"
        case .saved: "heart"
        case .settings: "gear"
        }
    }
}

struct ShopSplitView: View {
    @State private var selection: Folder?

    var body: some View {
        NavigationSplitView {
            List(Folder.allCases, selection: $selection) { folder in
                Label(folder.rawValue, systemImage: folder.icon)
            }
            .navigationTitle("Shop")
        } detail: {
            if let selection {
                Text(selection.rawValue)
                    .navigationTitle(selection.rawValue)
            } else {
                ContentUnavailableView("Pick a section", systemImage: "sidebar.left")
            }
        }
    }
}

#Preview {
    ShopSplitView()
}`,
      check: "ios",
      note: "`List(selection:)` writes the tapped row into `selection`. The `detail` closure reads it. On iPad the detail shows the placeholder until the user picks a row."
    },
    {
      t: "preview",
      height: 560,
      html: `<div class="ios-screen" data-screen="sidebar">
  <div class="ios-nav"><div class="large">Shop</div></div>
  <div class="ios-list">
    <div class="ios-group">
      <button class="ios-row" data-go="d-home"><span class="label"><span class="ios-label"><i class="sym" data-s="house"></i>Home</span></span><i class="sym chev" data-s="chevron.right"></i></button>
      <button class="ios-row" data-go="d-orders"><span class="label"><span class="ios-label"><i class="sym" data-s="shippingbox"></i>Orders</span></span><i class="sym chev" data-s="chevron.right"></i></button>
      <button class="ios-row" data-go="d-saved"><span class="label"><span class="ios-label"><i class="sym" data-s="heart"></i>Saved</span></span><i class="sym chev" data-s="chevron.right"></i></button>
      <button class="ios-row" data-go="d-settings"><span class="label"><span class="ios-label"><i class="sym" data-s="gear"></i>Settings</span></span><i class="sym chev" data-s="chevron.right"></i></button>
    </div>
  </div>
</div>
<div class="ios-screen" data-screen="d-home">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title"></div><div class="trail"></div></div><div class="large">Home</div></div>
  <div class="vstack" style="padding-top:140px"><span>Home</span></div>
</div>
<div class="ios-screen" data-screen="d-orders">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title"></div><div class="trail"></div></div><div class="large">Orders</div></div>
  <div class="vstack" style="padding-top:140px"><span>Orders</span></div>
</div>
<div class="ios-screen" data-screen="d-saved">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title"></div><div class="trail"></div></div><div class="large">Saved</div></div>
  <div class="vstack" style="padding-top:140px"><span>Saved</span></div>
</div>
<div class="ios-screen" data-screen="d-settings">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title"></div><div class="trail"></div></div><div class="large">Settings</div></div>
  <div class="vstack" style="padding-top:140px"><span>Settings</span></div>
</div>`,
      caption: "This is `ShopSplitView` on iPhone. The sidebar becomes the first screen of a stack. Tap a row to push its detail. On iPad the same code shows the list and the detail side by side."
    },

    { t: "h", text: "When to choose tabs instead" },
    { t: "p", text: "Choose tabs when the app has a few main sections that people use often. Choose a custom drawer only when you have a strong reason. A drawer costs you work: you write the gesture, the animation, the accessibility and the iPad layout yourself. iPhone users may also not find the menu button.\n\nIf you want tabs on iPhone **and** a sidebar on iPad, you do not need two layouts. Add `.tabViewStyle(.sidebarAdaptable)` (iOS 18+) to a `TabView`. On iPhone it stays a normal tab bar. On iPad the user can switch the tabs into a sidebar." },
    {
      t: "code",
      file: "ShopTabs.swift",
      check: "ios",
      code: `struct ShopTabs: View {
    var body: some View {
        TabView {
            Tab("Home", systemImage: "house") {
                NavigationStack { Text("Home").navigationTitle("Home") }
            }
            Tab("Orders", systemImage: "shippingbox") {
                NavigationStack { Text("Orders").navigationTitle("Orders") }
            }
            Tab("Saved", systemImage: "heart") {
                NavigationStack { Text("Saved").navigationTitle("Saved") }
            }
            Tab("Settings", systemImage: "gear") {
                NavigationStack { Text("Settings").navigationTitle("Settings") }
            }
        }
        .tabViewStyle(.sidebarAdaptable)
    }
}

#Preview {
    ShopTabs()
}`,
      note: "These are the same four sections as the drawer above. On iPhone they are always one tap away."
    },
    { t: "warn", title: "An Android drawer may not fit iPhone", text: "A side drawer with a menu button is common on Android. On iPhone, people expect a tab bar for the main sections. If you port an Expo app that has a drawer, try the same sections as tabs first, and show both versions to a few users." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`<Drawer>` from `expo-router/drawer`", "no built-in view", "Build it with `ZStack`, `.offset` and a scrim, or use `TabView` / `NavigationSplitView`."],
        ["`<Drawer.Screen name=\"orders\">`", "a case in an enum, plus a `switch`", "The `switch` shows the view for the selected case."],
        ["`drawerLabel` / `drawerIcon`", "`Label(\"Orders\", systemImage: \"shippingbox\")`", ""],
        ["`DrawerActions.openDrawer()`", "`withAnimation { router.isDrawerOpen = true }`", "Keep the state in an `@Observable` class in the environment."],
        ["`closeDrawer()` / `toggleDrawer()`", "`isOpen = false` / `isOpen.toggle()`", "Inside `withAnimation`."],
        ["`useDrawerStatus()`", "read `router.isDrawerOpen`", "Views that read it redraw when it changes."],
        ["`swipeEnabled` / `swipeEdgeWidth`", "the edge strip with `DragGesture`, `.frame(width: 20)`", "Remove the strip on pushed screens."],
        ["`overlayColor`", "`Color.black.opacity(0.3)`", "The scrim."],
        ["`drawerStyle: { width: 290 }`", "`.frame(width: 290)`", ""],
        ["`drawerPosition: \"right\"`", "`ZStack(alignment: .trailing)` and a positive offset", ""],
        ["`drawerType: \"permanent\"`", "`NavigationSplitView`", "A real sidebar on iPad and Mac, a stack on iPhone."],
        ["`headerLeft` menu button", "`ToolbarItem(placement: .topBarLeading)`", "`Button(\"Menu\", systemImage: \"line.3.horizontal\")`"]
      ]
    },

    {
      t: "exercise",
      title: "A drawer on the right side",
      prompt: "Make a `RightMenuDemo` view. A trailing toolbar button **Menu** opens a 260-point wide panel that slides in from the **right** edge. The panel shows three `Label`s: Profile, Orders and Help. A dark scrim covers the screen while it is open, and tapping the scrim closes it. Use `withAnimation`.",
      hint: "Use `ZStack(alignment: .trailing)`. When closed, move the panel to the right with `.offset(x: isOpen ? 0 : 260)`. The scrim is `Color.black.opacity(isOpen ? 0.3 : 0)` with `.allowsHitTesting(isOpen)`.",
      solution: `struct RightMenuDemo: View {
    @State private var isOpen = false
    private let width: CGFloat = 260

    var body: some View {
        ZStack(alignment: .trailing) {
            NavigationStack {
                Text("Home")
                    .navigationTitle("Home")
                    .toolbar {
                        ToolbarItem(placement: .topBarTrailing) {
                            Button("Menu", systemImage: "line.3.horizontal") {
                                withAnimation(.snappy) { isOpen = true }
                            }
                        }
                    }
            }

            Color.black
                .opacity(isOpen ? 0.3 : 0)
                .ignoresSafeArea()
                .allowsHitTesting(isOpen)
                .onTapGesture {
                    withAnimation(.snappy) { isOpen = false }
                }

            VStack(alignment: .leading, spacing: 20) {
                Label("Profile", systemImage: "person")
                Label("Orders", systemImage: "shippingbox")
                Label("Help", systemImage: "questionmark.circle")
                Spacer()
            }
            .padding(24)
            .padding(.top, 40)
            .frame(width: width, alignment: .leading)
            .frame(maxHeight: .infinity)
            .background(.background)
            .offset(x: isOpen ? 0 : width)
        }
    }
}

#Preview {
    RightMenuDemo()
}`,
      check: "ios",
      explain: "Only three things change for the right side: the `ZStack` alignment, the sign of the offset, and the toolbar placement. The scrim and the animation are the same as on the left."
    },
    {
      t: "quiz",
      q: "What do Apple's Human Interface Guidelines recommend for the main sections of an iPhone app?",
      options: ["A tab bar", "A side drawer with a menu button", "A segmented control in the navigation bar", "A floating action button"],
      answer: 0,
      why: "A tab bar keeps the main sections visible and one tap away. That is why SwiftUI has `TabView` but no drawer view for iPhone."
    },
    {
      t: "quiz",
      q: "In the custom drawer, what does `.offset(x: isOpen ? 0 : -width)` do?",
      options: [
        "It moves the panel off screen to the left while closed, and `withAnimation` makes it slide",
        "It changes the width of the panel",
        "It hides the panel from VoiceOver",
        "It adds the swipe gesture"
      ],
      answer: 0,
      why: "An offset moves a view without changing its size or layout. Changing `isOpen` inside `withAnimation` animates the offset, so the panel slides in and out."
    }
  ]
});

GUIDE.add({
  id: "deep-links",
  section: "navigation",
  order: 4,
  title: "Deep links",
  navTitle: "Deep links",
  rn: ["scheme", "app.json", "expo-linking", "Linking.openURL", "Linking.parse", "associatedDomains", "npx uri-scheme"],
  swift: ["onOpenURL", "URL", "URLComponents", "URL Types", "Associated Domains", "openURL", "Link"],
  summary: "expo-router turns every file into a URL for you. In SwiftUI you register a URL scheme in Xcode, read incoming links in `.onOpenURL`, and turn them into a navigation path. Universal links arrive in the same place.",
  minutes: 16,
  blocks: [
    { t: "h", text: "How deep links work in each world" },
    { t: "p", text: "A **deep link** is a URL that opens your app on one specific screen, for example `myapp://orders/1042`. In expo-router this is automatic. You set a `scheme` in `app.json`, and every file in `app/` already has a URL. When iOS opens `myapp://orders/1042`, expo-router finds `app/orders/[id].tsx` and pushes it.\n\nSwiftUI has no file routes, so nothing is automatic. You do two jobs yourself:" },
    { t: "steps", items: [
      "**Register the scheme** in the Xcode target, so iOS knows that `myapp://` links belong to your app.",
      "**Handle the URL** with `.onOpenURL`. You read the URL, turn it into navigation values, and set the path of your `NavigationStack`."
    ] },
    { t: "p", text: "Step 2 is plain Swift code that you can read and test. The same handler also receives **universal links**, which are normal `https://` links to your website." },

    { t: "h", text: "Registering a custom URL scheme" },
    { t: "p", text: "In Expo, the `scheme` in `app.json` becomes an entry in the app's `Info.plist` when you build. `Info.plist` is the settings file that iOS reads for every app. In Xcode you add the same entry with the target settings:" },
    { t: "steps", items: [
      "Select the project in the Project navigator, then select your app **target**.",
      "Open the **Info** tab and find **URL Types** near the bottom.",
      "Click **+**. Set **Identifier** to your bundle ID (for example `com.example.shop`) and **URL Schemes** to `myapp`."
    ] },
    { t: "code", lang: "json", file: "app.json (Expo)", code: `{
  "expo": {
    "scheme": "myapp"
  }
}` },
    { t: "code", lang: "xml", file: "Info.plist (what Xcode writes for you)", code: `<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleTypeRole</key>
    <string>Editor</string>
    <key>CFBundleURLName</key>
    <string>com.example.shop</string>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>myapp</string>
    </array>
  </dict>
</array>` },
    { t: "tip", title: "Pick a specific scheme", text: "Any app can register any scheme. If two apps use the same one, iOS does not say which app opens. Use a specific name like `myshopapp`, not `app` or `shop`. For links that only your app can open, use universal links (see below)." },

    { t: "h", text: "Handling the URL with .onOpenURL" },
    { t: "p", text: "`.onOpenURL { url in ... }` is a modifier. Put it on the root view inside `WindowGroup`. iOS calls it with the full `URL` each time a link opens your app.\n\nA good pattern is to keep the parsing in your `Router` class from the [Stack navigation](#stack) page. The router reads the URL and **sets the whole path**. Setting the path (instead of appending to it) means the user always lands on the same screen, with the right screens under it for the back button." },
    {
      t: "compare",
      title: "A link that opens an order",
      rnFile: "app/orders/[id].tsx",
      swiftFile: "ShopApp.swift",
      rn: `// app.json: { "expo": { "scheme": "myapp" } }

// app/orders/[id].tsx is opened by myapp://orders/1042
import { useLocalSearchParams } from "expo-router";

export default function OrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <OrderDetail id={Number(id)} />;
}

// app/settings.tsx is opened by myapp://settings

// expo-router reads the URL, finds the file and pushes it.
// You write no linking code.`,
      swift: `enum Route: Hashable {
    case order(id: Int)
    case settings
}

@Observable
final class Router {
    var path: [Route] = []

    func open(_ url: URL) {
        // myapp://orders/1042 has the host "orders" and the path "/1042"
        guard url.scheme == "myapp" else { return }
        let parts = url.pathComponents.filter { $0 != "/" }

        switch url.host() {
        case "orders":
            if let first = parts.first, let id = Int(first) {
                path = [.order(id: id)]
            } else {
                path = []
            }
        case "settings":
            path = [.settings]
        default:
            break   // an unknown link: stay where you are
        }
    }
}

@main
struct ShopApp: App {
    @State private var router = Router()

    var body: some Scene {
        WindowGroup {
            NavigationStack(path: $router.path) {
                List {
                    NavigationLink("Order #1042", value: Route.order(id: 1042))
                    NavigationLink("Order #1043", value: Route.order(id: 1043))
                }
                .navigationTitle("Orders")
                .navigationDestination(for: Route.self) { route in
                    switch route {
                    case .order(let id):
                        Text("Your order has shipped.")
                            .navigationTitle("Order #\\(id)")
                            .navigationBarTitleDisplayMode(.inline)
                    case .settings:
                        Text("Settings")
                    }
                }
            }
            .onOpenURL { url in
                router.open(url)
            }
        }
    }
}`,
      check: "ios",
      note: "`.onOpenURL` runs when the app is already open, and also when the link starts the app. You do not need a separate `getInitialURL` step."
    },
    {
      t: "preview",
      height: 560,
      html: `<div class="ios-screen" data-screen="list">
  <div class="ios-nav"><div class="large">Orders</div></div>
  <div class="ios-list">
    <div class="ios-group">
      <button class="ios-row" data-go="o1042"><span class="label">Order #1042</span><i class="sym chev" data-s="chevron.right"></i></button>
      <button class="ios-row" data-go="o1043"><span class="label">Order #1043</span><i class="sym chev" data-s="chevron.right"></i></button>
    </div>
  </div>
</div>
<div class="ios-screen" data-screen="o1042">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title">Order #1042</div><div class="trail"></div></div></div>
  <div class="vstack" style="padding-top:150px"><span>Your order has shipped.</span></div>
</div>
<div class="ios-screen" data-screen="o1043">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="glass-btn" data-go="back" aria-label="Back"><i class="sym" data-s="chevron.left"></i></button></div><div class="title">Order #1043</div><div class="trail"></div></div></div>
  <div class="vstack" style="padding-top:150px"><span>Your order has shipped.</span></div>
</div>
<div class="ios-layer cover open" data-layer="note">
  <div class="ios-cover">
    <div class="ios-nav"><div class="large">Note</div></div>
    <div class="vstack leading pad-h" style="--gap:12px">
      <span class="t-body">The desk lamp has shipped. Track it here:</span>
      <button class="ios-btn" data-close data-go="o1042">myapp://orders/1042</button>
    </div>
  </div>
</div>`,
      caption: "This starts in a note in another app. Tap the link. iOS opens your app, `.onOpenURL` receives the URL, and the router sets the path to the order. Tap the back button: the order list is under it."
    },
    { t: "rn", title: "Universal links arrive as a URL too", text: "UIKit apps receive universal links as an `NSUserActivity`, so some tutorials use `.onContinueUserActivity(NSUserActivityTypeBrowsingWeb)`. A SwiftUI app receives universal links directly in `.onOpenURL`, as a `URL`. One handler covers both kinds of link." },

    { t: "h", text: "Parsing the URL safely" },
    { t: "p", text: "Custom-scheme URLs have a trap. In `myapp://orders/1042`, the word `orders` is the **host**, not part of the path. The path is only `/1042`. In `https://example.com/orders/1042`, the host is `example.com` and the path is `/orders/1042`.\n\nA good parser first puts both forms into the same list of parts, then reads that list. Keep the parser a plain function. Then you can test it without running the app, like the code below does. `URLComponents` reads the query string and decodes `%20` into a space." },
    {
      t: "code",
      file: "DeepLinkParser.swift",
      check: "run",
      code: `import Foundation

enum Route: Hashable {
    case order(id: Int)
    case search(query: String)
    case settings
}

/// Turns a link into a navigation path.
/// Returns nil when the app does not know the link.
func path(for url: URL) -> [Route]? {
    var parts = url.pathComponents.filter { $0 != "/" }

    switch url.scheme {
    case "myapp":
        // In myapp://orders/1042 the first word is the host.
        if let host = url.host() {
            parts.insert(host, at: 0)
        }
    case "https":
        guard url.host() == "example.com" else { return nil }
    default:
        return nil
    }

    switch parts.first {
    case nil:
        return []                                   // the root screen
    case "orders":
        guard parts.count > 1 else { return [] }    // the order list is the root
        guard let id = Int(parts[1]) else { return nil }
        return [.order(id: id)]
    case "search":
        let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems
        let query = items?.first { $0.name == "q" }?.value ?? ""
        return [.search(query: query)]
    case "settings":
        return [.settings]
    default:
        return nil
    }
}

func show(_ link: String) {
    guard let url = URL(string: link), let routes = path(for: url) else {
        print("\\(link) -> not handled")
        return
    }
    let text = routes.isEmpty ? "root" : routes.map { "\\($0)" }.joined(separator: ", ")
    print("\\(link) -> \\(text)")
}

show("myapp://orders/1042")
show("myapp://orders")
show("https://example.com/orders/1042")
show("myapp://search?q=desk%20lamp")
show("myapp://settings")
show("myapp://orders/abc")
show("https://other.example/orders/1")`,
      output: `myapp://orders/1042 -> order(id: 1042)
myapp://orders -> root
https://example.com/orders/1042 -> order(id: 1042)
myapp://search?q=desk%20lamp -> search(query: "desk lamp")
myapp://settings -> settings
myapp://orders/abc -> not handled
https://other.example/orders/1 -> not handled`,
      note: "In the app, `.onOpenURL` calls `path(for:)` and, if the result is not `nil`, assigns it to `router.path`."
    },
    { t: "warn", title: "Never trust a deep link", text: "Any app or website can open `myapp://` with any text after it. Check every part: unknown hosts return `nil`, and `Int(\"abc\")` is `nil`, so a bad ID does not crash the app. Do not let a link skip a sign-in screen, and do not let a link confirm a payment or a delete without asking the user." },

    { t: "h", text: "Universal links: normal https links" },
    { t: "p", text: "A **universal link** is a normal `https://` link, for example `https://example.com/orders/1042`. If your app is installed, iOS opens the app. If it is not installed, the link opens the website in Safari. Only the owner of the domain can connect it to an app, so no other app can take these links.\n\nThis is an iOS feature, so the setup is the same as in Expo. Only the place where you write the settings is different:" },
    { t: "steps", items: [
      "In Xcode, select your target, open **Signing & Capabilities**, click **+ Capability** and add **Associated Domains**. In Expo this is `ios.associatedDomains` in `app.json`.",
      "Add the entry `applinks:example.com`. Write your own domain, with no `https://`.",
      "On your website, serve a JSON file at `https://example.com/.well-known/apple-app-site-association`. The file name has no `.json` extension, and the file must be served over HTTPS.",
      "Handle the link in the same `.onOpenURL`. The parser above already accepts `https://example.com/...` links."
    ] },
    { t: "code", lang: "json", file: "apple-app-site-association", code: `{
  "applinks": {
    "details": [
      {
        "appIDs": ["ABCDE12345.com.example.shop"],
        "components": [
          { "/": "/orders/*", "comment": "Order pages open in the app" }
        ]
      }
    ]
  }
}`, note: "`ABCDE12345` stands for your Team ID from your Apple Developer account, and `com.example.shop` for your bundle ID. `components` lists the paths that open the app. Other paths stay on the website." },
    { t: "p", text: "The Associated Domains capability needs a paid Apple Developer Program membership. Custom schemes work without one." },

    { t: "h", text: "Testing deep links" },
    { t: "p", text: "You do not need a second app to test. The `simctl` tool sends a URL to the simulator, as if the user had tapped a link. `booted` means the simulator that is running now. Run your app from Xcode once first, so it is installed." },
    { t: "code", lang: "bash", file: "Terminal", code: `# Open a custom-scheme link in the booted simulator
xcrun simctl openurl booted "myapp://orders/1042"

# Always use quotes: in zsh, ? and & are special characters
xcrun simctl openurl booted "myapp://search?q=desk%20lamp"

# The Expo way, from your Expo project folder
npx uri-scheme open "myapp://orders/1042" --ios` },
    { t: "list", items: [
      "Set a breakpoint or a `print(url)` inside `.onOpenURL` to see exactly what arrives.",
      "Universal links do not open the app when you type them into Safari's address bar. Paste the link into a note or a message and tap it.",
      "iOS checks the `apple-app-site-association` file from your live domain, so universal links only work after the file is online."
    ] },

    { t: "h", text: "Opening other apps and websites" },
    { t: "p", text: "`Linking.openURL(url)` opens a website, the mail app, the phone app or another app. SwiftUI has two tools for this:" },
    { t: "list", items: [
      "The `Link` view: a button that opens a URL when tapped. Use it when the link is visible text.",
      "The `openURL` action from `@Environment(\\.openURL)`: you call it from code, for example after a check, like `Linking.openURL`."
    ] },
    {
      t: "compare",
      title: "An About screen with links",
      rnFile: "app/about.tsx",
      swiftFile: "AboutView.swift",
      rn: `import * as Linking from "expo-linking";

export default function About() {
  return (
    <View style={styles.list}>
      <Pressable onPress={() => Linking.openURL("https://example.com/terms")}>
        <Text style={styles.link}>Terms of Service</Text>
      </Pressable>
      <Pressable onPress={() => Linking.openURL("mailto:help@example.com")}>
        <Text style={styles.link}>Email Support</Text>
      </Pressable>
      <Pressable onPress={() => Linking.openSettings()}>
        <Text style={styles.link}>Open Settings</Text>
      </Pressable>
    </View>
  );
}`,
      swift: `struct AboutView: View {
    @Environment(\\.openURL) private var openURL

    var body: some View {
        Form {
            Section {
                Link("Terms of Service",
                     destination: URL(string: "https://example.com/terms")!)
                Link("Email Support",
                     destination: URL(string: "mailto:help@example.com")!)
            }
            Section {
                Button("Open Settings") {
                    if let url = URL(string: UIApplication.openSettingsURLString) {
                        openURL(url)
                    }
                }
            }
        }
        .navigationTitle("About")
    }
}

#Preview {
    NavigationStack {
        AboutView()
    }
}`,
      check: "ios",
      note: "`UIApplication.openSettingsURLString` opens your app's own page in the Settings app, like `Linking.openSettings()`. The force unwrap `!` is safe here because the URL strings are fixed and valid."
    },
    {
      t: "preview",
      height: 460,
      html: `<div class="ios-nav"><div class="large">About</div></div>
<div class="ios-list">
  <div class="ios-group">
    <button class="ios-row action">Terms of Service</button>
    <button class="ios-row action">Email Support</button>
  </div>
  <div class="ios-group" style="margin-top:24px">
    <button class="ios-row action">Open Settings</button>
  </div>
</div>`,
      caption: "`Link` and `Button` rows in a `Form` use the tint colour. In the app, the rows open Safari, the mail app and the Settings app."
    },
    { t: "tip", title: "Links inside text", text: "`Text` understands Markdown links in a string literal: `Text(\"Read our [terms](https://example.com/terms).\")` draws a tappable link inside the sentence. It opens with the same `openURL` action." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`scheme` in `app.json`", "**URL Types** in the target's Info tab", "Saved as `CFBundleURLTypes` in `Info.plist`."],
        ["automatic linking to `app/` files", "`.onOpenURL { url in router.open(url) }`", "You write the parser and set the path."],
        ["`useLocalSearchParams()` from a link", "`url.host()`, `url.pathComponents`", "For `myapp://orders/1042`, the host is `orders`."],
        ["`Linking.parse(url).queryParams`", "`URLComponents(url:resolvingAgainstBaseURL:)?.queryItems`", "Values are decoded for you."],
        ["`Linking.useURL()` / `addEventListener(\"url\")`", "`.onOpenURL`", ""],
        ["`Linking.getInitialURL()`", "`.onOpenURL`", "It also runs when a link starts the app."],
        ["`ios.associatedDomains`", "**Associated Domains** capability: `applinks:example.com`", "Needs the AASA file on your domain."],
        ["`Linking.openURL(url)`", "`openURL(url)` or `Link(\"Title\", destination: url)`", "`openURL` comes from `@Environment(\\.openURL)`."],
        ["`Linking.openSettings()`", "`openURL(URL(string: UIApplication.openSettingsURLString)!)`", ""],
        ["`Linking.canOpenURL(url)`", "`UIApplication.shared.canOpenURL(url)`", "Other apps' schemes must be listed in `LSApplicationQueriesSchemes`."],
        ["`npx uri-scheme open \"myapp://...\" --ios`", "`xcrun simctl openurl booted \"myapp://...\"`", "Quote the URL in zsh."]
      ]
    },

    {
      t: "exercise",
      title: "Parse profile and help links",
      prompt: "Write a function `screen(for url: URL) -> Screen?` for a `myapp` scheme. `myapp://profile/ada` returns `.profile(name: \"ada\")`. `myapp://help` returns `.help`. `myapp://profile` with no name, and any other scheme, return `nil`. Test it with the four links in the expected output.",
      hint: "Check `url.scheme` first. Then `switch url.host()`. The name is the first item of `url.pathComponents` after you remove `\"/\"`.",
      solution: `import Foundation

enum Screen {
    case profile(name: String)
    case help
}

func screen(for url: URL) -> Screen? {
    guard url.scheme == "myapp" else { return nil }
    let parts = url.pathComponents.filter { $0 != "/" }

    switch url.host() {
    case "profile":
        guard let name = parts.first else { return nil }
        return .profile(name: name)
    case "help":
        return .help
    default:
        return nil
    }
}

for link in ["myapp://profile/ada", "myapp://help", "myapp://profile", "other://help"] {
    if let found = screen(for: URL(string: link)!) {
        print("\\(link) -> \\(found)")
    } else {
        print("\\(link) -> nil")
    }
}`,
      check: "run",
      output: `myapp://profile/ada -> profile(name: "ada")
myapp://help -> help
myapp://profile -> nil
other://help -> nil`,
      explain: "`guard let name = parts.first` handles the link with no name. Because the parser is a plain function, you can test every link in a second, without the simulator."
    },
    {
      t: "quiz",
      q: "For the link `myapp://orders/1042`, what does `url.host()` return?",
      options: ["`\"orders\"`", "`\"myapp\"`", "`\"/orders/1042\"`", "`nil`"],
      answer: 0,
      why: "In a custom-scheme URL, the first word after `://` is the host. The path is only `/1042`. For `https://example.com/orders/1042` the host is `example.com`."
    },
    {
      t: "quiz",
      q: "Where does a SwiftUI app receive a universal link like `https://example.com/orders/1042`?",
      options: ["In `.onOpenURL`, as a `URL`", "Only in an app delegate", "In `useLocalSearchParams`", "Universal links cannot open a SwiftUI app"],
      answer: 0,
      why: "SwiftUI passes universal links to `.onOpenURL`, the same handler as custom-scheme links. You need the Associated Domains capability and the AASA file for iOS to send them."
    }
  ]
});

GUIDE.add({
  id: "networking",
  section: "device",
  order: 1,
  title: "fetch → URLSession",
  navTitle: "fetch → URLSession",
  rn: ["fetch", "res.json()", "JSON.parse", "AbortController", "React Query", "useQuery", "RefreshControl"],
  swift: ["URLSession", "URLRequest", "Codable", "JSONDecoder", "CodingKeys", "HTTPURLResponse", ".task", "App Transport Security"],
  summary: "`fetch` becomes `URLSession` with `async`/`await`. `Codable` checks the JSON while it decodes it, `.task` loads data and cancels it for you, and a small `APIClient` and store replace your `api.ts` helper and React Query.",
  minutes: 24,
  blocks: [
    { t: "h", text: "fetch becomes URLSession" },
    { t: "p", text: "In React Native you call `fetch(url)`, then `res.json()`, and you cast the result to a TypeScript type. In Swift you call `URLSession.shared.data(from: url)`. It returns the raw bytes (`Data`) and the response. Then a `JSONDecoder` turns the bytes into your own struct.\n\n`URLSession` is Apple's networking API. `URLSession.shared` is a ready-made session for normal requests, like the global `fetch`. Both use `async`/`await`, so the code reads the same way. If `try await` is new to you, read [Errors & async/await](#swift-async) first." },
    {
      t: "compare",
      title: "Load a list of orders",
      rnFile: "api/orders.ts",
      swiftFile: "OrdersAPI.swift",
      rnLang: "ts",
      rn: `type Order = {
  id: number;
  item: string;
  total: number;
};

export async function loadOrders(): Promise<Order[]> {
  const res = await fetch("https://api.example.com/orders");
  const data = await res.json();
  return data as Order[]; // TypeScript trusts you. Nothing is checked.
}`,
      swift: `import Foundation

struct Order: Codable, Identifiable {
    let id: Int
    let item: String
    let total: Double
}

func loadOrders() async throws -> [Order] {
    let url = URL(string: "https://api.example.com/orders")!
    let (data, _) = try await URLSession.shared.data(from: url)
    return try JSONDecoder().decode([Order].self, from: data)
}`,
      check: "ios",
      note: "`let (data, _)` takes the two values that `data(from:)` returns and ignores the second one, the response. The status code section below uses it."
    },
    { t: "rn", title: "Codable checks the data", text: "In TypeScript, `data as Order[]` is only a promise to the compiler. If the server sends `\"total\": \"39.00\"` (a string), your app finds out later, for example when it adds two totals. In Swift, `JSONDecoder` checks every field while it decodes. A missing field or a wrong type throws an error right away, in one place where you can handle it.\n\n`Codable` means the type can be written as JSON (`Encodable`) and read from JSON (`Decodable`). For a struct with simple fields, Swift writes all of that code for you." },
    { t: "tip", title: "await does not freeze the screen", text: "In a new Xcode project, your code runs on the **main actor** by default. The main actor is the part of the app that updates the screen. `await` pauses your function while the request is on its way, and the main actor keeps drawing and reacting to taps in the meantime. So a slow network call does not freeze the UI, the same as `await fetch()` in JavaScript." },

    { t: "h", text: "Decoding JSON with Codable" },
    { t: "p", text: "Most APIs use `snake_case` keys and ISO 8601 date strings, like `2026-12-01T09:30:00Z`. Swift uses `camelCase` names and a real `Date` type. Two decoder settings connect them:" },
    { t: "list", items: [
      "`.keyDecodingStrategy = .convertFromSnakeCase` reads `customer_name` into `customerName`.",
      "`.dateDecodingStrategy = .iso8601` reads date strings into `Date` values.",
      "An optional property (`String?`) may be missing from the JSON. It becomes `nil` instead of an error."
    ] },
    {
      t: "code",
      file: "DecodeOrder.swift",
      check: "run",
      code: `import Foundation

struct Order: Codable {
    let id: Int
    let customerName: String
    let totalCents: Int
    let createdAt: Date
    let note: String?
}

let json = """
{
    "id": 1042,
    "customer_name": "Ada Park",
    "total_cents": 3900,
    "created_at": "2026-12-01T09:30:00Z"
}
"""

func decodeOrder() throws -> Order {
    let decoder = JSONDecoder()
    decoder.keyDecodingStrategy = .convertFromSnakeCase
    decoder.dateDecodingStrategy = .iso8601
    return try decoder.decode(Order.self, from: Data(json.utf8))
}

let order = try decodeOrder()
print(order.customerName)
print(order.totalCents)
print(order.note ?? "no note")
print(order.createdAt.formatted(.iso8601))`,
      output: `Ada Park
3900
no note
2026-12-01T09:30:00Z`,
      note: "`Data(json.utf8)` turns a Swift string into bytes, the same kind of `Data` that `URLSession` gives you."
    },
    { t: "p", text: "Here is what happens when the JSON does not match. Each problem is a different case of `DecodingError`, so your logs can say exactly what is wrong." },
    {
      t: "code",
      file: "DecodingErrors.swift",
      check: "run",
      code: `import Foundation

struct Product: Decodable {
    let id: Int
    let name: String
    let price: Double
}

func tryDecode(_ json: String) {
    do {
        let product = try JSONDecoder().decode(Product.self, from: Data(json.utf8))
        print("OK:", product.name)
    } catch DecodingError.keyNotFound(let key, _) {
        print("Missing key:", key.stringValue)
    } catch DecodingError.typeMismatch(_, let context) {
        let field = context.codingPath.map(\\.stringValue).joined(separator: ".")
        print("Wrong type at:", field)
    } catch DecodingError.dataCorrupted {
        print("Not valid JSON")
    } catch {
        print("Other error:", error)
    }
}

tryDecode(#"{ "id": 1, "name": "Mug", "price": 9.5 }"#)
tryDecode(#"{ "id": 2, "name": "Lamp" }"#)
tryDecode(#"{ "id": "3", "name": "Pen", "price": 1.2 }"#)
tryDecode("not json")`,
      output: `OK: Mug
Missing key: price
Wrong type at: id
Not valid JSON`,
      note: "`#\"...\"#` is a **raw string**: the quotes inside it do not need a backslash. It is useful for JSON in tests."
    },
    { t: "h3", text: "CodingKeys: when a JSON name does not fit" },
    { t: "p", text: "Sometimes the JSON name is not a good Swift name, for example `name` when you want `title`. Add a `CodingKeys` enum inside the struct. Each case is a property name, and its value is the key in the JSON. When you write `CodingKeys`, list every property that should be decoded." },
    {
      t: "code",
      file: "CodingKeys.swift",
      check: "run",
      code: `import Foundation

struct Product: Decodable {
    let sku: String
    let title: String

    // Map JSON keys that do not match your Swift names
    enum CodingKeys: String, CodingKey {
        case sku = "product_sku"
        case title = "name"
    }
}

let json = #"{ "product_sku": "A-100", "name": "Desk lamp" }"#

func decode(snakeCase: Bool) {
    let decoder = JSONDecoder()
    if snakeCase {
        decoder.keyDecodingStrategy = .convertFromSnakeCase
    }
    do {
        let product = try decoder.decode(Product.self, from: Data(json.utf8))
        print("Decoded:", product.sku, product.title)
    } catch DecodingError.keyNotFound(let key, _) {
        print("Missing key:", key.stringValue)
    } catch {
        print("Other error:", error)
    }
}

decode(snakeCase: false)
decode(snakeCase: true)`,
      output: `Decoded: A-100 Desk lamp
Missing key: product_sku`
    },
    { t: "warn", title: "CodingKeys and .convertFromSnakeCase do not mix well", text: "The second line of the output shows the trap. With `.convertFromSnakeCase`, the decoder first changes every JSON key to camelCase (`product_sku` becomes `productSku`), and only then compares it with your `CodingKeys`. So `case sku = \"product_sku\"` no longer matches.\n\nChoose one way per decoder. Either use the strategy and write camelCase values (`case sku = \"productSku\"`), or skip the strategy and write the exact JSON keys." },

    { t: "h", text: "Checking the status code" },
    { t: "p", text: "`fetch` does not reject for a 404 or a 500. You check `res.ok` yourself. `URLSession` works the same way. It only throws when there is no answer at all, for example no internet or a timeout. A 404 is a normal answer.\n\nSo check the status code before you decode. The response has the type `URLResponse`. Cast it to `HTTPURLResponse` with `as?` to read `statusCode`." },
    {
      t: "compare",
      title: "Turn bad status codes into errors",
      rnFile: "api/orders.ts",
      swiftFile: "OrdersAPI.swift",
      rnLang: "ts",
      rn: `export async function loadOrder(id: number): Promise<Order> {
  const res = await fetch(\`https://api.example.com/orders/\${id}\`);

  if (res.status === 404) {
    throw new Error("This order does not exist.");
  }
  if (!res.ok) {
    throw new Error(\`The server answered with status \${res.status}.\`);
  }
  return (await res.json()) as Order;
}`,
      swift: `import Foundation

struct Order: Codable {
    let id: Int
    let item: String
}

enum APIError: LocalizedError {
    case notFound
    case badStatus(Int)

    var errorDescription: String? {
        switch self {
        case .notFound: "This order does not exist."
        case .badStatus(let code): "The server answered with status \\(code)."
        }
    }
}

func loadOrder(id: Int) async throws -> Order {
    let url = URL(string: "https://api.example.com/orders/\\(id)")!
    let (data, response) = try await URLSession.shared.data(from: url)

    guard let http = response as? HTTPURLResponse else {
        throw URLError(.badServerResponse)
    }
    switch http.statusCode {
    case 200..<300:
        break
    case 404:
        throw APIError.notFound
    default:
        throw APIError.badStatus(http.statusCode)
    }
    return try JSONDecoder().decode(Order.self, from: data)
}`,
      check: "ios",
      note: "`LocalizedError` lets each error carry a message for people. `error.localizedDescription` then returns your `errorDescription` text, ready to show on screen."
    },
    {
      t: "table",
      title: "The errors you will see",
      head: ["Error type", "When", "Examples"],
      rows: [
        ["`URLError`", "There is no answer: no internet, a timeout, a bad host, or the request was cancelled.", "`.notConnectedToInternet`, `.timedOut`, `.cancelled`"],
        ["your own `APIError`", "The server answered with a bad status code.", "404, 500"],
        ["`DecodingError`", "The JSON does not match your type.", "`.keyNotFound`, `.typeMismatch`"],
        ["`CancellationError`", "Your task was cancelled, for example because the user left the screen.", "See the cancellation section below."]
      ]
    },

    { t: "h", text: "POST requests and a small APIClient" },
    { t: "p", text: "For anything other than a plain GET, build a `URLRequest`. It holds the URL, the method, the headers and the body, like the second argument of `fetch`. `JSONEncoder` turns a struct into JSON bytes, like `JSON.stringify`. Then you send it with `URLSession.shared.data(for: request)`." },
    {
      t: "compare",
      title: "POST with a JSON body and a token",
      rnFile: "api/orders.ts",
      swiftFile: "CreateOrder.swift",
      rnLang: "ts",
      rn: `type NewOrder = { productId: number; quantity: number };

export async function createOrder(order: NewOrder, token: string): Promise<Order> {
  const res = await fetch("https://api.example.com/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: \`Bearer \${token}\`,
    },
    body: JSON.stringify({
      product_id: order.productId,
      quantity: order.quantity,
    }),
  });
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return (await res.json()) as Order;
}`,
      swift: `import Foundation

struct NewOrder: Encodable {
    let productId: Int
    let quantity: Int
}

struct Order: Decodable {
    let id: Int
    let status: String
}

func createOrder(_ newOrder: NewOrder, token: String) async throws -> Order {
    var request = URLRequest(url: URL(string: "https://api.example.com/orders")!)
    request.httpMethod = "POST"
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    request.setValue("Bearer \\(token)", forHTTPHeaderField: "Authorization")

    let encoder = JSONEncoder()
    encoder.keyEncodingStrategy = .convertToSnakeCase   // productId -> product_id
    request.httpBody = try encoder.encode(newOrder)

    let (data, response) = try await URLSession.shared.data(for: request)
    guard let http = response as? HTTPURLResponse,
          (200..<300).contains(http.statusCode) else {
        throw URLError(.badServerResponse)
    }
    return try JSONDecoder().decode(Order.self, from: data)
}`,
      check: "ios",
      note: "`request` is a `var` because you change it after you create it. Keep real tokens in the Keychain, not in your code. See [AsyncStorage, SecureStore & SwiftData](#storage)."
    },
    { t: "p", text: "You do not want to repeat the base URL, the headers, the status check and the decoder settings in every function. In React Native you write a small `api.ts` helper. In Swift you write a small `APIClient` struct with **generic** methods. A generic method works with any type that the caller asks for. `T: Decodable` means \"any type that can be decoded from JSON\", like `request<T>()` in TypeScript." },
    {
      t: "compare",
      title: "One client for every request",
      rnFile: "lib/api.ts",
      swiftFile: "APIClient.swift",
      rnLang: "ts",
      rn: `const BASE_URL = "https://api.example.com";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await SecureStore.getItemAsync("token");
  const res = await fetch(\`\${BASE_URL}\${path}\`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: \`Bearer \${token}\` } : {}),
    },
  });
  if (!res.ok) throw new Error(\`The server answered with status \${res.status}.\`);
  return (await res.json()) as T;
}

export const api = {
  get: <T,>(path: string) => request<T>(path),
  post: <T,>(path: string, body: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),
};

// usage
const orders = await api.get<Order[]>("/orders");`,
      swift: `import Foundation

enum APIError: LocalizedError {
    case badStatus(Int)

    var errorDescription: String? {
        switch self {
        case .badStatus(let code): "The server answered with status \\(code)."
        }
    }
}

struct APIClient {
    var baseURL = URL(string: "https://api.example.com")!
    var token: String?

    func get<T: Decodable>(_ path: String) async throws -> T {
        try await send(URLRequest(url: baseURL.appending(path: path)))
    }

    func post<T: Decodable>(_ path: String, body: some Encodable) async throws -> T {
        var request = URLRequest(url: baseURL.appending(path: path))
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try encoder.encode(body)
        return try await send(request)
    }

    private func send<T: Decodable>(_ request: URLRequest) async throws -> T {
        var request = request
        if let token {
            request.setValue("Bearer \\(token)", forHTTPHeaderField: "Authorization")
        }
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse else {
            throw URLError(.badServerResponse)
        }
        guard (200..<300).contains(http.statusCode) else {
            throw APIError.badStatus(http.statusCode)
        }
        return try decoder.decode(T.self, from: data)
    }

    private var decoder: JSONDecoder {
        let decoder = JSONDecoder()
        decoder.keyDecodingStrategy = .convertFromSnakeCase
        decoder.dateDecodingStrategy = .iso8601
        return decoder
    }

    private var encoder: JSONEncoder {
        let encoder = JSONEncoder()
        encoder.keyEncodingStrategy = .convertToSnakeCase
        encoder.dateEncodingStrategy = .iso8601
        return encoder
    }
}

// usage
struct Order: Codable, Identifiable {
    let id: Int
    let item: String
}

func showOrderCount(token: String) async throws {
    let api = APIClient(token: token)
    let orders: [Order] = try await api.get("orders")
    print(orders.count)
}`,
      check: "ios",
      note: "In `let orders: [Order] = try await api.get(\"orders\")`, the type `[Order]` tells `get` what to decode. This is how Swift picks `T`. You never write `get<[Order]>`."
    },
    { t: "warn", title: "Query strings do not belong in appending(path:)", text: "`baseURL.appending(path: \"orders?status=open\")` encodes the `?` as `%3F`, so the server gets a path called `orders%3Fstatus=open`. Add query items separately: `baseURL.appending(path: \"orders\").appending(queryItems: [URLQueryItem(name: \"status\", value: \"open\")])`. This also encodes spaces and `&` in the values for you, like `encodeURIComponent`." },

    { t: "h", text: "Loading data in a view" },
    { t: "p", text: "In React Native you load data in `useEffect` and keep `loading`, `error` and `data` in three `useState` calls. In SwiftUI you load in `.task`. The `.task` modifier runs async code when the view appears, and cancels it when the view goes away.\n\nOne enum holds the state, so the screen can never be \"loading\" and \"failed\" at the same time. A `switch` in the view shows the right UI for each case. [Loading, empty & error states](#loading) shows more designs for each state." },
    {
      t: "compare",
      title: "Loading, loaded and failed",
      rnFile: "app/orders.tsx",
      swiftFile: "OrdersScreen.swift",
      rn: `export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOrders(await api.get<Order[]>("/orders"));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <ActivityIndicator style={styles.center} />;
  if (error) return <ErrorView message={error} onRetry={load} />;
  return (
    <FlatList
      data={orders}
      keyExtractor={(o) => String(o.id)}
      renderItem={({ item }) => <OrderRow order={item} />}
    />
  );
}`,
      swift: `import SwiftUI

struct Order: Codable, Identifiable {
    let id: Int
    let item: String
    let total: Double
}

enum LoadState {
    case loading
    case loaded([Order])
    case failed(String)
}

struct OrdersScreen: View {
    @State private var state = LoadState.loading

    var body: some View {
        NavigationStack {
            content
                .navigationTitle("Orders")
                .toolbar {
                    Button("Reload", systemImage: "arrow.clockwise") {
                        Task { await load() }
                    }
                }
        }
        .task { await load() }
    }

    @ViewBuilder
    private var content: some View {
        switch state {
        case .loading:
            ProgressView("Loading orders…")
        case .loaded(let orders):
            List(orders) { order in
                LabeledContent(order.item, value: order.total, format: .currency(code: "USD"))
            }
        case .failed(let message):
            ContentUnavailableView {
                Label("Could not load orders", systemImage: "exclamationmark.triangle")
            } description: {
                Text(message)
            } actions: {
                Button("Try Again") {
                    Task { await load() }
                }
                .buttonStyle(.bordered)
            }
        }
    }

    private func load() async {
        state = .loading
        do {
            let url = URL(string: "https://api.example.com/orders")!
            let (data, _) = try await URLSession.shared.data(from: url)
            state = .loaded(try JSONDecoder().decode([Order].self, from: data))
        } catch {
            state = .failed(error.localizedDescription)
        }
    }
}

#Preview {
    OrdersScreen()
}`,
      check: "ios",
      note: "`@ViewBuilder` lets the `content` property return different views from each `case`. A button cannot `await`, so it starts a `Task { }` that runs the async function."
    },
    {
      t: "preview",
      height: 460,
      html: `<div class="ios-nav"><div class="bar"><div class="lead"></div><div class="title"></div><div class="trail"><button class="glass-btn" data-open="loading" aria-label="Reload"><i class="sym" data-s="arrow.clockwise"></i></button></div></div><div class="large">Orders</div></div>
<div class="ios-list">
  <div class="ios-group">
    <div class="ios-row"><span class="label">Desk lamp</span><span class="value">$39.00</span></div>
    <div class="ios-row"><span class="label">Notebook</span><span class="value">$12.50</span></div>
    <div class="ios-row"><span class="label">Coffee mug</span><span class="value">$9.00</span></div>
  </div>
</div>
<div class="ios-layer splash open" data-layer="loading" data-autoclose="1500">
  <div class="ios-splash" style="--splash:var(--ios-bg);top:150px">
    <div class="vstack" style="--gap:10px"><div class="ios-progress lg"></div><span class="secondary">Loading orders…</span></div>
  </div>
</div>`,
      caption: "The screen starts in the `.loading` state, then shows the list. Tap the reload button to run `load()` again."
    },
    {
      t: "preview",
      height: 460,
      html: `<div class="ios-nav"><div class="bar"><div class="lead"></div><div class="title"></div><div class="trail"><button class="glass-btn" data-open="retry" data-go="loaded" aria-label="Reload"><i class="sym" data-s="arrow.clockwise"></i></button></div></div><div class="large">Orders</div></div>
<div class="ios-screen" data-screen="failed">
  <div class="ios-empty" style="padding-top:70px">
    <i class="sym" data-s="exclamationmark.triangle"></i>
    <b>Could not load orders</b>
    <span>The request timed out.</span>
    <button class="ios-btn bordered" style="margin-top:12px" data-open="retry" data-go="loaded">Try Again</button>
  </div>
</div>
<div class="ios-screen" data-screen="loaded">
  <div class="ios-list">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Desk lamp</span><span class="value">$39.00</span></div>
      <div class="ios-row"><span class="label">Notebook</span><span class="value">$12.50</span></div>
      <div class="ios-row"><span class="label">Coffee mug</span><span class="value">$9.00</span></div>
    </div>
  </div>
</div>
<div class="ios-layer splash" data-layer="retry" data-autoclose="1200">
  <div class="ios-splash" style="--splash:var(--ios-bg);top:150px">
    <div class="vstack" style="--gap:10px"><div class="ios-progress lg"></div><span class="secondary">Loading orders…</span></div>
  </div>
</div>`,
      caption: "The `.failed` state, drawn by `ContentUnavailableView`. The message is `error.localizedDescription` of a timeout. Tap **Try Again**: the state goes to `.loading`, then to `.loaded`."
    },

    { t: "h", text: "Cancellation and search as you type" },
    { t: "p", text: "In React Native, a request keeps running after the user leaves the screen, unless you cancel it with an `AbortController` in the effect's cleanup. In SwiftUI, cancellation is built in:" },
    { t: "list", items: [
      "`.task` cancels its work when the view disappears. A `URLSession` request inside it stops, and throws a `URLError` with the code `.cancelled`.",
      "`.task(id: query)` cancels the old task and starts a new one each time `query` changes, like an effect with `[query]` as its dependency list.",
      "`try await Task.sleep(for: .milliseconds(300))` at the start gives you a **debounce**: a short wait before the request. If the user types again within 300 ms, the task is cancelled during the sleep, and no request is sent."
    ] },
    {
      t: "compare",
      title: "Search that cancels old requests",
      rnFile: "app/search.tsx",
      swiftFile: "SearchScreen.swift",
      rn: `export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const url = \`https://api.example.com/search?q=\${encodeURIComponent(query)}\`;
        const res = await fetch(url, { signal: controller.signal });
        setResults(await res.json());
      } catch (e) {
        if ((e as Error).name !== "AbortError") setResults([]);
      }
    }, 300);

    // cleanup: runs when query changes or the screen closes
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <View style={{ flex: 1 }}>
      <TextInput value={query} onChangeText={setQuery} placeholder="Search" />
      <FlatList data={results} renderItem={({ item }) => <Text>{item.name}</Text>} />
    </View>
  );
}`,
      swift: `import SwiftUI

struct Product: Codable, Identifiable {
    let id: Int
    let name: String
}

struct SearchScreen: View {
    @State private var query = ""
    @State private var results: [Product] = []

    var body: some View {
        NavigationStack {
            List(results) { product in
                Text(product.name)
            }
            .navigationTitle("Search")
            .searchable(text: $query)
        }
        .task(id: query) {
            await search(query)
        }
    }

    private func search(_ text: String) async {
        guard !text.isEmpty else {
            results = []
            return
        }
        do {
            // Wait a little. A new letter cancels this task during the sleep.
            try await Task.sleep(for: .milliseconds(300))

            var components = URLComponents(string: "https://api.example.com/search")!
            components.queryItems = [URLQueryItem(name: "q", value: text)]
            let (data, _) = try await URLSession.shared.data(from: components.url!)
            results = try JSONDecoder().decode([Product].self, from: data)
        } catch is CancellationError {
            // The user typed again or left the screen. Do nothing.
        } catch let error as URLError where error.code == .cancelled {
            // The same, but reported by URLSession.
        } catch {
            results = []
        }
    }
}`,
      check: "ios",
      note: "There is no cleanup function to write. When `query` changes, SwiftUI cancels the running task for you, and the `catch` clauses ignore that cancellation."
    },
    { t: "warn", title: "Do not show cancellation as an error", text: "A cancelled request is not a failure. The user typed another letter or left the screen. Catch `CancellationError` and `URLError.cancelled` and do nothing. If you show every error, the screen flashes an error message while the user types." },

    { t: "h", text: "Caching and App Transport Security" },
    { t: "p", text: "React Query (TanStack Query) gives you a shared cache, a stale time and no duplicate requests. SwiftUI has nothing like it built in. `URLSession` does have an HTTP cache (`URLCache`) that follows the server's `Cache-Control` headers, but it does not share state between screens or fetch again for you.\n\nA small store class covers the common cases. It keeps the data in memory, shares it with every screen through the environment, fetches again only when the data is older than `maxAge`, and reuses a request that is already running." },
    {
      t: "compare",
      title: "A small in-memory cache",
      rnFile: "hooks/useOrders.tsx",
      swiftFile: "OrderStore.swift",
      rn: `import { useQuery } from "@tanstack/react-query";

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: () => api.get<Order[]>("/orders"),
    staleTime: 60_000, // fresh for 60 seconds
  });
}

// in any screen: every screen shares the same cached data
function OrdersList() {
  const { data = [], refetch, isRefetching } = useOrders();
  return (
    <FlatList
      data={data}
      refreshing={isRefetching}
      onRefresh={refetch}
      renderItem={({ item }) => <Text>{item.item}</Text>}
    />
  );
}`,
      swift: `import SwiftUI

struct Order: Codable, Identifiable {
    let id: Int
    let item: String
}

@Observable
final class OrderStore {
    private(set) var orders: [Order] = []
    private var fetchedAt: Date?
    private var inFlight: Task<[Order], Error>?
    let maxAge: TimeInterval = 60   // fresh for 60 seconds

    func load(force: Bool = false) async throws {
        // 1. Fresh enough? Keep what you have.
        if !force, let fetchedAt, Date.now.timeIntervalSince(fetchedAt) < maxAge {
            return
        }
        // 2. Already loading? Wait for that request. Do not start a second one.
        if let inFlight {
            orders = try await inFlight.value
            return
        }
        // 3. Fetch, and remember when.
        let task = Task { try await Self.fetchOrders() }
        inFlight = task
        defer { inFlight = nil }
        orders = try await task.value
        fetchedAt = .now
    }

    private static func fetchOrders() async throws -> [Order] {
        let url = URL(string: "https://api.example.com/orders")!
        let (data, _) = try await URLSession.shared.data(from: url)
        return try JSONDecoder().decode([Order].self, from: data)
    }
}

// in any screen: every screen shares the same store
struct OrdersList: View {
    @Environment(OrderStore.self) private var store

    var body: some View {
        List(store.orders) { order in
            Text(order.item)
        }
        .task { try? await store.load() }               // show errors as above
        .refreshable { try? await store.load(force: true) }
    }
}`,
      check: "ios",
      note: "Create the store once, at the root: `@State private var store = OrderStore()` and `.environment(store)`. `.refreshable` adds pull to refresh, like `RefreshControl`, and keeps the old rows on screen while it loads."
    },
    { t: "h3", text: "Plain http is blocked" },
    { t: "p", text: "**App Transport Security** (ATS) is an iOS rule: by default, apps may only load `https://` URLs. A request to an `http://` URL fails with `URLError(.appTransportSecurityRequiresSecureConnection)`. Your Expo app has the same rule, but its template adds an exception for local development, so you may never have seen this error.\n\nThe best fix is HTTPS everywhere. For a development server on your local network, you can allow local addresses only, with this `Info.plist` entry. ATS stays on for the internet." },
    { t: "code", lang: "xml", file: "Info.plist", code: `<key>NSAppTransportSecurity</key>
<dict>
  <key>NSAllowsLocalNetworking</key>
  <true/>
</dict>`, note: "Avoid `NSAllowsArbitraryLoads`. It turns ATS off for every domain." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`fetch(url)`", "`try await URLSession.shared.data(from: url)`", "Returns `(Data, URLResponse)`."],
        ["`fetch(url, { method, headers, body })`", "`URLRequest` + `URLSession.shared.data(for: request)`", "Set `httpMethod`, `setValue(_:forHTTPHeaderField:)` and `httpBody`."],
        ["`await res.json()` + `as Order[]`", "`try JSONDecoder().decode([Order].self, from: data)`", "Checked while decoding. A mismatch throws."],
        ["`JSON.stringify(body)`", "`try JSONEncoder().encode(body)`", "The type must be `Encodable`."],
        ["a TypeScript `type`", "a `Codable` struct", "Optional fields use `?`."],
        ["renaming keys by hand", "`CodingKeys` or `.convertFromSnakeCase`", "Do not combine them on one decoder."],
        ["`new Date(isoString)`", "`.dateDecodingStrategy = .iso8601`", "Gives you a real `Date`."],
        ["`res.ok` / `res.status`", "`(response as? HTTPURLResponse)?.statusCode`", "A 404 does not throw by itself."],
        ["`throw new Error(\"...\")`", "an enum that conforms to `LocalizedError`", "`errorDescription` is the message for people."],
        ["`useEffect(() => { load() }, [])`", "`.task { await load() }`", "Cancelled when the view goes away."],
        ["`useEffect(..., [query])` + `AbortController`", "`.task(id: query) { }`", "The old task is cancelled for you."],
        ["`setTimeout` debounce", "`try await Task.sleep(for: .milliseconds(300))`", "Throws `CancellationError` when cancelled."],
        ["`RefreshControl` / `onRefresh`", "`.refreshable { await load() }`", ""],
        ["`ActivityIndicator`", "`ProgressView(\"Loading…\")`", ""],
        ["React Query `useQuery`", "an `@Observable` store in the environment", "Add your own `maxAge` and request reuse."],
        ["`encodeURIComponent` in a URL", "`URLComponents` with `queryItems`", "Or `url.appending(queryItems:)`."],
        ["`http://` URLs", "blocked by App Transport Security", "Use HTTPS, or `NSAllowsLocalNetworking` for local servers."]
      ]
    },

    {
      t: "exercise",
      title: "Decode a forecast",
      prompt: "Make a `Forecast` struct that decodes this JSON:\n\n`{ \"city_name\": \"Harbor Town\", \"temp_c\": 21.5, \"updated_at\": \"2026-12-30T08:00:00Z\", \"wind_kph\": null }`\n\nUse the snake case strategy and ISO 8601 dates. `windKph` is optional. Print the city, the temperature, `no wind data` when the wind is `nil`, and the date in ISO 8601 format.",
      hint: "Use `String`, `Double`, `Date` and `Double?` for the four properties. Put the decoding in a function that `throws`, then call it with `try`. Print the date with `.formatted(.iso8601)`.",
      solution: `import Foundation

struct Forecast: Decodable {
    let cityName: String
    let tempC: Double
    let updatedAt: Date
    let windKph: Double?
}

let json = """
{ "city_name": "Harbor Town", "temp_c": 21.5, "updated_at": "2026-12-30T08:00:00Z", "wind_kph": null }
"""

func decodeForecast() throws -> Forecast {
    let decoder = JSONDecoder()
    decoder.keyDecodingStrategy = .convertFromSnakeCase
    decoder.dateDecodingStrategy = .iso8601
    return try decoder.decode(Forecast.self, from: Data(json.utf8))
}

let forecast = try decodeForecast()
print(forecast.cityName)
print(forecast.tempC)
if let wind = forecast.windKph {
    print("wind:", wind)
} else {
    print("no wind data")
}
print(forecast.updatedAt.formatted(.iso8601))`,
      check: "run",
      output: `Harbor Town
21.5
no wind data
2026-12-30T08:00:00Z`,
      explain: "A JSON `null` and a missing key both decode to `nil` for an optional property. A non-optional property would throw a `DecodingError` instead."
    },
    {
      t: "exercise",
      title: "Delete an order",
      prompt: "Write `deleteOrder(id: Int, token: String) async throws`. It sends a `DELETE` request to `https://api.example.com/orders/<id>` with an `Authorization: Bearer <token>` header. If the status code is not in the 200 range, throw `APIError.badStatus(code)`. The server sends no body, so do not decode anything.",
      hint: "Start with `var request = URLRequest(url: ...)` and set `request.httpMethod = \"DELETE\"`. Ignore the data with `let (_, response) = try await ...`.",
      solution: `import Foundation

enum APIError: LocalizedError {
    case badStatus(Int)

    var errorDescription: String? {
        switch self {
        case .badStatus(let code): "The server answered with status \\(code)."
        }
    }
}

func deleteOrder(id: Int, token: String) async throws {
    let url = URL(string: "https://api.example.com/orders/\\(id)")!
    var request = URLRequest(url: url)
    request.httpMethod = "DELETE"
    request.setValue("Bearer \\(token)", forHTTPHeaderField: "Authorization")

    let (_, response) = try await URLSession.shared.data(for: request)
    guard let http = response as? HTTPURLResponse else {
        throw URLError(.badServerResponse)
    }
    guard (200..<300).contains(http.statusCode) else {
        throw APIError.badStatus(http.statusCode)
    }
}`,
      check: "ios",
      explain: "`let (_, response)` ignores the body. A function that is `async throws` and returns nothing is the Swift version of a function that returns `Promise<void>`."
    },
    {
      t: "quiz",
      q: "The server answers a `URLSession` request with status 404. What happens?",
      options: [
        "You get the data and the response as usual. You must check `statusCode` yourself.",
        "`data(from:)` throws a `URLError`",
        "`data(from:)` throws a `DecodingError`",
        "The app crashes"
      ],
      answer: 0,
      why: "Like `fetch`, `URLSession` only throws when there is no answer, for example no internet or a timeout. A 404 is an answer, so you check the status and throw your own error."
    },
    {
      t: "quiz",
      q: "Why use `.task(id: query)` for search as you type?",
      options: [
        "It cancels the old request and starts a new one each time `query` changes",
        "It caches the results for each query",
        "It retries failed requests",
        "It runs the request after the view disappears"
      ],
      answer: 0,
      why: "`.task(id:)` restarts when its `id` changes and cancels the task that was running, like an effect with `[query]` as its dependency and an `AbortController` cleanup."
    }
  ]
});
