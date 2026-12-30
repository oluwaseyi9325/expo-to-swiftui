/* UI patterns: cards, accordions, dashboards, modals, loading states and splash screens. */

GUIDE.add({
  id: "cards",
  section: "patterns",
  order: 1,
  title: "Card design",
  navTitle: "Cards",
  rn: ["View + shadow styles", "elevation", "children", "expo-linear-gradient", "FlatList horizontal", "snapToInterval", "onLongPress", "accessible"],
  swift: ["@ViewBuilder", "ViewModifier", ".overlay", "LinearGradient", ".scrollTargetBehavior", ".contextMenu", ".glassEffect", ".accessibilityElement"],
  summary: "Build cards the SwiftUI way: a reusable `CardView` that takes any content, image cards with text over a gradient, a snapping carousel, tap and long-press actions, an iOS 26 glass card, and good VoiceOver support.",
  minutes: 25,
  blocks: [
    { t: "h", text: "A reusable card container" },
    { t: "p", text: "In React Native, a card is a `View` with a background colour, rounded corners and shadow styles. To reuse it, you write a `Card` component that renders its `children`.\n\nIn SwiftUI, you write a `CardView` struct. It takes its content as a **view builder**. A view builder is a closure that returns one or more views, written one after another, like JSX children. You mark it with `@ViewBuilder`.\n\nThe big difference is the shadow. React Native needs four `shadow*` styles for iOS and `elevation` for Android. SwiftUI has one modifier: `.shadow(color:radius:x:y:)`." },
    {
      t: "compare",
      title: "A card that holds any content",
      rnFile: "Card.tsx",
      swiftFile: "CardView.swift",
      rn: `import { StyleSheet, Text, View, type ViewProps } from "react-native";

export function Card({ children, style }: ViewProps) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    gap: 8,
    shadowColor: "#000",                  // iOS
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,                         // Android
  },
  track: { height: 4, borderRadius: 2, backgroundColor: "#E5E5EA" },
  fill: { height: 4, borderRadius: 2, backgroundColor: "#007AFF" },
});

// Using it
export function OrderCard() {
  return (
    <Card style={{ margin: 16 }}>
      <Text style={{ fontSize: 17, fontWeight: "600" }}>Order #1042</Text>
      <Text style={{ color: "#8E8E93" }}>Arrives Thursday</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: "60%" }]} />
      </View>
    </Card>
  );
}`,
      swift: `import SwiftUI

struct CardView<Content: View>: View {
    @ViewBuilder let content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            content
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(.secondarySystemGroupedBackground),
                    in: .rect(cornerRadius: 20))
        .shadow(color: .black.opacity(0.08), radius: 12, x: 0, y: 4)
    }
}

// Using it
struct OrderCard: View {
    var body: some View {
        CardView {
            Text("Order #1042")
                .font(.headline)
            Text("Arrives Thursday")
                .foregroundStyle(.secondary)
            ProgressView(value: 0.6)
        }
        .padding()
    }
}

#Preview {
    OrderCard()
}`,
      check: "ios",
      note: "`Color(.secondarySystemGroupedBackground)` is a system colour. It is white in light mode and dark grey in dark mode, so the card looks right in both without extra code."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-card">
  <div class="vstack leading" style="--gap:8px">
    <div class="t-headline">Order #1042</div>
    <div class="secondary">Arrives Thursday</div>
    <div class="ios-progress-bar" style="--p:60%"><i></i></div>
  </div>
</div>`,
      caption: "`CardView` adds the padding, the rounded background and the soft shadow. The three views inside are the content you passed in."
    },
    { t: "rn", title: "Generic content instead of children", text: "`CardView<Content: View>` means \"a card that holds some kind of view\". `Content` is a **generic** type: a placeholder that Swift fills in for you. Swift works out the real type from the closure you pass, so you never write it yourself.\n\nThe `VStack` inside `CardView` matters. Without it, the content is a loose group of views, and `.padding` would go around each view on its own.\n\nThere is no `style` prop to merge. To change one card, put modifiers outside it (like the `.padding()` above), or give `CardView` its own parameters, for example `var cornerRadius: CGFloat = 20`." },
    { t: "h3", text: "Or: a card modifier" },
    { t: "p", text: "Sometimes you only want the card look, not a new container. Write a `ViewModifier`. A view modifier is a reusable group of modifiers. Add a small `extension View` so you can call it like a built-in modifier." },
    {
      t: "code",
      file: "CardStyle.swift",
      check: "ios",
      code: `struct CardStyle: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding(16)
            .background(Color(.secondarySystemGroupedBackground),
                        in: .rect(cornerRadius: 20))
            .shadow(color: .black.opacity(0.08), radius: 12, x: 0, y: 4)
    }
}

extension View {
    func cardStyle() -> some View {
        modifier(CardStyle())
    }
}

struct WeatherRow: View {
    var body: some View {
        HStack {
            Image(systemName: "sun.max.fill")
                .foregroundStyle(.yellow)
            Text("Sunny, 24°")
            Spacer()
        }
        .cardStyle()
        .padding()
    }
}`,
      note: "Use a container like `CardView` when the card owns the layout (the stack and the spacing). Use a modifier when the caller already has the layout and only needs the look."
    },

    { t: "h", text: "A product card" },
    { t: "p", text: "A shop card has an image, a name, a price and a button. Three things are new here:\n\n`AsyncImage` loads a remote image, like `expo-image`. `.overlay(alignment: .topTrailing)` puts the heart button on top of the image, in the top-right corner. In React Native you would use `position: \"absolute\"` with `top` and `right`. `Text(price, format: .currency(code:))` formats the price for the user's region." },
    {
      t: "compare",
      title: "A shop card with a favourite button",
      rnFile: "ProductCard.tsx",
      swiftFile: "ProductCard.swift",
      rn: `import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";

type Product = { id: string; name: string; price: number; imageUrl: string };

export function ProductCard({ product }: { product: Product }) {
  const [favourite, setFavourite] = useState(false);

  return (
    <View style={styles.card}>
      <View>
        <Image source={product.imageUrl} contentFit="cover" style={styles.image} />
        <Pressable style={styles.heart} onPress={() => setFavourite(!favourite)}>
          <Ionicons name="heart" size={18} color={favourite ? "#FF2D55" : "#8E8E93"} />
        </Pressable>
      </View>
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>\${product.price.toFixed(2)}</Text>
      <Pressable style={styles.button}>
        <Text style={styles.buttonText}>Add to cart</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { height: 120, borderRadius: 14, backgroundColor: "#E5E5EA" },
  heart: {
    position: "absolute", top: 8, right: 8, padding: 8,
    borderRadius: 999, backgroundColor: "rgba(255,255,255,0.7)",
  },
  // ...card (same as before), name, price, button, buttonText
});`,
      swift: `import SwiftUI

struct Product: Identifiable {
    let id = UUID()
    let name: String
    let price: Double
    let imageURL: URL?
}

struct ProductCard: View {
    let product: Product
    @State private var isFavourite = false

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Color(.secondarySystemFill)
                .frame(height: 120)
                .overlay {
                    AsyncImage(url: product.imageURL) { image in
                        image.resizable().scaledToFill()
                    } placeholder: {
                        Image(systemName: "tag")
                            .font(.largeTitle)
                            .foregroundStyle(.secondary)
                    }
                }
                .clipShape(.rect(cornerRadius: 14))
                .overlay(alignment: .topTrailing) {
                    Button {
                        isFavourite.toggle()
                    } label: {
                        Image(systemName: "heart.fill")
                            .foregroundStyle(isFavourite ? Color.pink : Color.secondary)
                            .padding(8)
                            .background(.thinMaterial, in: .circle)
                    }
                    .padding(8)
                }

            Text(product.name)
                .font(.headline)
            Text(product.price, format: .currency(code: "USD"))
                .foregroundStyle(.secondary)

            Button {
                // add to cart
            } label: {
                Text("Add to cart")
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.borderedProminent)
        }
        .padding(12)
        .background(Color(.secondarySystemGroupedBackground),
                    in: .rect(cornerRadius: 20))
        .shadow(color: .black.opacity(0.08), radius: 12, x: 0, y: 4)
    }
}

#Preview {
    HStack(alignment: .top, spacing: 12) {
        ProductCard(product: Product(name: "Trail runner", price: 89, imageURL: nil))
        ProductCard(product: Product(name: "City sneaker", price: 74, imageURL: nil))
    }
    .padding()
    .frame(maxHeight: .infinity)
    .background(Color(.systemGroupedBackground))
}`,
      check: "ios",
      note: "To make a button fill the card, put `.frame(maxWidth: .infinity)` on the label inside the button, not on the button. Then the coloured background grows with the label."
    },
    { t: "tip", title: "The fixed frame + overlay pattern", text: "Look at the image: a grey `Color` with a fixed height, and the image in an `.overlay`. This keeps the card size fixed while the image loads, and the grey shows until it arrives. The same idea appears in every card on this page." },

    { t: "h", text: "Image header and text over an image" },
    { t: "p", text: "Two more cards that you see in most apps. The first has a full-width photo on top and text below it. The second puts the text on the photo, with a dark gradient behind the text, so you can read it on any photo.\n\nIn React Native you need `expo-linear-gradient` and `position: \"absolute\"` for the second card. In SwiftUI, `LinearGradient` is built in, and you stack layers with `.overlay`." },
    {
      t: "compare",
      title: "Image header card and featured card",
      rnFile: "TripCards.tsx",
      swiftFile: "TripCards.swift",
      rn: `import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";

export function TripCard({ trip }: { trip: Trip }) {
  return (
    <View style={styles.card}>
      <Image source={trip.photo} contentFit="cover" style={{ height: 160 }} />
      <View style={{ padding: 16, gap: 4 }}>
        <Text style={styles.title}>{trip.city}</Text>
        <Text style={styles.subtitle}>
          {trip.nights} nights · from \${trip.price}
        </Text>
      </View>
    </View>
  );
}

export function FeaturedCard({ story }: { story: Story }) {
  return (
    <View style={[styles.card, { height: 220 }]}>
      <Image source={story.photo} contentFit="cover" style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.75)"]}
        locations={[0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={{ position: "absolute", left: 16, right: 16, bottom: 16 }}>
        <Text style={styles.kicker}>{story.kicker}</Text>
        <Text style={styles.headline}>{story.title}</Text>
      </View>
    </View>
  );
}
// styles.card: borderRadius 20, overflow "hidden", backgroundColor "#fff"`,
      swift: `import SwiftUI

struct TripCard: View {
    let city: String
    let nights: Int
    let price: Int

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Color.teal
                .frame(height: 160)
                .overlay {
                    Image("lisbon")
                        .resizable()
                        .scaledToFill()
                }
                .clipped()

            VStack(alignment: .leading, spacing: 4) {
                Text(city)
                    .font(.headline)
                Text("\\(nights) nights · from $\\(price)")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
            .padding(16)
        }
        .background(Color(.secondarySystemGroupedBackground))
        .clipShape(.rect(cornerRadius: 20))
        .shadow(color: .black.opacity(0.08), radius: 12, x: 0, y: 4)
    }
}

struct FeaturedCard: View {
    let kicker: String
    let title: String

    var body: some View {
        Color.indigo
            .frame(height: 220)
            .overlay {
                Image("night-market")
                    .resizable()
                    .scaledToFill()
            }
            .overlay {
                LinearGradient(
                    colors: [.clear, .black.opacity(0.75)],
                    startPoint: .center,
                    endPoint: .bottom
                )
            }
            .overlay(alignment: .bottomLeading) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(kicker)
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(.white.opacity(0.8))
                    Text(title)
                        .font(.title3.bold())
                        .foregroundStyle(.white)
                }
                .padding(16)
            }
            .clipShape(.rect(cornerRadius: 20))
    }
}

#Preview {
    ScrollView {
        VStack(spacing: 16) {
            TripCard(city: "Lisbon", nights: 4, price: 620)
            FeaturedCard(kicker: "WEEKEND GUIDE",
                         title: "Ten night markets worth the trip")
        }
        .padding()
    }
    .background(Color(.systemGroupedBackground))
}`,
      check: "ios",
      note: "`Image(\"lisbon\")` loads an image from your asset catalog (`Assets.xcassets`). The `Color.teal` under it fills the space while there is no image, so the preview still looks like a card."
    },
    {
      t: "preview",
      height: 1120,
      html: `<div class="ios-nav"><div class="large">Shop</div></div>
<div class="vstack stretch pad-h" style="--gap:16px;padding-bottom:40px">
  <div class="hstack top" style="--gap:12px">
    <div class="ios-card grow" style="padding:12px">
      <div class="vstack stretch" style="--gap:6px">
        <div class="zstack" style="--zalign:start end">
          <div class="ios-img img-sunset" style="width:100%;height:120px;border-radius:14px"><i class="sym xl thin" data-s="tag"></i></div>
          <button class="glass-btn" style="width:34px;height:34px;margin:8px" aria-label="Favourite"><span class="zstack c-gray" style="width:100%;height:100%" data-swap="|" data-swap-class="c-gray|c-pink"><i class="sym" data-s="heart.fill"></i><span data-swap-label></span></span></button>
        </div>
        <div class="t-headline">Trail runner</div>
        <div class="secondary">$89.00</div>
        <button class="ios-btn prominent full">Add to cart</button>
      </div>
    </div>
    <div class="ios-card grow" style="padding:12px">
      <div class="vstack stretch" style="--gap:6px">
        <div class="zstack" style="--zalign:start end">
          <div class="ios-img img-sky" style="width:100%;height:120px;border-radius:14px"><i class="sym xl thin" data-s="tag"></i></div>
          <button class="glass-btn" style="width:34px;height:34px;margin:8px" aria-label="Favourite"><span class="zstack c-gray" style="width:100%;height:100%" data-swap="|" data-swap-class="c-gray|c-pink"><i class="sym" data-s="heart.fill"></i><span data-swap-label></span></span></button>
        </div>
        <div class="t-headline">City sneaker</div>
        <div class="secondary">$74.00</div>
        <button class="ios-btn prominent full">Add to cart</button>
      </div>
    </div>
  </div>
  <div class="ios-card p0">
    <div class="ios-img img-ocean mountains r0" style="height:160px"></div>
    <div class="vstack leading pad" style="--gap:4px">
      <div class="t-headline">Lisbon</div>
      <div class="t-subheadline secondary">4 nights · from $620</div>
    </div>
  </div>
  <div class="zstack" style="--zalign:end start;height:220px;border-radius:20px;overflow:hidden">
    <div class="ios-img img-dusk mountains r0" style="width:100%;height:100%"></div>
    <div style="width:100%;height:100%;background:linear-gradient(180deg,transparent 50%,rgba(0,0,0,.75))"></div>
    <div class="vstack leading pad" style="--gap:4px">
      <div class="t-caption semibold" style="color:rgba(255,255,255,.8)">WEEKEND GUIDE</div>
      <div class="t-title3 bold c-white">Ten night markets worth the trip</div>
    </div>
  </div>
</div>`,
      caption: "From the top: two `ProductCard`s, a `TripCard` with an image header and a `FeaturedCard` with text over a gradient. Tap a heart."
    },
    { t: "rn", title: "Layers instead of absolute positioning", text: "In React Native you stack layers with `position: \"absolute\"` and `StyleSheet.absoluteFill`. In SwiftUI, each `.overlay` draws a new layer on top of the view before it, at the same size. The `alignment:` parameter says where the layer sits.\n\nAn overlay never changes the size of the view under it. That is why the card keeps its 220 point height, whatever is inside the overlay." },
    { t: "warn", title: "scaledToFill makes an image bigger than the card", text: "An image with `.scaledToFill()` grows until it covers its frame, so it is often wider or taller than the space it was given. If you put `.frame(height:)` straight on the image, a wide photo can push the whole card wider than the screen.\n\nUse the pattern above: a view with a fixed size, the image in an `.overlay`, then `.clipped()` or `.clipShape(...)` to cut off the extra part." },

    { t: "h", text: "A horizontal carousel" },
    { t: "p", text: "In React Native, a carousel is a `FlatList` with `horizontal`, plus `snapToInterval` and `decelerationRate=\"fast\"` so it stops on a card. You calculate the interval from the card width and the gap.\n\nIn SwiftUI, use `ScrollView(.horizontal)` with a `LazyHStack`. Two modifiers do the snapping, and you do not calculate anything:\n\n`.scrollTargetLayout()` on the stack marks each card as a place where scrolling can stop. `.scrollTargetBehavior(.viewAligned)` on the scroll view makes scrolling end with a card at the leading edge." },
    {
      t: "compare",
      title: "A snapping carousel",
      rnFile: "TripCarousel.tsx",
      swiftFile: "TripCarousel.swift",
      rn: `const CARD_WIDTH = 300;
const GAP = 12;

export function TripCarousel({ trips }: { trips: Trip[] }) {
  return (
    <FlatList
      horizontal
      data={trips}
      keyExtractor={(trip) => trip.id}
      renderItem={({ item }) => (
        <View style={{ width: CARD_WIDTH }}>
          <Image source={item.photo} style={styles.photo} />
          <Text style={styles.city}>{item.city}</Text>
          <Text style={styles.nights}>{item.nights} nights</Text>
        </View>
      )}
      ItemSeparatorComponent={() => <View style={{ width: GAP }} />}
      snapToInterval={CARD_WIDTH + GAP}
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16 }}
    />
  );
}`,
      swift: `import SwiftUI

struct Trip: Identifiable {
    let id = UUID()
    let city: String
    let nights: Int
    let colour: Color
}

struct TripCarousel: View {
    let trips: [Trip]

    var body: some View {
        ScrollView(.horizontal) {
            LazyHStack(spacing: 12) {
                ForEach(trips) { trip in
                    VStack(alignment: .leading, spacing: 4) {
                        trip.colour
                            .frame(height: 150)
                            .clipShape(.rect(cornerRadius: 14))
                        Text(trip.city)
                            .font(.headline)
                        Text("\\(trip.nights) nights")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    .containerRelativeFrame(.horizontal) { width, _ in
                        width * 0.8
                    }
                }
            }
            .scrollTargetLayout()
        }
        .scrollTargetBehavior(.viewAligned)
        .contentMargins(.horizontal, 16, for: .scrollContent)
        .scrollIndicators(.hidden)
    }
}

#Preview {
    TripCarousel(trips: [
        Trip(city: "Lisbon", nights: 4, colour: .teal),
        Trip(city: "Kyoto", nights: 6, colour: .pink),
        Trip(city: "Cape Town", nights: 5, colour: .orange)
    ])
}`,
      check: "ios",
      note: "`.containerRelativeFrame(.horizontal)` sizes each card from the width of the scroll view. Here each card is 80% of it, so the next card peeks in from the right and the user knows they can swipe."
    },
    {
      t: "table",
      title: "Ways to snap",
      head: ["Modifier", "What it does", "React Native"],
      rows: [
        ["`.scrollTargetBehavior(.viewAligned)`", "Stops with a card at the leading edge. A fast swipe can pass several cards.", "`snapToInterval` + `decelerationRate=\"fast\"`"],
        ["`.scrollTargetBehavior(.viewAligned(limitBehavior: .alwaysByOne))`", "Moves exactly one card per swipe (iOS 18+).", "`snapToInterval` + `disableIntervalMomentum`"],
        ["`.scrollTargetBehavior(.paging)`", "Moves one full scroll view width at a time.", "`pagingEnabled`"],
        ["`.scrollClipDisabled()`", "Lets card shadows draw outside the scroll view instead of being cut off.", "`overflow: \"visible\"`"]
      ]
    },

    { t: "h", text: "Tapping and long-pressing a card" },
    { t: "p", text: "To open a detail screen, wrap the card in `NavigationLink(value:)`. The value is the item you tapped. `.navigationDestination(for:)`, on a view inside the stack, says which screen to show for that type of value. The [Stack navigation](#stack) page explains this in full.\n\nFor a long press, React Native has `onLongPress` and you show the menu yourself, often with `ActionSheetIOS`. SwiftUI has `.contextMenu`. It gives you the real iOS menu: the card lifts, the background blurs and the buttons appear next to the card.\n\nA long press is hidden, so many apps also show a small ••• button. A `Menu` opens the same buttons with a normal tap. Put the buttons in one `@ViewBuilder` function and use it in both places." },
    {
      t: "compare",
      title: "A carousel of cards you can open, with a menu",
      rnFile: "app/trips/index.tsx",
      swiftFile: "TripsScreen.swift",
      rn: `import { Link } from "expo-router";
import { ActionSheetIOS, FlatList, Pressable } from "react-native";

export default function Trips() {
  const [trips, setTrips] = useState(sampleTrips);

  function showActions(trip: Trip) {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: ["Share", "Add to favourites", "Delete", "Cancel"],
        destructiveButtonIndex: 2,
        cancelButtonIndex: 3,
      },
      (index) => {
        if (index === 2) setTrips((all) => all.filter((t) => t.id !== trip.id));
      }
    );
  }

  return (
    <FlatList
      horizontal
      data={trips}
      keyExtractor={(trip) => trip.id}
      renderItem={({ item }) => (
        <Link href={\`/trips/\${item.id}\`} asChild>
          <Pressable onLongPress={() => showActions(item)}>
            <TripTile trip={item} />
          </Pressable>
        </Link>
      )}
      // ...the snapping props from the carousel above
    />
  );
}
// app/trips/[id].tsx is the detail screen`,
      swift: `import SwiftUI

struct Trip: Identifiable, Hashable {
    let id = UUID()
    let city: String
    let nights: Int
    let colour: Color
}

struct TripsScreen: View {
    @State private var trips = [
        Trip(city: "Lisbon", nights: 4, colour: .teal),
        Trip(city: "Kyoto", nights: 6, colour: .pink),
        Trip(city: "Cape Town", nights: 5, colour: .orange)
    ]

    var body: some View {
        NavigationStack {
            ScrollView(.horizontal) {
                LazyHStack(spacing: 12) {
                    ForEach(trips) { trip in
                        NavigationLink(value: trip) {
                            TripTile(trip: trip)
                        }
                        .buttonStyle(.plain)
                        .contextMenu {
                            actions(for: trip)
                        }
                        .overlay(alignment: .topTrailing) {
                            Menu {
                                actions(for: trip)
                            } label: {
                                Image(systemName: "ellipsis")
                                    .frame(width: 32, height: 32)
                                    .background(.thinMaterial, in: .circle)
                            }
                            .padding(8)
                        }
                        .containerRelativeFrame(.horizontal) { width, _ in
                            width * 0.8
                        }
                    }
                }
                .scrollTargetLayout()
            }
            .scrollTargetBehavior(.viewAligned)
            .contentMargins(.horizontal, 16, for: .scrollContent)
            .scrollIndicators(.hidden)
            .frame(maxHeight: .infinity, alignment: .top)
            .navigationTitle("Trips")
            .navigationDestination(for: Trip.self) { trip in
                TripDetail(trip: trip)
            }
        }
    }

    @ViewBuilder
    func actions(for trip: Trip) -> some View {
        Button("Share", systemImage: "square.and.arrow.up") { }
        Button("Add to favourites", systemImage: "heart") { }
        Divider()
        Button("Delete", systemImage: "trash", role: .destructive) {
            trips.removeAll { $0.id == trip.id }
        }
    }
}

struct TripTile: View {
    let trip: Trip

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            trip.colour
                .frame(height: 150)
                .clipShape(.rect(cornerRadius: 14))
            Text(trip.city)
                .font(.headline)
            Text("\\(trip.nights) nights")
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
    }
}

struct TripDetail: View {
    let trip: Trip

    var body: some View {
        ScrollView {
            trip.colour
                .frame(height: 260)
            Text("\\(trip.nights) nights in \\(trip.city)")
                .font(.title2.bold())
                .padding()
        }
        .navigationTitle(trip.city)
        .navigationBarTitleDisplayMode(.inline)
    }
}

#Preview {
    TripsScreen()
}`,
      check: "ios",
      note: "`Trip` is now `Hashable` because `NavigationLink(value:)` needs a value it can compare and store. Swift writes the hashing code for you when every property is `Hashable`, and `UUID`, `String`, `Int` and `Color` all are."
    },
    {
      t: "preview",
      height: 520,
      html: `<div class="ios-screen" data-screen="list">
  <div class="ios-nav"><div class="large">Trips</div></div>
  <div class="ios-hscroll" style="scroll-padding:0 16px;padding-bottom:12px">
    <div class="zstack" style="--zalign:start end;width:300px">
      <div class="vstack leading pressable" data-go="lisbon" style="--gap:4px;width:100%">
        <div class="ios-img img-ocean mountains" style="width:100%;height:150px;border-radius:14px"></div>
        <div class="t-headline">Lisbon</div>
        <div class="t-subheadline secondary">4 nights</div>
      </div>
      <button class="glass-btn" style="width:32px;height:32px;margin:8px" data-open="menu" aria-label="More"><i class="sym" data-s="ellipsis"></i></button>
    </div>
    <div class="zstack" style="--zalign:start end;width:300px">
      <div class="vstack leading pressable" data-go="kyoto" style="--gap:4px;width:100%">
        <div class="ios-img img-sunset mountains" style="width:100%;height:150px;border-radius:14px"></div>
        <div class="t-headline">Kyoto</div>
        <div class="t-subheadline secondary">6 nights</div>
      </div>
      <button class="glass-btn" style="width:32px;height:32px;margin:8px" data-open="menu" aria-label="More"><i class="sym" data-s="ellipsis"></i></button>
    </div>
    <div class="zstack" style="--zalign:start end;width:300px">
      <div class="vstack leading pressable" data-go="cape" style="--gap:4px;width:100%">
        <div class="ios-img img-sand mountains" style="width:100%;height:150px;border-radius:14px"></div>
        <div class="t-headline">Cape Town</div>
        <div class="t-subheadline secondary">5 nights</div>
      </div>
      <button class="glass-btn" style="width:32px;height:32px;margin:8px" data-open="menu" aria-label="More"><i class="sym" data-s="ellipsis"></i></button>
    </div>
  </div>
</div>
<div class="ios-screen" data-screen="lisbon">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="navbtn" data-go="back"><i class="sym" data-s="chevron.left"></i>Trips</button></div><div class="title">Lisbon</div><div class="trail"></div></div></div>
  <div class="ios-img img-ocean mountains r0" style="height:260px"></div>
  <div class="pad t-title2 bold">4 nights in Lisbon</div>
</div>
<div class="ios-screen" data-screen="kyoto">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="navbtn" data-go="back"><i class="sym" data-s="chevron.left"></i>Trips</button></div><div class="title">Kyoto</div><div class="trail"></div></div></div>
  <div class="ios-img img-sunset mountains r0" style="height:260px"></div>
  <div class="pad t-title2 bold">6 nights in Kyoto</div>
</div>
<div class="ios-screen" data-screen="cape">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="navbtn" data-go="back"><i class="sym" data-s="chevron.left"></i>Trips</button></div><div class="title">Cape Town</div><div class="trail"></div></div></div>
  <div class="ios-img img-sand mountains r0" style="height:260px"></div>
  <div class="pad t-title2 bold">5 nights in Cape Town</div>
</div>
<div class="ios-layer" data-layer="menu">
  <div class="ios-card p0" style="position:absolute;top:152px;right:74px;width:240px">
    <button class="ios-row" data-close><span class="label">Share</span><i class="sym" data-s="square.and.arrow.up"></i></button>
    <button class="ios-row" data-close><span class="label">Add to favourites</span><i class="sym" data-s="heart"></i></button>
    <div class="bg-fill" style="height:8px"></div>
    <button class="ios-row destructive" data-close><span class="label">Delete</span><i class="sym" data-s="trash"></i></button>
  </div>
</div>`,
      caption: "Swipe the cards: they stop at the left edge. Tap a card to push its detail screen. Tap ••• to open the `Menu`. In the app, a long press on a card shows the same buttons as a context menu."
    },
    { t: "warn", title: "A NavigationLink turns your card blue", text: "A `NavigationLink` is a button, and a button tints its label with the accent colour. All the text in your card turns blue. Add `.buttonStyle(.plain)` to the link to keep your own colours. Do the same when you wrap a card in a `Button`." },

    { t: "h", text: "A Liquid Glass card (iOS 26+)" },
    { t: "p", text: "iOS 26 introduced **Liquid Glass**, a see-through material that blurs and bends the content behind it. Add it to any view with `.glassEffect(_:in:)`. The first parameter is the kind of glass. The second is the shape.\n\nGlass looks best on top of colourful content, like a photo or a map. Use it for small floating cards and controls, not for every card in a list. If your app supports iOS versions before 26, check with `if #available(iOS 26, *)` and fall back to a material such as `.ultraThinMaterial`. The closest thing in Expo is `BlurView` from `expo-blur`." },
    {
      t: "compare",
      title: "A weather card made of glass",
      rnFile: "GlassCard.tsx",
      swiftFile: "GlassCard.swift",
      rn: `import { BlurView } from "expo-blur";
import { ImageBackground } from "react-native";

export function WeatherGlassCard() {
  return (
    <ImageBackground source={require("./sunset.jpg")} style={{ flex: 1, justifyContent: "flex-end" }}>
      <BlurView intensity={40} tint="light" style={styles.card}>
        <Text style={styles.place}>Lisbon</Text>
        <Text style={styles.temp}>21°</Text>
        <Text style={styles.sub}>Sunny all afternoon</Text>
      </BlurView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  card: { margin: 16, padding: 20, borderRadius: 28, overflow: "hidden" },
  // ...place, temp, sub
});`,
      swift: `import SwiftUI

struct WeatherGlassCard: View {
    var body: some View {
        ZStack(alignment: .bottom) {
            Image("sunset")
                .resizable()
                .scaledToFill()
                .ignoresSafeArea()

            VStack(alignment: .leading, spacing: 6) {
                Label("Lisbon", systemImage: "location")
                    .font(.subheadline.weight(.semibold))
                Text("21°")
                    .font(.system(size: 56, weight: .thin))
                Text("Sunny all afternoon")
                    .font(.subheadline)
            }
            .padding(20)
            .frame(maxWidth: .infinity, alignment: .leading)
            .cardGlass()
            .padding(16)
        }
    }
}

extension View {
    @ViewBuilder
    func cardGlass() -> some View {
        if #available(iOS 26, *) {
            glassEffect(.regular, in: .rect(cornerRadius: 28))
        } else {
            background(.ultraThinMaterial, in: .rect(cornerRadius: 28))
        }
    }
}

#Preview {
    WeatherGlassCard()
}`,
      check: "ios",
      note: "`.glassEffect(.regular.interactive(), in: ...)` makes the glass react when the user touches it. Use that for glass that is a button."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="zstack" style="--zalign:end stretch;border-radius:20px;overflow:hidden">
  <div class="ios-img img-sunset mountains r0" style="width:100%;height:340px"></div>
  <div class="vstack leading" style="--gap:6px;margin:16px;padding:20px;border-radius:28px;background:var(--ios-glass);backdrop-filter:blur(14px) saturate(1.6);-webkit-backdrop-filter:blur(14px) saturate(1.6);box-shadow:0 1px 6px rgba(0,0,0,.12),inset 0 0 0 .5px rgba(255,255,255,.4)">
    <div class="hstack t-subheadline semibold" style="--gap:6px"><i class="sym" data-s="location"></i>Lisbon</div>
    <div style="font-size:56px;font-weight:200;line-height:1">21°</div>
    <div class="t-subheadline">Sunny all afternoon</div>
  </div>
</div>`,
      caption: "The card blurs the photo behind it. On a real device, Liquid Glass also bends light at the edges and reacts to movement."
    },

    { t: "h", text: "Cards and VoiceOver" },
    { t: "p", text: "VoiceOver is the screen reader on iOS. By default it stops on every `Text` and `Image` in a card, one at a time. For a card, that is slow and confusing.\n\nIn React Native you set `accessible` on the outer view, so iOS treats it as one element. In SwiftUI, use `.accessibilityElement(children: .combine)`. VoiceOver then reads all the text in the card in one stop, for example \"Lisbon, 4 nights, 4.8\"." },
    {
      t: "compare",
      title: "One VoiceOver stop per card",
      rnFile: "TripSummary.tsx",
      swiftFile: "TripSummaryCard.swift",
      rn: `<Pressable
  accessible
  accessibilityRole="button"
  accessibilityLabel={\`\${trip.city}, \${trip.nights} nights, rated \${trip.rating}\`}
  accessibilityHint="Opens the trip details"
  onPress={openTrip}
  style={styles.card}
>
  <View style={styles.icon}>
    <Ionicons name="airplane" size={24} color="#fff" />
  </View>
  <View style={{ flex: 1 }}>
    <Text style={styles.title}>{trip.city}</Text>
    <Text style={styles.subtitle}>{trip.nights} nights</Text>
  </View>
  <Text>★ {trip.rating}</Text>
</Pressable>`,
      swift: `struct TripSummaryCard: View {
    let city: String
    let nights: Int
    let rating: Double

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: "airplane")
                .font(.title2)
                .foregroundStyle(.white)
                .frame(width: 52, height: 52)
                .background(Color.blue.gradient, in: .rect(cornerRadius: 12))
                .accessibilityHidden(true)
            VStack(alignment: .leading) {
                Text(city)
                    .font(.headline)
                Text("\\(nights) nights")
                    .foregroundStyle(.secondary)
            }
            Spacer()
            Label(rating.formatted(), systemImage: "star.fill")
                .font(.subheadline)
        }
        .padding()
        .background(Color(.secondarySystemGroupedBackground),
                    in: .rect(cornerRadius: 20))
        .accessibilityElement(children: .combine)
        .accessibilityHint("Opens the trip details")
    }
}`,
      check: "ios",
      note: "`.accessibilityHidden(true)` hides the airplane icon from VoiceOver, because it is decoration. Use `.accessibilityElement(children: .ignore)` with `.accessibilityLabel(\"...\")` when you want to write the whole sentence yourself."
    },
    { t: "tip", title: "Let cards grow with the text size", text: "Users can choose bigger text in Settings, and SwiftUI text grows with it. Avoid a fixed height on a card that holds text. Give fixed heights only to images and colour blocks, like the examples on this page, and let the text decide the rest." },
    { t: "tip", title: "Small buttons inside a combined card", text: "If a card has its own small buttons (like the heart), VoiceOver users still need them. Add them as named actions on the card: `.accessibilityAction(named: \"Add to favourites\") { isFavourite.toggle() }`. VoiceOver users find them with a swipe up or down." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`<Card>{children}</Card>`", "`CardView { ... }` with `@ViewBuilder let content: Content`", "Several views in the closure, like JSX children."],
        ["a shared `styles.card`", "a `ViewModifier` + `.cardStyle()`", "Reuse the look without a new container."],
        ["`backgroundColor` + `borderRadius`", "`.background(color, in: .rect(cornerRadius: 20))`", "One modifier for the fill and the shape."],
        ["`shadowColor`, `shadowOpacity`, `shadowRadius`, `shadowOffset`", "`.shadow(color:radius:x:y:)`", "Put the colour opacity inside `color:`, for example `.black.opacity(0.08)`."],
        ["`elevation` (Android)", "none", "SwiftUI runs on Apple platforms only. Use `.shadow`."],
        ["`overflow: \"hidden\"`", "`.clipShape(.rect(cornerRadius:))` or `.clipped()`", "Clip before `.shadow`, or the shadow is cut off too."],
        ["`position: \"absolute\"` + `top`/`right`", "`.overlay(alignment: .topTrailing) { }`", "An overlay never changes the size of the view under it."],
        ["`expo-linear-gradient`", "`LinearGradient(colors:startPoint:endPoint:)`", "Built in. Also `Color.blue.gradient` for a quick soft gradient."],
        ["`expo-image` with a URL", "`AsyncImage(url:)`", "See [Images & icons](#images)."],
        ["`FlatList horizontal`", "`ScrollView(.horizontal) { LazyHStack { } }`", "`LazyHStack` creates cards only when they scroll into view."],
        ["`snapToInterval` + `decelerationRate=\"fast\"`", "`.scrollTargetLayout()` + `.scrollTargetBehavior(.viewAligned)`", "No maths with widths and gaps."],
        ["`contentContainerStyle={{ paddingHorizontal: 16 }}`", "`.contentMargins(.horizontal, 16, for: .scrollContent)`", "The first card starts 16 points in, and snaps there."],
        ["`showsHorizontalScrollIndicator={false}`", "`.scrollIndicators(.hidden)`", ""],
        ["`<Link href asChild><Pressable>`", "`NavigationLink(value:) { card }` + `.buttonStyle(.plain)`", "Plus `.navigationDestination(for:)` on the stack."],
        ["`onLongPress` + `ActionSheetIOS`", "`.contextMenu { buttons }`", "The real iOS menu with a lifted preview."],
        ["`BlurView` (`expo-blur`)", "`.glassEffect()` (iOS 26+) or `.background(.ultraThinMaterial)`", "Check `#available(iOS 26, *)` if you support older versions."],
        ["`accessible` + `accessibilityLabel`", "`.accessibilityElement(children: .combine)`", "VoiceOver reads the whole card in one stop."]
      ]
    },
    { t: "warn", title: "Modifier order: clip first, then shadow", text: "`.clipShape(...)` cuts off everything outside the shape, and that includes a shadow added before it. Always write `.clipShape` first and `.shadow` after it. If the card has no overflowing content, use `.background(color, in: shape)` and skip the clip, like `CardView` does." },

    {
      t: "exercise",
      title: "A step-count card",
      prompt: "Make a `StatCard` with three lines: a `Label` with the title **Steps** and the `figure.walk` icon in grey, the value **8,204** in a large bold font, and **+12% this week** in green. Give it the card look from this page (padding, rounded background, soft shadow), and make VoiceOver read it as one element.",
      hint: "Use a `VStack(alignment: .leading)`. Large and bold is `.font(.title.bold())`. Finish with `.accessibilityElement(children: .combine)`.",
      solution: `struct StatCard: View {
    let title: String
    let value: String
    let change: String

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Label(title, systemImage: "figure.walk")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Text(value)
                .font(.title.bold())
            Text(change)
                .font(.footnote.weight(.semibold))
                .foregroundStyle(.green)
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(.secondarySystemGroupedBackground),
                    in: .rect(cornerRadius: 20))
        .shadow(color: .black.opacity(0.08), radius: 12, x: 0, y: 4)
        .accessibilityElement(children: .combine)
    }
}

#Preview {
    StatCard(title: "Steps", value: "8,204", change: "+12% this week")
        .padding()
}`,
      check: "ios",
      explain: "You will use cards like this on the [Dashboard screen](#dashboard) page, in a grid of stat tiles."
    },
    {
      t: "quiz",
      q: "You wrapped a card in a `NavigationLink`, and now all its text is blue. What fixes it?",
      options: ["`.foregroundStyle(.primary)` on every `Text`", "`.buttonStyle(.plain)` on the link", "`.tint(.clear)` on the card", "Use `onTapGesture` instead of a link"],
      answer: 1,
      why: "A link is a button, and the default button style tints its label. `.buttonStyle(.plain)` keeps your colours and still gives you the tap, the highlight and VoiceOver's button trait."
    },
    {
      t: "quiz",
      q: "Which pair of modifiers makes a horizontal `ScrollView` stop with a card at the leading edge?",
      options: ["`.pagingEnabled()` on the scroll view", "`.snapToInterval(312)` on the stack", "`.scrollTargetLayout()` on the stack and `.scrollTargetBehavior(.viewAligned)` on the scroll view", "`.scrollPosition(id:)` on each card"],
      answer: 2,
      why: "`.scrollTargetLayout()` marks each card as a stop. `.scrollTargetBehavior(.viewAligned)` makes scrolling end on one of those stops. Neither `pagingEnabled` nor `snapToInterval` exists in SwiftUI."
    }
  ]
});

GUIDE.add({
  id: "accordion",
  section: "patterns",
  order: 2,
  title: "Accordion → DisclosureGroup",
  navTitle: "Accordion → DisclosureGroup",
  rn: ["react-native-collapsible", "Animated height", "LayoutAnimation", "SectionList headers", "recursive tree component"],
  swift: ["DisclosureGroup", "isExpanded", "Binding(get:set:)", "withAnimation", "DisclosureGroupStyle", "Section(isExpanded:)", "OutlineGroup", "List(children:)"],
  summary: "React Native has no accordion, so you install a package or animate a height yourself. SwiftUI has `DisclosureGroup` built in. This page covers FAQ lists, opening from code, one-open-at-a-time, a custom animated accordion, collapsible list sections and trees.",
  minutes: 20,
  blocks: [
    { t: "h", text: "The basic DisclosureGroup" },
    { t: "p", text: "In React Native, an accordion is a header you can tap and a body that opens and closes. There is no built-in component. You install `react-native-collapsible`, or you measure the content and animate its height with Reanimated.\n\nIn SwiftUI, use `DisclosureGroup`. You give it a title and the content. It draws the chevron, animates the open and close, and tells VoiceOver if it is open. You do not measure anything.\n\nHere is a help screen with three questions. Each question opens on its own." },
    {
      t: "compare",
      title: "An FAQ list",
      rnFile: "app/help.tsx",
      swiftFile: "HelpView.swift",
      rn: `import { useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import Collapsible from "react-native-collapsible";
import { Ionicons } from "@expo/vector-icons";

type Faq = { id: string; question: string; answer: string };

function FaqItem({ faq }: { faq: Faq }) {
  const [collapsed, setCollapsed] = useState(true);

  return (
    <View style={styles.item}>
      <Pressable style={styles.header} onPress={() => setCollapsed(!collapsed)}>
        <Text style={styles.question}>{faq.question}</Text>
        <Ionicons name={collapsed ? "chevron-forward" : "chevron-down"} size={16} />
      </Pressable>
      <Collapsible collapsed={collapsed}>
        <Text style={styles.answer}>{faq.answer}</Text>
      </Collapsible>
    </View>
  );
}

export default function Help() {
  return (
    <FlatList
      data={faqs}
      keyExtractor={(faq) => faq.id}
      renderItem={({ item }) => <FaqItem faq={item} />}
    />
  );
}
// ...styles for item, header, question and answer`,
      swift: `import SwiftUI

struct Faq: Identifiable {
    let id = UUID()
    let question: String
    let answer: String
}

struct HelpView: View {
    let faqs = [
        Faq(question: "When will my order arrive?",
            answer: "Most orders arrive in 2 to 4 working days."),
        Faq(question: "Can I change my address?",
            answer: "Yes, until the order is packed. Open the order and tap Edit."),
        Faq(question: "How do I return an item?",
            answer: "Start a return from your orders within 30 days.")
    ]

    var body: some View {
        NavigationStack {
            List(faqs) { faq in
                DisclosureGroup(faq.question) {
                    Text(faq.answer)
                        .foregroundStyle(.secondary)
                }
            }
            .navigationTitle("Help")
        }
    }
}

#Preview {
    HelpView()
}`,
      check: "ios",
      note: "In a `List`, each view inside the content becomes its own indented row under the title. Here there is one `Text`, so each answer is one row."
    },
    {
      t: "preview",
      height: 520,
      html: `<div class="ios-nav"><div class="large">Help</div></div>
<div class="ios-list">
  <div class="ios-group">
    <details class="ios-disclosure"><summary class="ios-row"><span class="label">When will my order arrive?</span><i class="sym disc" data-s="chevron.right"></i></summary><div class="disc-body">Most orders arrive in 2 to 4 working days.</div></details>
    <details class="ios-disclosure"><summary class="ios-row"><span class="label">Can I change my address?</span><i class="sym disc" data-s="chevron.right"></i></summary><div class="disc-body">Yes, until the order is packed. Open the order and tap Edit.</div></details>
    <details class="ios-disclosure"><summary class="ios-row"><span class="label">How do I return an item?</span><i class="sym disc" data-s="chevron.right"></i></summary><div class="disc-body">Start a return from your orders within 30 days.</div></details>
  </div>
</div>`,
      caption: "Tap a question. The chevron turns and the answer slides in. Each group keeps its own open state."
    },
    { t: "rn", title: "No package and no height maths", text: "`react-native-collapsible` measures the hidden content and animates its height. `DisclosureGroup` does this for you, because SwiftUI's layout system already knows the size of every view.\n\nEach `DisclosureGroup` also keeps its own open state, like an uncontrolled input in React. You only add `@State` when you need to read the state or change it from code. That is the next section." },

    { t: "h", text: "Opening and closing from code" },
    { t: "p", text: "Pass `isExpanded:` with a binding when you want control. This is like a controlled component in React: your state says if it is open, and the group writes to it when the user taps.\n\nYou can also give the group a custom label with `label: { }`, for example a `Label` with an icon." },
    {
      t: "compare",
      title: "A checkout summary you can open with a button",
      rnFile: "Checkout.tsx",
      swiftFile: "CheckoutView.swift",
      rn: `export default function Checkout() {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <ScrollView>
      <View style={styles.group}>
        <Pressable style={styles.row} onPress={() => setShowDetails(!showDetails)}>
          <Ionicons name="list" size={18} color="#007AFF" />
          <Text style={{ flex: 1 }}>Order details</Text>
          <Ionicons name={showDetails ? "chevron-down" : "chevron-forward"} size={16} />
        </Pressable>
        <Collapsible collapsed={!showDetails}>
          <Row label="Subtotal" value="$48.00" />
          <Row label="Delivery" value="$4.99" />
          <Row label="Tax" value="$3.84" />
        </Collapsible>
        <Row label="Total" value="$56.83" />
      </View>
      <Button
        title={showDetails ? "Hide details" : "Show details"}
        onPress={() => setShowDetails(!showDetails)}
      />
    </ScrollView>
  );
}`,
      swift: `struct CheckoutView: View {
    @State private var showDetails = false

    var body: some View {
        Form {
            Section {
                DisclosureGroup(isExpanded: $showDetails) {
                    LabeledContent("Subtotal", value: "$48.00")
                    LabeledContent("Delivery", value: "$4.99")
                    LabeledContent("Tax", value: "$3.84")
                } label: {
                    Label("Order details", systemImage: "list.bullet")
                }
                LabeledContent("Total", value: "$56.83")
            }

            Section {
                Button(showDetails ? "Hide details" : "Show details") {
                    withAnimation {
                        showDetails.toggle()
                    }
                }
            }
        }
    }
}

#Preview {
    CheckoutView()
}`,
      check: "ios",
      note: "`withAnimation { }` animates a change that your code makes. When the user taps the row, `DisclosureGroup` animates by itself. `LabeledContent` draws a title on the left and a grey value on the right, like a settings row."
    },

    { t: "h", text: "Only one open at a time" },
    { t: "p", text: "Many FAQ screens close the open question when you open another one. Keep one optional id in state: the id of the open item, or `nil` when all are closed.\n\nThen build a binding for each row with `Binding(get:set:)`. This is a binding you write by hand. `get` answers \"is this row open?\". `set` runs when the user taps the row, with `true` to open or `false` to close." },
    {
      t: "compare",
      title: "One openID drives every row",
      rnFile: "SingleOpenFaq.tsx",
      swiftFile: "SingleOpenFaqView.swift",
      rn: `export function SingleOpenFaq({ faqs }: { faqs: Faq[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <FlatList
      data={faqs}
      keyExtractor={(faq) => faq.id}
      renderItem={({ item }) => {
        const isOpen = openId === item.id;
        return (
          <View style={styles.item}>
            <Pressable
              style={styles.header}
              onPress={() => setOpenId(isOpen ? null : item.id)}
            >
              <Text style={styles.question}>{item.question}</Text>
              <Ionicons name={isOpen ? "chevron-down" : "chevron-forward"} size={16} />
            </Pressable>
            <Collapsible collapsed={!isOpen}>
              <Text style={styles.answer}>{item.answer}</Text>
            </Collapsible>
          </View>
        );
      }}
    />
  );
}`,
      swift: `import SwiftUI

struct Faq: Identifiable {
    let id = UUID()
    let question: String
    let answer: String
}

struct SingleOpenFaqView: View {
    let faqs: [Faq]
    @State private var openID: Faq.ID?

    var body: some View {
        List(faqs) { faq in
            DisclosureGroup(faq.question, isExpanded: isOpen(faq)) {
                Text(faq.answer)
                    .foregroundStyle(.secondary)
            }
        }
    }

    func isOpen(_ faq: Faq) -> Binding<Bool> {
        Binding(
            get: { openID == faq.id },
            set: { open in
                withAnimation {
                    openID = open ? faq.id : nil
                }
            }
        )
    }
}

#Preview {
    SingleOpenFaqView(faqs: [
        Faq(question: "When will my order arrive?",
            answer: "Most orders arrive in 2 to 4 working days."),
        Faq(question: "Can I change my address?",
            answer: "Yes, until the order is packed."),
        Faq(question: "How do I return an item?",
            answer: "Start a return from your orders within 30 days.")
    ])
}`,
      check: "ios",
      note: "`Faq.ID` is the type of `Faq`'s `id` property, here `UUID`. Writing `Faq.ID?` means \"an id, or nothing\"."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-group">
  <details class="ios-disclosure" name="single-faq" open><summary class="ios-row"><span class="label">When will my order arrive?</span><i class="sym disc" data-s="chevron.right"></i></summary><div class="disc-body">Most orders arrive in 2 to 4 working days.</div></details>
  <details class="ios-disclosure" name="single-faq"><summary class="ios-row"><span class="label">Can I change my address?</span><i class="sym disc" data-s="chevron.right"></i></summary><div class="disc-body">Yes, until the order is packed.</div></details>
  <details class="ios-disclosure" name="single-faq"><summary class="ios-row"><span class="label">How do I return an item?</span><i class="sym disc" data-s="chevron.right"></i></summary><div class="disc-body">Start a return from your orders within 30 days.</div></details>
</div>`,
      caption: "Open another question and the first one closes, because only one id can be stored in `openID`."
    },
    { t: "tip", title: "Open many, with Expand all", text: "To let several rows be open and still control them, store a `Set<Faq.ID>` instead of one optional id. `get` checks `expanded.contains(faq.id)`, and `set` inserts or removes the id. The exercise at the end of this page builds this." },

    { t: "h", text: "A custom animated accordion" },
    { t: "p", text: "Sometimes the design is not a list row. For example, each item is a card with a round icon, and a chevron that turns when it opens. Build it yourself from three parts:\n\nA `Button` for the header. An `if isOpen` for the content. And `withAnimation` around the state change. `withAnimation` runs a state change inside an animation, so every view that depends on that state animates: the chevron turns, the content appears and the card grows.\n\n`.transition(...)` says how a view enters and leaves when an `if` adds or removes it. Here the content fades in and slides down from the top." },
    {
      t: "compare",
      title: "Accordion cards with a turning chevron",
      rnFile: "AccordionCard.tsx",
      swiftFile: "AccordionCard.swift",
      rn: `import Animated, {
  FadeIn, FadeOut, LinearTransition, useAnimatedStyle, withTiming,
} from "react-native-reanimated";

export function AccordionCard({ title, icon, colour, children }: Props) {
  const [open, setOpen] = useState(false);
  const chevron = useAnimatedStyle(() => ({
    transform: [{ rotate: withTiming(open ? "90deg" : "0deg") }],
  }));

  return (
    <Animated.View layout={LinearTransition} style={styles.card}>
      <Pressable style={styles.header} onPress={() => setOpen(!open)}>
        <View style={[styles.icon, { backgroundColor: colour }]}>
          <Ionicons name={icon} size={18} color="#fff" />
        </View>
        <Text style={styles.title}>{title}</Text>
        <Animated.View style={chevron}>
          <Ionicons name="chevron-forward" size={16} color="#007AFF" />
        </Animated.View>
      </Pressable>
      {open && (
        <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.body}>
          {children}
        </Animated.View>
      )}
    </Animated.View>
  );
}

// <AccordionCard title="Watering" icon="water" colour="#007AFF">...</AccordionCard>`,
      swift: `import SwiftUI

struct AccordionCard<Content: View>: View {
    let title: String
    let systemImage: String
    let colour: Color
    @ViewBuilder let content: Content
    @State private var isOpen = false

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Button {
                withAnimation(.snappy) {
                    isOpen.toggle()
                }
            } label: {
                HStack(spacing: 12) {
                    Image(systemName: systemImage)
                        .foregroundStyle(.white)
                        .frame(width: 32, height: 32)
                        .background(colour, in: .circle)
                    Text(title)
                        .font(.headline)
                    Spacer()
                    Image(systemName: "chevron.right")
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(.tint)
                        .rotationEffect(.degrees(isOpen ? 90 : 0))
                }
                .padding(16)
                .contentShape(.rect)
            }
            .buttonStyle(.plain)
            .accessibilityValue(isOpen ? "Expanded" : "Collapsed")

            if isOpen {
                content
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .padding([.horizontal, .bottom], 16)
                    .transition(.opacity.combined(with: .move(edge: .top)))
            }
        }
        .background(Color(.secondarySystemGroupedBackground),
                    in: .rect(cornerRadius: 20))
        .clipShape(.rect(cornerRadius: 20))
    }
}

struct CareGuideView: View {
    var body: some View {
        ScrollView {
            VStack(spacing: 12) {
                AccordionCard(title: "Watering", systemImage: "drop.fill", colour: .blue) {
                    Text("Water once a week. Let the top of the soil dry out first.")
                }
                AccordionCard(title: "Light", systemImage: "sun.max.fill", colour: .orange) {
                    Text("Bright, indirect light. Keep it out of strong afternoon sun.")
                }
                AccordionCard(title: "Feeding", systemImage: "leaf.fill", colour: .green) {
                    Text("Feed every two weeks in spring and summer.")
                }
            }
            .padding()
        }
        .background(Color(.systemGroupedBackground))
    }
}

#Preview {
    CareGuideView()
}`,
      check: "ios",
      note: "`.contentShape(.rect)` makes the whole header row tappable, including the empty space from the `Spacer`. `.accessibilityValue` tells VoiceOver if the card is open, which `DisclosureGroup` would do for you."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="vstack stretch" style="--gap:12px">
  <div><details class="ios-disclosure ios-card p0" open><summary class="ios-row" style="padding:16px"><span class="ios-icon bg-blue" style="width:32px;height:32px;border-radius:16px"><i class="sym" data-s="drop.fill"></i></span><span class="label t-headline">Watering</span><i class="sym disc" data-s="chevron.right"></i></summary><div class="disc-body">Water once a week. Let the top of the soil dry out first.</div></details></div>
  <div><details class="ios-disclosure ios-card p0"><summary class="ios-row" style="padding:16px"><span class="ios-icon bg-orange" style="width:32px;height:32px;border-radius:16px"><i class="sym" data-s="sun.max.fill"></i></span><span class="label t-headline">Light</span><i class="sym disc" data-s="chevron.right"></i></summary><div class="disc-body">Bright, indirect light. Keep it out of strong afternoon sun.</div></details></div>
  <div><details class="ios-disclosure ios-card p0"><summary class="ios-row" style="padding:16px"><span class="ios-icon bg-green" style="width:32px;height:32px;border-radius:16px"><i class="sym" data-s="leaf.fill"></i></span><span class="label t-headline">Feeding</span><i class="sym disc" data-s="chevron.right"></i></summary><div class="disc-body">Feed every two weeks in spring and summer.</div></details></div>
</div>`,
      caption: "Tap a card. The chevron turns 90 degrees and the text fades in, from one `withAnimation` call."
    },
    { t: "rn", title: "One animation call instead of three", text: "With Reanimated you animate each part on its own: a rotation style for the chevron, `entering` and `exiting` for the body, and `layout` for the card size.\n\nIn SwiftUI you change the state once, inside `withAnimation`. SwiftUI compares the old and new screen and animates every difference. The [Animations & gestures](#animations) page goes deeper." },
    { t: "h3", text: "Or: restyle DisclosureGroup itself" },
    { t: "p", text: "If you like `DisclosureGroup` but not its look, write a `DisclosureGroupStyle`. You keep the `isExpanded:` binding and the built-in VoiceOver support, and you draw the header and the body yourself. The `configuration` gives you the `label`, the `content` and the `isExpanded` binding." },
    {
      t: "code",
      file: "CardDisclosureStyle.swift",
      check: "ios",
      code: `struct CardDisclosureStyle: DisclosureGroupStyle {
    func makeBody(configuration: Configuration) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Button {
                withAnimation(.snappy) {
                    configuration.isExpanded.toggle()
                }
            } label: {
                HStack {
                    configuration.label
                        .font(.headline)
                    Spacer()
                    Image(systemName: "chevron.right")
                        .foregroundStyle(.tint)
                        .rotationEffect(.degrees(configuration.isExpanded ? 90 : 0))
                }
                .contentShape(.rect)
            }
            .buttonStyle(.plain)

            if configuration.isExpanded {
                configuration.content
                    .foregroundStyle(.secondary)
            }
        }
        .padding(16)
        .background(Color(.secondarySystemGroupedBackground),
                    in: .rect(cornerRadius: 20))
    }
}

struct ShippingInfo: View {
    var body: some View {
        VStack(spacing: 12) {
            DisclosureGroup("Delivery") {
                Text("Free delivery on orders over $50.")
            }
            DisclosureGroup("Returns") {
                Text("Free returns within 30 days.")
            }
        }
        .disclosureGroupStyle(CardDisclosureStyle())
        .padding()
    }
}`,
      note: "Like `.toggleStyle`, `.disclosureGroupStyle` on the `VStack` applies to every group inside it."
    },

    { t: "h", text: "Collapsible sections in a List" },
    { t: "p", text: "iOS 17 added `Section(_:isExpanded:)`. It turns a whole list section into an accordion: tap the header and all its rows hide. Use it with `.listStyle(.sidebar)`. That list style draws the section header with a chevron that the user can tap.\n\nIn React Native you would build this with a `SectionList`, a set of collapsed titles, and empty `data` for the collapsed sections." },
    {
      t: "compare",
      title: "A music library with collapsible sections",
      rnFile: "Library.tsx",
      swiftFile: "LibraryView.swift",
      rn: `export default function Library() {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set(["Albums"]));

  function toggle(title: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  }

  return (
    <SectionList
      sections={sections.map((s) => ({ ...s, data: collapsed.has(s.title) ? [] : s.data }))}
      keyExtractor={(item) => item}
      renderSectionHeader={({ section }) => (
        <Pressable style={styles.header} onPress={() => toggle(section.title)}>
          <Text style={styles.headerText}>{section.title}</Text>
          <Ionicons
            name={collapsed.has(section.title) ? "chevron-forward" : "chevron-down"}
            size={16}
          />
        </Pressable>
      )}
      renderItem={({ item }) => <Text style={styles.row}>{item}</Text>}
    />
  );
}`,
      swift: `struct LibraryView: View {
    @State private var showPlaylists = true
    @State private var showAlbums = false

    var body: some View {
        NavigationStack {
            List {
                Section("Playlists", isExpanded: $showPlaylists) {
                    Label("Morning run", systemImage: "music.note")
                    Label("Focus", systemImage: "music.note")
                    Label("Road trip", systemImage: "music.note")
                }
                Section("Albums", isExpanded: $showAlbums) {
                    Label("Blue Hours", systemImage: "music.note")
                    Label("Coastline", systemImage: "music.note")
                }
            }
            .listStyle(.sidebar)
            .navigationTitle("Library")
        }
    }
}

#Preview {
    LibraryView()
}`,
      check: "ios",
      note: "Each section has its own `Bool`. To remember which sections are open after the app restarts, store the `Bool`s with `@AppStorage` instead of `@State`. See [AsyncStorage, SecureStore & SwiftData](#storage)."
    },

    { t: "h", text: "Trees: OutlineGroup and List(children:)" },
    { t: "p", text: "Some data is a tree: folders inside folders, or categories with sub-categories. In React Native you write a component that renders itself for each child, and every level keeps its own open state.\n\nIn SwiftUI, give your type an optional `children` array. Then pass its key path to `List(_:children:)`. A **key path**, like `\\.children`, points to a property of a type. You write it with a backslash. Every item with children gets a chevron. Items whose `children` is `nil` are leaves, with no chevron." },
    {
      t: "compare",
      title: "A file browser",
      rnFile: "TreeRow.tsx",
      swiftFile: "FilesView.swift",
      rn: `type Node = { id: string; name: string; children?: Node[] };

function TreeRow({ node, depth = 0 }: { node: Node; depth?: number }) {
  const [open, setOpen] = useState(false);
  const isFolder = node.children !== undefined;

  return (
    <View>
      <Pressable
        style={[styles.row, { paddingLeft: 16 + depth * 20 }]}
        onPress={() => isFolder && setOpen(!open)}
      >
        <Ionicons name={isFolder ? "folder" : "document-text"} size={18} />
        <Text style={styles.name}>{node.name}</Text>
        {isFolder && <Ionicons name={open ? "chevron-down" : "chevron-forward"} size={14} />}
      </Pressable>
      {open && node.children?.map((child) => (
        <TreeRow key={child.id} node={child} depth={depth + 1} />
      ))}
    </View>
  );
}

export default function Files() {
  return <ScrollView>{files.map((f) => <TreeRow key={f.id} node={f} />)}</ScrollView>;
}`,
      swift: `import SwiftUI

struct FileItem: Identifiable {
    let id = UUID()
    let name: String
    var children: [FileItem]? = nil
}

struct FilesView: View {
    let files = [
        FileItem(name: "Documents", children: [
            FileItem(name: "Invoices", children: [
                FileItem(name: "March.pdf"),
                FileItem(name: "April.pdf")
            ]),
            FileItem(name: "Notes.txt")
        ]),
        FileItem(name: "Photos", children: [
            FileItem(name: "Beach.jpg")
        ]),
        FileItem(name: "Todo.txt")
    ]

    var body: some View {
        NavigationStack {
            List(files, children: \\.children) { item in
                Label(item.name,
                      systemImage: item.children == nil ? "doc.text" : "folder")
            }
            .navigationTitle("Files")
        }
    }
}

#Preview {
    FilesView()
}`,
      check: "ios",
      note: "An empty folder should have `children: []`, not `nil`. An empty array still shows a chevron, so the user can see it is a folder."
    },
    {
      t: "preview",
      height: 560,
      html: `<div class="ios-nav"><div class="large">Files</div></div>
<div class="ios-list">
  <div class="ios-group">
    <details class="ios-disclosure" open>
      <summary class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="folder"></i>Documents</span></span><i class="sym disc" data-s="chevron.right"></i></summary>
      <div style="padding-left:28px">
        <details class="ios-disclosure">
          <summary class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="folder"></i>Invoices</span></span><i class="sym disc" data-s="chevron.right"></i></summary>
          <div style="padding-left:28px">
            <div class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="doc.text"></i>March.pdf</span></span></div>
            <div class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="doc.text"></i>April.pdf</span></span></div>
          </div>
        </details>
        <div class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="doc.text"></i>Notes.txt</span></span></div>
      </div>
    </details>
    <details class="ios-disclosure">
      <summary class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="folder"></i>Photos</span></span><i class="sym disc" data-s="chevron.right"></i></summary>
      <div style="padding-left:28px">
        <div class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="photo"></i>Beach.jpg</span></span></div>
      </div>
    </details>
    <div class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="doc.text"></i>Todo.txt</span></span></div>
  </div>
</div>`,
      caption: "Open **Invoices** inside **Documents**. Each level is indented, and leaves like **Todo.txt** have no chevron."
    },
    { t: "p", text: "`List(_:children:)` fills the whole list with the tree. To put a tree inside one section, next to other rows, use `OutlineGroup`. It takes the same data and key path." },
    {
      t: "code",
      file: "SidebarTree.swift",
      check: "ios",
      code: `struct FileItem: Identifiable {
    let id = UUID()
    let name: String
    var children: [FileItem]? = nil
}

struct SidebarTree: View {
    let folders: [FileItem]

    var body: some View {
        List {
            Section {
                Label("Recents", systemImage: "clock")
                Label("Shared", systemImage: "person.2")
            }
            Section("On my iPhone") {
                OutlineGroup(folders, children: \\.children) { item in
                    Label(item.name, systemImage: "folder")
                }
            }
        }
    }
}`
    },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`<Collapsible collapsed={...}>`", "`DisclosureGroup(\"Title\") { content }`", "Built in. No package and no height measuring."],
        ["header `Pressable` + chevron icon", "the title, or `label: { Label(...) }`", "The chevron and the tap area are included."],
        ["`collapsed={!open}` (controlled)", "`isExpanded: $open`", "Leave it out and each group keeps its own state."],
        ["`useState<string | null>` for the open id", "`@State var openID: Item.ID?` + `Binding(get:set:)`", "Only one row can be open."],
        ["a `Set` of open ids", "`@State var expanded: Set<Item.ID>`", "Several open rows that you can still control."],
        ["`Animated` height, `LayoutAnimation`", "`withAnimation { state change }`", "Every view that depends on the state animates."],
        ["`rotate` with `withTiming`", "`.rotationEffect(.degrees(isOpen ? 90 : 0))`", "Animated by the same `withAnimation`."],
        ["`entering={FadeIn}`, `exiting={FadeOut}`", "`.transition(.opacity)`", "Combine with `.combined(with: .move(edge: .top))`."],
        ["`layout={LinearTransition}`", "nothing", "Parent stacks animate their new size automatically."],
        ["a custom styled header", "`DisclosureGroupStyle` + `.disclosureGroupStyle()`", "Keeps the binding and VoiceOver support."],
        ["`SectionList` with collapsible headers", "`Section(\"Title\", isExpanded: $open)` + `.listStyle(.sidebar)`", "iOS 17+."],
        ["a recursive `TreeRow` component", "`List(items, children: \\.children)` or `OutlineGroup`", "Optional `children` array: `nil` means a leaf."],
        ["`accessibilityState={{ expanded }}`", "automatic in `DisclosureGroup`", "In a custom accordion, add `.accessibilityValue(...)`."]
      ]
    },
    { t: "warn", title: "The empty part of a custom header does not react to taps", text: "In a custom accordion, a `Button` label made of an `HStack` with a `Spacer` only reacts where something is drawn: the icon and the text. The empty space in the middle does nothing. Add `.contentShape(.rect)` to the label to make the whole row tappable." },
    { t: "warn", title: "Closed content is removed", text: "In a custom accordion, `if isOpen { ... }` removes the content when it closes. Any `@State` inside the content (for example text typed into a field) is lost. If the content holds input, keep that state in the parent view and pass it down with a binding." },

    {
      t: "exercise",
      title: "Expand all and Collapse all",
      prompt: "Make a `FaqListView` that shows a list of `Faq` items with `DisclosureGroup`. Several rows can be open at once. Add a toolbar button that says **Expand all** when any row is closed, and **Collapse all** when every row is open. The button opens or closes every row with an animation.",
      hint: "Store `@State private var expanded: Set<Faq.ID> = []`. Build each row's binding with `Binding(get: { expanded.contains(faq.id) }, set: { ... })`. All rows are open when `expanded.count == faqs.count`.",
      solution: `struct Faq: Identifiable {
    let id = UUID()
    let question: String
    let answer: String
}

struct FaqListView: View {
    let faqs = [
        Faq(question: "When will my order arrive?", answer: "In 2 to 4 working days."),
        Faq(question: "Can I change my address?", answer: "Yes, until the order is packed."),
        Faq(question: "How do I return an item?", answer: "Start a return within 30 days.")
    ]
    @State private var expanded: Set<Faq.ID> = []

    var allOpen: Bool {
        expanded.count == faqs.count
    }

    var body: some View {
        NavigationStack {
            List(faqs) { faq in
                DisclosureGroup(faq.question, isExpanded: binding(for: faq)) {
                    Text(faq.answer)
                }
            }
            .navigationTitle("Help")
            .toolbar {
                Button(allOpen ? "Collapse all" : "Expand all") {
                    withAnimation {
                        expanded = allOpen ? [] : Set(faqs.map(\\.id))
                    }
                }
            }
        }
    }

    func binding(for faq: Faq) -> Binding<Bool> {
        Binding(
            get: { expanded.contains(faq.id) },
            set: { isOpen in
                if isOpen {
                    expanded.insert(faq.id)
                } else {
                    expanded.remove(faq.id)
                }
            }
        )
    }
}

#Preview {
    FaqListView()
}`,
      check: "ios",
      explain: "`faqs.map(\\.id)` uses a key path as a function: it reads the `id` of every item. `Set(...)` turns the array of ids into a set."
    },
    {
      t: "quiz",
      q: "You want a button somewhere else on the screen to open a `DisclosureGroup`. What do you add?",
      options: ["`.onTapGesture` on the group", "A `ref` to the group, then call `.open()`", "An `isExpanded:` binding to a `@State` Bool", "`.disclosureGroupStyle(.expanded)`"],
      answer: 2,
      why: "With `isExpanded: $isOpen`, your state decides if the group is open. The button changes `isOpen`, and the group follows. SwiftUI has no refs to call methods on views."
    },
    {
      t: "quiz",
      q: "Your `Category` type has `var children: [Category]?`. Which view shows a tree with chevrons for every level?",
      options: ["`List(categories, children: \\.children) { ... }`", "`List(categories) { DisclosureGroup { ... } }` with no other code", "`ForEach(categories, id: \\.children)`", "`ScrollView(.tree)`"],
      answer: 0,
      why: "`List(_:children:)` follows the `children` key path at every level. Items with `nil` children become leaves."
    }
  ]
});

GUIDE.add({
  id: "dashboard",
  section: "patterns",
  order: 3,
  title: "Dashboard screen",
  navTitle: "Dashboard",
  rn: ["flexWrap grid", "react-native-gifted-charts", "victory-native", "RefreshControl", "useWindowDimensions"],
  swift: ["LazyVGrid", "Swift Charts", "BarMark", "LineMark", "AreaMark", "SectorMark", "Gauge", ".refreshable", "horizontalSizeClass", "ViewThatFits"],
  summary: "Build a full dashboard: a greeting header, stat tiles in a grid, bar, line and donut charts with Apple's built-in Swift Charts, a recent activity list, pull to refresh, a loading state, and a layout that adapts to iPad.",
  minutes: 30,
  blocks: [
    { t: "h", text: "Header and stat tiles" },
    { t: "p", text: "A dashboard is one long scrolling screen made of blocks: a header, a row of numbers, some charts and a list. In React Native you build it with a `ScrollView`, `View`s with `flexWrap` for the tiles, and a chart package such as `react-native-gifted-charts` or `victory-native`.\n\nIn SwiftUI you use a `ScrollView` with a `VStack`, a `LazyVGrid` for the tiles, and **Swift Charts** for the charts. Swift Charts is Apple's chart framework. It is part of iOS, so there is nothing to install, and you write charts the same way you write views.\n\nStart with the top of the screen: a greeting with today's date, an avatar, and four stat tiles in two columns." },
    {
      t: "compare",
      title: "Greeting header and a grid of tiles",
      rnFile: "app/(tabs)/index.tsx",
      swiftFile: "DashboardView.swift",
      rn: `import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const stats = [
  { id: "rev", title: "Revenue", value: "$12.4k", change: 0.12, icon: "cash", colour: "#34C759" },
  { id: "ord", title: "Orders", value: "318", change: 0.05, icon: "cube", colour: "#007AFF" },
  { id: "vis", title: "Visitors", value: "4,210", change: -0.03, icon: "people", colour: "#FF9500" },
  { id: "avg", title: "Avg. order", value: "$39", change: 0.08, icon: "cart", colour: "#AF52DE" },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long", day: "numeric", month: "long",
  });

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.date}>{today}</Text>
          <Text style={styles.greeting}>{greeting()}, Ada</Text>
        </View>
        <View style={styles.avatar}><Text style={styles.avatarText}>A</Text></View>
      </View>

      <View style={styles.grid}>
        {stats.map((s) => (
          <View key={s.id} style={styles.tile}>
            <View style={styles.tileLabel}>
              <Ionicons name={s.icon} size={14} color={s.colour} />
              <Text style={styles.tileTitle}>{s.title}</Text>
            </View>
            <Text style={styles.tileValue}>{s.value}</Text>
            <Text style={{ fontWeight: "600", color: s.change >= 0 ? "#34C759" : "#FF3B30" }}>
              {s.change >= 0 ? "+" : ""}{Math.round(s.change * 100)}%
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tile: { width: "48%", padding: 14, borderRadius: 18, backgroundColor: "#fff" },
  // ...header, avatar and text styles
});`,
      swift: `import SwiftUI

struct Stat: Identifiable {
    let id = UUID()
    let title: String
    let value: String
    let change: Double          // 0.12 means +12%
    let systemImage: String
    let colour: Color
}

struct StatTile: View {
    let stat: Stat

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Label {
                Text(stat.title)
                    .foregroundStyle(.secondary)
            } icon: {
                Image(systemName: stat.systemImage)
                    .foregroundStyle(stat.colour)
            }
            .font(.footnote)

            Text(stat.value)
                .font(.title.bold())
                .monospacedDigit()

            Text(stat.change, format: .percent.precision(.fractionLength(0))
                                         .sign(strategy: .always()))
                .font(.footnote.weight(.semibold))
                .foregroundStyle(stat.change >= 0 ? Color.green : Color.red)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .background(Color(.secondarySystemGroupedBackground),
                    in: .rect(cornerRadius: 18))
        .accessibilityElement(children: .combine)
    }
}

struct DashboardHeader: View {
    let name: String

    var greeting: String {
        switch Calendar.current.component(.hour, from: .now) {
        case 5..<12: "Good morning"
        case 12..<18: "Good afternoon"
        default: "Good evening"
        }
    }

    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 2) {
                Text(Date.now, format: .dateTime.weekday(.wide).day().month(.wide))
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                Text("\\(greeting), \\(name)")
                    .font(.title2.bold())
            }
            Spacer()
            Text(name.prefix(1))
                .font(.headline)
                .foregroundStyle(.white)
                .frame(width: 44, height: 44)
                .background(Color.indigo.gradient, in: .circle)
        }
    }
}

struct DashboardView: View {
    let stats = [
        Stat(title: "Revenue", value: "$12.4k", change: 0.12, systemImage: "dollarsign", colour: .green),
        Stat(title: "Orders", value: "318", change: 0.05, systemImage: "shippingbox", colour: .blue),
        Stat(title: "Visitors", value: "4,210", change: -0.03, systemImage: "person.2", colour: .orange),
        Stat(title: "Avg. order", value: "$39", change: 0.08, systemImage: "cart", colour: .purple)
    ]
    let columns = [
        GridItem(.flexible(), spacing: 12),
        GridItem(.flexible(), spacing: 12)
    ]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                DashboardHeader(name: "Ada")
                LazyVGrid(columns: columns, spacing: 12) {
                    ForEach(stats) { stat in
                        StatTile(stat: stat)
                    }
                }
            }
            .padding()
        }
        .background(Color(.systemGroupedBackground))
    }
}

#Preview {
    DashboardView()
}`,
      check: "ios",
      note: "`.monospacedDigit()` gives every digit the same width, so numbers do not jump when they change. The `switch` in `greeting` returns a value from each `case`, which Swift allows when each case is a single expression."
    },
    {
      t: "preview",
      height: 480,
      html: `<div class="vstack stretch pad" style="--gap:20px">
  <div class="hstack" style="--gap:12px">
    <div class="vstack leading grow" style="--gap:2px">
      <div class="t-subheadline secondary">Wednesday 30 December</div>
      <div class="t-title2 bold">Good morning, Ada</div>
    </div>
    <div class="ios-avatar" style="width:44px;height:44px;--img:linear-gradient(135deg,var(--ios-indigo),var(--ios-purple))">A</div>
  </div>
  <div class="ios-grid" style="--cols:2">
    <div class="ios-card flat" style="padding:14px;border-radius:18px"><div class="ios-stat"><div class="k"><i class="sym c-green" data-s="dollarsign"></i>Revenue</div><div class="v">$12.4k</div><div class="d c-green">+12%</div></div></div>
    <div class="ios-card flat" style="padding:14px;border-radius:18px"><div class="ios-stat"><div class="k"><i class="sym c-blue" data-s="shippingbox"></i>Orders</div><div class="v">318</div><div class="d c-green">+5%</div></div></div>
    <div class="ios-card flat" style="padding:14px;border-radius:18px"><div class="ios-stat"><div class="k"><i class="sym c-orange" data-s="person.2"></i>Visitors</div><div class="v">4,210</div><div class="d c-red">-3%</div></div></div>
    <div class="ios-card flat" style="padding:14px;border-radius:18px"><div class="ios-stat"><div class="k"><i class="sym c-purple" data-s="cart"></i>Avg. order</div><div class="v">$39</div><div class="d c-green">+8%</div></div></div>
  </div>
</div>`,
      caption: "The header and the four `StatTile`s in a two-column `LazyVGrid`. Green and red come from the sign of `change`."
    },
    { t: "rn", title: "Columns instead of percentages", text: "In React Native, a two-column grid is `flexWrap: \"wrap\"` plus a width like `\"48%\"`, and you adjust the percentage until the gap fits.\n\nIn SwiftUI you describe the columns. `[GridItem(.flexible()), GridItem(.flexible())]` means two columns that share the width equally. `spacing:` sets the gap. `LazyVGrid` then places the tiles row by row. *Lazy* means it creates tiles only when they scroll into view, like `FlatList`." },

    { t: "h", text: "Bar charts with Swift Charts" },
    { t: "p", text: "Add `import Charts` at the top of the file. A chart is a `Chart` view with **marks** inside. A mark is one shape for one data point: `BarMark` for a bar, `LineMark` for a point on a line, `SectorMark` for a slice of a donut.\n\nEach mark gets its position from `.value(\"Name\", value)`. The name labels the axis, and VoiceOver reads it. You style marks with modifiers, like views.\n\nThis card shows sales per day, with a segmented control to switch between this week and this month. The best bar is solid and the others are faded." },
    {
      t: "compare",
      title: "A sales chart with a Week / Month switch",
      rnFile: "SalesChartCard.tsx",
      swiftFile: "SalesChartCard.swift",
      rn: `import SegmentedControl from "@react-native-segmented-control/segmented-control";
import { BarChart } from "react-native-gifted-charts";

const week = [
  { label: "Mon", value: 820 }, { label: "Tue", value: 1240 },
  { label: "Wed", value: 960 }, { label: "Thu", value: 1480 },
  { label: "Fri", value: 1720 }, { label: "Sat", value: 1100 },
  { label: "Sun", value: 640 },
];
const month = [
  { label: "W1", value: 5200 }, { label: "W2", value: 6100 },
  { label: "W3", value: 4800 }, { label: "W4", value: 7300 },
];

export function SalesChartCard() {
  const [range, setRange] = useState<"Week" | "Month">("Week");
  const data = range === "Week" ? week : month;
  const best = Math.max(...data.map((d) => d.value));

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Sales</Text>
      <SegmentedControl
        values={["Week", "Month"]}
        selectedIndex={range === "Week" ? 0 : 1}
        onChange={(e) =>
          setRange(e.nativeEvent.selectedSegmentIndex === 0 ? "Week" : "Month")
        }
      />
      <BarChart
        data={data.map((d) => ({
          ...d,
          frontColor: d.value === best ? "#007AFF" : "#007AFF59",
        }))}
        height={180}
        barBorderRadius={6}
        hideRules
        hideYAxisText
        yAxisThickness={0}
        isAnimated
      />
    </View>
  );
}`,
      swift: `import SwiftUI
import Charts

struct SalesPoint: Identifiable {
    let id = UUID()
    let label: String
    let amount: Double
}

enum ChartRange: String, CaseIterable, Identifiable {
    case week = "Week"
    case month = "Month"
    var id: Self { self }
}

struct SalesChartCard: View {
    @State private var range = ChartRange.week

    let week = [
        SalesPoint(label: "Mon", amount: 820), SalesPoint(label: "Tue", amount: 1240),
        SalesPoint(label: "Wed", amount: 960), SalesPoint(label: "Thu", amount: 1480),
        SalesPoint(label: "Fri", amount: 1720), SalesPoint(label: "Sat", amount: 1100),
        SalesPoint(label: "Sun", amount: 640)
    ]
    let month = [
        SalesPoint(label: "W1", amount: 5200), SalesPoint(label: "W2", amount: 6100),
        SalesPoint(label: "W3", amount: 4800), SalesPoint(label: "W4", amount: 7300)
    ]

    var data: [SalesPoint] {
        range == .week ? week : month
    }

    var body: some View {
        let best = data.map(\\.amount).max()

        VStack(alignment: .leading, spacing: 12) {
            Text("Sales")
                .font(.headline)

            Picker("Range", selection: $range) {
                ForEach(ChartRange.allCases) { range in
                    Text(range.rawValue).tag(range)
                }
            }
            .pickerStyle(.segmented)

            Chart(data) { point in
                BarMark(
                    x: .value("Period", point.label),
                    y: .value("Sales", point.amount)
                )
                .foregroundStyle(point.amount == best ? Color.blue : Color.blue.opacity(0.35))
                .cornerRadius(6)      // on a chart mark, this is the current API
            }
            .chartYAxis(.hidden)
            .frame(height: 180)
            .animation(.smooth, value: range)
        }
        .padding()
        .background(Color(.secondarySystemGroupedBackground),
                    in: .rect(cornerRadius: 20))
    }
}

#Preview {
    SalesChartCard()
        .padding()
        .background(Color(.systemGroupedBackground))
}`,
      check: "ios",
      legacy: true,
      note: "`ChartRange` is an enum with a `String` raw value, so `range.rawValue` gives the segment title. `CaseIterable` gives you `ChartRange.allCases` to loop over. See [Enums & pattern matching](#swift-enums)."
    },

    { t: "tip", title: "cornerRadius is fine on chart marks", text: "On a normal view, `.cornerRadius()` is an old API, and you should use `.clipShape(.rect(cornerRadius:))`. Chart marks are different. `BarMark` and `SectorMark` have their own `.cornerRadius(_:)`, and it is the current way to round them." },

    { t: "h", text: "Line and area charts" },
    { t: "p", text: "A line chart is a `LineMark` for each point. Swift Charts joins the points in order. Add an `AreaMark` with the same values to fill the space under the line. Both marks go in the same `Chart`, and the one you write later is drawn on top.\n\nFor dates on the x-axis, pass a `Date` and a `unit:`. Swift Charts then knows the points are days, and you can format the axis labels with `.chartXAxis`." },
    {
      t: "compare",
      title: "Steps over the last seven days",
      rnFile: "StepsChart.tsx",
      swiftFile: "StepsChart.swift",
      rn: `import { Area, CartesianChart, Line } from "victory-native";
import { LinearGradient, vec } from "@shopify/react-native-skia";

const data = [
  { day: "M", steps: 6200 }, { day: "T", steps: 8100 },
  { day: "W", steps: 7400 }, { day: "T", steps: 9800 },
  { day: "F", steps: 8600 }, { day: "S", steps: 11200 },
  { day: "S", steps: 10400 },
];

export function StepsChart() {
  return (
    <View style={{ height: 160 }}>
      <CartesianChart data={data} xKey="day" yKeys={["steps"]}>
        {({ points, chartBounds }) => (
          <>
            <Area points={points.steps} y0={chartBounds.bottom} curveType="natural">
              <LinearGradient
                start={vec(0, chartBounds.top)}
                end={vec(0, chartBounds.bottom)}
                colors={["#34C75959", "#34C75905"]}
              />
            </Area>
            <Line points={points.steps} color="#34C759" strokeWidth={3} curveType="natural" />
          </>
        )}
      </CartesianChart>
    </View>
  );
}`,
      swift: `import SwiftUI
import Charts

struct StepCount: Identifiable {
    let id = UUID()
    let day: Date
    let steps: Int
}

struct StepsChart: View {
    let data: [StepCount]

    var body: some View {
        Chart(data) { point in
            AreaMark(
                x: .value("Day", point.day, unit: .day),
                y: .value("Steps", point.steps)
            )
            .foregroundStyle(
                LinearGradient(colors: [.green.opacity(0.35), .green.opacity(0.02)],
                               startPoint: .top, endPoint: .bottom)
            )
            .interpolationMethod(.catmullRom)

            LineMark(
                x: .value("Day", point.day, unit: .day),
                y: .value("Steps", point.steps)
            )
            .foregroundStyle(.green)
            .lineStyle(StrokeStyle(lineWidth: 3))
            .interpolationMethod(.catmullRom)
        }
        .chartXAxis {
            AxisMarks(values: .stride(by: .day)) { _ in
                AxisValueLabel(format: .dateTime.weekday(.narrow))
            }
        }
        .frame(height: 160)
    }
}

#Preview {
    let steps = [6200, 8100, 7400, 9800, 8600, 11200, 10400]
    let data = steps.enumerated().map { index, value in
        StepCount(
            day: Calendar.current.date(byAdding: .day, value: index - 6, to: .now)!,
            steps: value
        )
    }
    StepsChart(data: data)
        .padding()
}`,
      check: "ios",
      note: "`.interpolationMethod(.catmullRom)` draws a smooth curve through the points, like `curveType=\"natural\"`. Without it, Swift Charts draws straight lines between points."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-card">
  <div class="vstack stretch" style="--gap:12px">
    <div class="t-headline">Sales</div>
    <div class="ios-seg" data-bind="range"><button aria-pressed="true">Week</button><button>Month</button></div>
    <div data-case="range:Week">
      <div class="ios-bars" style="height:180px"><i class="dim" style="--v:.48"></i><i class="dim" style="--v:.72"></i><i class="dim" style="--v:.56"></i><i class="dim" style="--v:.86"></i><i style="--v:1"></i><i class="dim" style="--v:.64"></i><i class="dim" style="--v:.37"></i></div>
      <div class="ios-axis" style="margin-top:6px"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
    </div>
    <div data-case="range:Month" hidden>
      <div class="ios-bars" style="height:180px;gap:16px"><i class="dim" style="--v:.71"></i><i class="dim" style="--v:.84"></i><i class="dim" style="--v:.66"></i><i style="--v:1"></i></div>
      <div class="ios-axis" style="margin-top:6px;gap:16px"><span>W1</span><span>W2</span><span>W3</span><span>W4</span></div>
    </div>
  </div>
</div>
<div class="ios-card">
  <div class="vstack stretch" style="--gap:8px">
    <div class="hstack"><span class="t-headline grow">Steps</span><span class="t-subheadline secondary">Last 7 days</span></div>
    <svg class="ios-spark" viewBox="0 0 100 40" preserveAspectRatio="none" style="--c:var(--ios-green);height:140px"><path class="area" d="M0 33.8 C8.3 33.8 8.3 24.1 16.7 24.1 C25 24.1 25 27.7 33.3 27.7 C41.7 27.7 41.7 15.3 50 15.3 C58.3 15.3 58.3 21.5 66.7 21.5 C75 21.5 75 8.1 83.3 8.1 C91.7 8.1 91.7 12.2 100 12.2 L100 40 L0 40 Z"/><path d="M0 33.8 C8.3 33.8 8.3 24.1 16.7 24.1 C25 24.1 25 27.7 33.3 27.7 C41.7 27.7 41.7 15.3 50 15.3 C58.3 15.3 58.3 21.5 66.7 21.5 C75 21.5 75 8.1 83.3 8.1 C91.7 8.1 91.7 12.2 100 12.2"/></svg>
    <div class="ios-axis"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
  </div>
</div>`,
      caption: "Switch between **Week** and **Month**. The best bar stays solid. Below it, the `AreaMark` and `LineMark` steps chart with a smooth curve."
    },
    { t: "h3", text: "Two lines to compare" },
    { t: "p", text: "To draw several series, give each point a series name and use `.foregroundStyle(by: .value(\"Series\", name))`. Swift Charts picks a colour for each series and adds a legend. `.chartForegroundStyleScale` sets the colours yourself." },
    {
      t: "code",
      file: "WeekCompareChart.swift",
      check: "ios",
      code: `import SwiftUI
import Charts

struct DayTotal: Identifiable {
    let id = UUID()
    let day: String
    let total: Double
    let week: String       // "This week" or "Last week"
}

struct WeekCompareChart: View {
    let data: [DayTotal]

    var body: some View {
        Chart(data) { item in
            LineMark(
                x: .value("Day", item.day),
                y: .value("Total", item.total)
            )
            .foregroundStyle(by: .value("Week", item.week))
            .symbol(by: .value("Week", item.week))
        }
        .chartForegroundStyleScale([
            "This week": Color.blue,
            "Last week": Color.gray
        ])
        .frame(height: 200)
    }
}`,
      note: "`.symbol(by:)` adds a dot (or another shape) at each point, also chosen per series. Different shapes help users who cannot tell the colours apart."
    },

    { t: "h", text: "Donut charts and gauges" },
    { t: "p", text: "A pie or donut chart in Swift Charts is a `SectorMark` for each slice (iOS 17+). `angle:` is the value that decides the slice size. `innerRadius: .ratio(0.62)` cuts a hole in the middle, which turns the pie into a donut. `angularInset:` adds a small gap between slices.\n\nTo put a total in the middle, use `.chartBackground`. Its content sits behind the chart, centred, so it shows through the hole." },
    {
      t: "compare",
      title: "Spending by category",
      rnFile: "SpendingDonut.tsx",
      swiftFile: "SpendingDonut.swift",
      rn: `import { PieChart } from "react-native-gifted-charts";

const spending = [
  { text: "Rent", value: 1200, color: "#007AFF" },
  { text: "Food", value: 540, color: "#34C759" },
  { text: "Travel", value: 320, color: "#FF9500" },
  { text: "Other", value: 180, color: "#8E8E93" },
];

export function SpendingDonut() {
  const total = spending.reduce((sum, s) => sum + s.value, 0);

  return (
    <View style={styles.card}>
      <PieChart
        donut
        data={spending}
        radius={100}
        innerRadius={62}
        centerLabelComponent={() => (
          <View style={{ alignItems: "center" }}>
            <Text style={styles.caption}>Total</Text>
            <Text style={styles.total}>\${total.toLocaleString()}</Text>
          </View>
        )}
      />
      {spending.map((s) => (
        <View key={s.text} style={styles.legendRow}>
          <View style={[styles.dot, { backgroundColor: s.color }]} />
          <Text style={{ flex: 1 }}>{s.text}</Text>
          <Text>\${s.value}</Text>
        </View>
      ))}
    </View>
  );
}`,
      swift: `import SwiftUI
import Charts

struct Spending: Identifiable {
    let id = UUID()
    let category: String
    let amount: Double
    let colour: Color
}

struct SpendingDonut: View {
    let spending = [
        Spending(category: "Rent", amount: 1200, colour: .blue),
        Spending(category: "Food", amount: 540, colour: .green),
        Spending(category: "Travel", amount: 320, colour: .orange),
        Spending(category: "Other", amount: 180, colour: .gray)
    ]

    var total: Double {
        spending.reduce(0) { $0 + $1.amount }
    }

    var body: some View {
        VStack(spacing: 16) {
            Chart(spending) { item in
                SectorMark(
                    angle: .value("Amount", item.amount),
                    innerRadius: .ratio(0.62),
                    angularInset: 2
                )
                .cornerRadius(4)
                .foregroundStyle(item.colour)
            }
            .chartBackground { _ in
                VStack(spacing: 2) {
                    Text("Total")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                    Text(total, format: .currency(code: "USD").precision(.fractionLength(0)))
                        .font(.title3.bold())
                }
            }
            .frame(height: 200)

            ForEach(spending) { item in
                HStack {
                    Circle()
                        .fill(item.colour)
                        .frame(width: 10, height: 10)
                    Text(item.category)
                    Spacer()
                    Text(item.amount, format: .currency(code: "USD").precision(.fractionLength(0)))
                        .foregroundStyle(.secondary)
                }
                .font(.subheadline)
            }
        }
        .padding()
        .background(Color(.secondarySystemGroupedBackground),
                    in: .rect(cornerRadius: 20))
    }
}

#Preview {
    SpendingDonut()
        .padding()
        .background(Color(.systemGroupedBackground))
}`,
      check: "ios",
      legacy: true,
      note: "Here each slice has its own `colour`, and the legend is a normal `ForEach`. That gives you full control of the legend layout. With `.foregroundStyle(by:)` instead, Swift Charts draws a legend for you."
    },
    { t: "p", text: "For one number against a target, like \"72% of the monthly goal\", you do not need a chart. `Gauge` is a built-in view that draws a ring or a bar. The `.accessoryCircularCapacity` style draws a ring with the value in the middle." },
    {
      t: "code",
      file: "GoalGauge.swift",
      check: "view",
      code: `        HStack(spacing: 16) {
            Gauge(value: 0.72) {
                Text("Goal")
            } currentValueLabel: {
                Text("72%")
            }
            .gaugeStyle(.accessoryCircularCapacity)
            .tint(.green)

            VStack(alignment: .leading) {
                Text("Monthly goal")
                    .font(.headline)
                Text("$8,640 of $12,000")
                    .foregroundStyle(.secondary)
            }
        }
        .padding()`
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-card">
  <div class="vstack stretch" style="--gap:16px">
    <div class="zstack">
      <div style="width:200px;height:200px;border-radius:50%;background:conic-gradient(var(--ios-blue) 0 53.6%,var(--ios-green) 0 77.7%,var(--ios-orange) 0 92%,var(--ios-gray) 0 100%)"></div>
      <div class="vstack bg-card" style="width:124px;height:124px;border-radius:50%;justify-content:center;--gap:2px"><span class="t-caption secondary">Total</span><span class="t-title3 bold">$2,240</span></div>
    </div>
    <div class="vstack stretch t-subheadline" style="--gap:10px">
      <div class="hstack"><span class="bg-blue" style="width:10px;height:10px;border-radius:5px"></span><span class="grow">Rent</span><span class="secondary">$1,200</span></div>
      <div class="hstack"><span class="bg-green" style="width:10px;height:10px;border-radius:5px"></span><span class="grow">Food</span><span class="secondary">$540</span></div>
      <div class="hstack"><span class="bg-orange" style="width:10px;height:10px;border-radius:5px"></span><span class="grow">Travel</span><span class="secondary">$320</span></div>
      <div class="hstack"><span class="bg-gray" style="width:10px;height:10px;border-radius:5px"></span><span class="grow">Other</span><span class="secondary">$180</span></div>
    </div>
  </div>
</div>
<div class="ios-card">
  <div class="hstack" style="--gap:16px">
    <div class="ios-gauge" style="--p:.72;--c:var(--ios-green)" data-label="72%"></div>
    <div class="vstack leading" style="--gap:2px"><div class="t-headline">Monthly goal</div><div class="secondary">$8,640 of $12,000</div></div>
  </div>
</div>`,
      caption: "The `SectorMark` donut with the total in the middle and a hand-made legend. Below it, a `Gauge` with the `.accessoryCircularCapacity` style."
    },

    { t: "h", text: "Recent activity, pull to refresh and loading" },
    { t: "p", text: "Now put the parts together, and load the data. Three new things:\n\nThe activity list is a `VStack` of rows inside a card, not a `List`, because the whole dashboard already scrolls. `.task` loads the data when the screen appears, like `useEffect` with an empty dependency array. `.refreshable` adds pull to refresh to the `ScrollView`, like `RefreshControl`.\n\nThe data lives in an `@Observable` class, so any view that reads it redraws when it changes. See [Context & stores → @Observable](#shared-state)." },
    {
      t: "compare",
      title: "The full dashboard with loading and refresh",
      rnFile: "app/(tabs)/index.tsx",
      swiftFile: "DashboardView.swift",
      rn: `export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    const result = await fetchDashboard();
    setData(result);
  }

  useEffect(() => {
    load();
  }, []);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, gap: 20 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <DashboardHeader name="Ada" />
      {data === null ? (
        <ActivityIndicator style={{ height: 200 }} />
      ) : (
        <>
          <StatsGrid stats={data.stats} />
          <SalesChartCard />
          <Text style={styles.sectionTitle}>Recent activity</Text>
          <View style={styles.card}>
            {data.activity.map((item, index) => (
              <View key={item.id}>
                <ActivityRow item={item} />
                {index < data.activity.length - 1 && <View style={styles.separator} />}
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}`,
      swift: `struct Activity: Identifiable {
    let id = UUID()
    let title: String
    let time: String
    let systemImage: String
    let colour: Color
}

@Observable
class DashboardModel {
    var stats: [Stat] = []
    var activity: [Activity] = []
    var hasLoaded = false

    func load() async {
        try? await Task.sleep(for: .seconds(1))     // stands in for a network call
        stats = [
            Stat(title: "Revenue", value: "$12.4k", change: 0.12, systemImage: "dollarsign", colour: .green),
            Stat(title: "Orders", value: "318", change: 0.05, systemImage: "shippingbox", colour: .blue)
        ]
        activity = [
            Activity(title: "New order #1042", time: "2 min ago", systemImage: "shippingbox", colour: .blue),
            Activity(title: "Payment received", time: "18 min ago", systemImage: "creditcard", colour: .green),
            Activity(title: "New 5-star review", time: "1 h ago", systemImage: "star.fill", colour: .orange)
        ]
        hasLoaded = true
    }
}

struct DashboardView: View {
    @State private var model = DashboardModel()
    let columns = [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                DashboardHeader(name: "Ada")

                if !model.hasLoaded {
                    ProgressView()
                        .controlSize(.large)
                        .frame(maxWidth: .infinity, minHeight: 200)
                } else {
                    LazyVGrid(columns: columns, spacing: 12) {
                        ForEach(model.stats) { stat in
                            StatTile(stat: stat)
                        }
                    }
                    SalesChartCard()

                    Text("Recent activity")
                        .font(.title3.bold())
                    VStack(spacing: 0) {
                        ForEach(model.activity) { item in
                            ActivityRow(item: item)
                            if item.id != model.activity.last?.id {
                                Divider().padding(.leading, 56)
                            }
                        }
                    }
                    .background(Color(.secondarySystemGroupedBackground),
                                in: .rect(cornerRadius: 20))
                }
            }
            .padding()
        }
        .background(Color(.systemGroupedBackground))
        .refreshable {
            await model.load()
        }
        .task {
            await model.load()
        }
    }
}

struct ActivityRow: View {
    let item: Activity

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: item.systemImage)
                .foregroundStyle(.white)
                .frame(width: 32, height: 32)
                .background(item.colour, in: .rect(cornerRadius: 8))
            VStack(alignment: .leading) {
                Text(item.title)
                Text(item.time)
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
            Spacer()
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 10)
    }
}

#Preview {
    DashboardView()
}`,
      check: "ios",
      ctx: `import Charts

struct Stat: Identifiable {
    let id = UUID()
    let title: String
    let value: String
    let change: Double
    let systemImage: String
    let colour: Color
}

struct StatTile: View {
    let stat: Stat
    var body: some View { Text(stat.title) }
}

struct DashboardHeader: View {
    let name: String
    var body: some View { Text(name) }
}

struct SalesChartCard: View {
    var body: some View {
        Chart { BarMark(x: .value("Day", "Mon"), y: .value("Sales", 820)) }
    }
}`,
      note: "`Stat`, `StatTile`, `DashboardHeader` and `SalesChartCard` are the types from the sections above. Put each one in its own file. Swift finds every type in your app target, so you do not import your own files."
    },
    {
      t: "preview",
      height: 1330,
      html: `<div class="vstack stretch pad" style="--gap:20px;padding-bottom:40px">
  <div class="hstack" style="--gap:12px">
    <div class="vstack leading grow" style="--gap:2px">
      <div class="t-subheadline secondary">Wednesday 30 December</div>
      <div class="t-title2 bold">Good morning, Ada</div>
    </div>
    <div class="ios-avatar" style="width:44px;height:44px;--img:linear-gradient(135deg,var(--ios-indigo),var(--ios-purple))">A</div>
  </div>
  <div class="ios-grid" style="--cols:2">
    <div class="ios-card flat" style="padding:14px;border-radius:18px"><div class="ios-stat"><div class="k"><i class="sym c-green" data-s="dollarsign"></i>Revenue</div><div class="v">$12.4k</div><div class="d c-green">+12%</div></div></div>
    <div class="ios-card flat" style="padding:14px;border-radius:18px"><div class="ios-stat"><div class="k"><i class="sym c-blue" data-s="shippingbox"></i>Orders</div><div class="v">318</div><div class="d c-green">+5%</div></div></div>
  </div>
  <div class="ios-card flat">
    <div class="vstack stretch" style="--gap:12px">
      <div class="t-headline">Sales</div>
      <div class="ios-seg" data-bind="range"><button aria-pressed="true">Week</button><button>Month</button></div>
      <div data-case="range:Week">
        <div class="ios-bars" style="height:160px"><i class="dim" style="--v:.48"></i><i class="dim" style="--v:.72"></i><i class="dim" style="--v:.56"></i><i class="dim" style="--v:.86"></i><i style="--v:1"></i><i class="dim" style="--v:.64"></i><i class="dim" style="--v:.37"></i></div>
        <div class="ios-axis" style="margin-top:6px"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
      </div>
      <div data-case="range:Month" hidden>
        <div class="ios-bars" style="height:160px;gap:16px"><i class="dim" style="--v:.71"></i><i class="dim" style="--v:.84"></i><i class="dim" style="--v:.66"></i><i style="--v:1"></i></div>
        <div class="ios-axis" style="margin-top:6px;gap:16px"><span>W1</span><span>W2</span><span>W3</span><span>W4</span></div>
      </div>
    </div>
  </div>
  <div class="t-title3 bold">Recent activity</div>
  <div class="ios-group r10" style="border-radius:20px">
    <div class="ios-row has-icon"><span class="ios-icon bg-blue"><i class="sym" data-s="shippingbox"></i></span><span class="label">New order #1042<span class="sub t-footnote">2 min ago</span></span></div>
    <div class="ios-row has-icon"><span class="ios-icon bg-green"><i class="sym" data-s="creditcard"></i></span><span class="label">Payment received<span class="sub t-footnote">18 min ago</span></span></div>
    <div class="ios-row has-icon"><span class="ios-icon bg-orange"><i class="sym" data-s="star.fill"></i></span><span class="label">New 5-star review<span class="sub t-footnote">1 h ago</span></span></div>
  </div>
</div>`,
      caption: "The assembled dashboard after loading. The chart switch still works. In the app, pull down to refresh: the spinner stays until `model.load()` returns."
    },
    { t: "rn", title: "No refreshing state to manage", text: "With `RefreshControl` you keep a `refreshing` boolean, set it to `true`, wait, then set it back to `false`.\n\n`.refreshable` takes an `async` closure. iOS shows the spinner when the user pulls, runs your closure, and hides the spinner when the closure returns. There is no boolean.\n\n`.task` is also tied to the screen. If the user leaves before the data arrives, SwiftUI cancels the task for you. In React you would need an `AbortController` or an `ignore` flag in the effect's cleanup." },
    { t: "tip", title: "Skeletons instead of a spinner", text: "For the first load, many dashboards show grey placeholder tiles instead of a spinner. In SwiftUI, show the real views with sample data and add `.redacted(reason: .placeholder)`. The [Loading, empty & error states](#loading) page shows how." },

    { t: "h", text: "Adapting to iPad" },
    { t: "p", text: "On iPad the same screen is two or three times wider. Four tiles in a row and two charts side by side look better there. In React Native you read `useWindowDimensions()` and compare the width with a breakpoint.\n\nIn SwiftUI you have three tools, from the simplest to the most control:" },
    {
      t: "list",
      items: [
        "`GridItem(.adaptive(minimum: 160))`: the grid makes as many columns as fit, each at least 160 points wide. Two columns on iPhone, four or more on iPad, with no code.",
        "`ViewThatFits`: you give it several layouts, from the widest to the narrowest. It shows the first one that fits the space.",
        "`@Environment(\\.horizontalSizeClass)`: tells you if the width is `.compact` (iPhone in portrait, a narrow iPad window) or `.regular` (iPad full screen). Use it when you want different layouts on purpose."
      ]
    },
    {
      t: "compare",
      title: "Four columns and side-by-side charts on iPad",
      rnFile: "Responsive.tsx",
      swiftFile: "AdaptiveDashboard.swift",
      rn: `import { useWindowDimensions } from "react-native";

export function StatsGrid({ stats }: { stats: Stat[] }) {
  const { width } = useWindowDimensions();
  const columns = width >= 768 ? 4 : 2;
  const gap = 12;
  const tileWidth = (width - 32 - gap * (columns - 1)) / columns;

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap }}>
      {stats.map((s) => (
        <StatTile key={s.id} stat={s} style={{ width: tileWidth }} />
      ))}
    </View>
  );
}

export function ChartsRow() {
  const { width } = useWindowDimensions();
  const wide = width >= 700;

  return (
    <View style={{ flexDirection: wide ? "row" : "column", gap: 16 }}>
      <SalesChartCard style={wide && { flex: 1 }} />
      <SpendingDonut style={wide && { flex: 1 }} />
    </View>
  );
}`,
      swift: `struct StatsGrid: View {
    @Environment(\\.horizontalSizeClass) private var sizeClass
    let stats: [Stat]

    var columns: [GridItem] {
        let count = sizeClass == .regular ? 4 : 2
        return Array(repeating: GridItem(.flexible(), spacing: 12), count: count)
    }

    var body: some View {
        LazyVGrid(columns: columns, spacing: 12) {
            ForEach(stats) { stat in
                StatTile(stat: stat)
            }
        }
    }
}

struct ChartsRow: View {
    var body: some View {
        ViewThatFits(in: .horizontal) {
            // 1. Try side by side. Needs at least 656 points.
            HStack(alignment: .top, spacing: 16) {
                SalesChartCard()
                    .frame(minWidth: 320)
                SpendingDonut()
                    .frame(minWidth: 320)
            }
            // 2. Otherwise, one above the other.
            VStack(spacing: 16) {
                SalesChartCard()
                SpendingDonut()
            }
        }
    }
}`,
      check: "ios",
      ctx: `struct Stat: Identifiable {
    let id = UUID()
    let title: String
}

struct StatTile: View {
    let stat: Stat
    var body: some View { Text(stat.title) }
}

struct SalesChartCard: View {
    var body: some View { Text("Sales") }
}

struct SpendingDonut: View {
    var body: some View { Text("Spending") }
}`,
      note: "`StatTile`, `SalesChartCard` and `SpendingDonut` are the views from earlier on this page. Neither view mentions a pixel breakpoint: they react to the space they get."
    },
    {
      t: "table",
      title: "Horizontal size class by device",
      head: ["Where the app runs", "horizontalSizeClass"],
      rows: [
        ["iPhone, portrait", "`.compact`"],
        ["Most iPhones, landscape", "`.compact`"],
        ["Large iPhones (Plus and Pro Max), landscape", "`.regular`"],
        ["iPad, full screen", "`.regular`"],
        ["iPad, narrow window in Split View or Slide Over", "`.compact`"]
      ]
    },
    { t: "tip", title: "Test both sizes in Xcode", text: "Add a second `#Preview` and pick an iPad in the preview's device menu, or run the app on an iPad simulator. Resize the window in Split View to see the layout switch while the app runs." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`ScrollView` + `View`s", "`ScrollView { VStack(alignment: .leading, spacing: 20) { } }`", "One scrolling column of blocks."],
        ["`flexWrap: \"wrap\"` + `width: \"48%\"`", "`LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())])`", "Columns share the width. `spacing:` is the gap."],
        ["columns from `useWindowDimensions`", "`GridItem(.adaptive(minimum: 160))`", "As many columns as fit."],
        ["`react-native-gifted-charts` `<BarChart>`", "`Chart { BarMark(x:y:) }`", "Built into iOS. Add `import Charts`."],
        ["`victory-native` `<Line>` / `<Area>`", "`LineMark` / `AreaMark`", "Put both in one `Chart` to fill under the line."],
        ["`curveType=\"natural\"`", "`.interpolationMethod(.catmullRom)`", ""],
        ["`<PieChart donut innerRadius={62}>`", "`SectorMark(angle:innerRadius: .ratio(0.62))`", "iOS 17+."],
        ["`centerLabelComponent`", "`.chartBackground { _ in ... }`", "Shows through the donut hole."],
        ["`frontColor` / `color` per item", "`.foregroundStyle(color)` on the mark", "Or `.foregroundStyle(by:)` for automatic colours and a legend."],
        ["`hideYAxisText`, `yAxisThickness={0}`", "`.chartYAxis(.hidden)`", "`.chartXAxis { AxisMarks { } }` to customise labels."],
        ["`barBorderRadius`", "`.cornerRadius(6)` on the mark", ""],
        ["`isAnimated`", "`.animation(.smooth, value: range)`", "Marks animate when the data changes."],
        ["a progress ring component", "`Gauge` + `.gaugeStyle(.accessoryCircularCapacity)`", ""],
        ["`SegmentedControl`", "`Picker { }.pickerStyle(.segmented)`", "See [Pickers & dates](#pickers)."],
        ["`RefreshControl` + `refreshing` state", "`.refreshable { await load() }`", "The spinner hides when the closure returns."],
        ["`useEffect(() => { load() }, [])`", "`.task { await load() }`", "Cancelled automatically when the screen goes away."],
        ["`ActivityIndicator`", "`ProgressView()`", "`.controlSize(.large)` for the big one."],
        ["`useWindowDimensions` breakpoints", "`horizontalSizeClass` or `ViewThatFits`", "Size classes, not pixel widths."]
      ]
    },
    { t: "warn", title: "Do not put a List inside the dashboard's ScrollView", text: "A `List` scrolls on its own. Inside a `ScrollView` it gets no height and draws nothing, or the two scroll areas both try to handle the same swipe. For short lists inside a scrolling screen, use a `VStack` (or `LazyVStack` for long ones) of rows, like the activity card above." },
    { t: "warn", title: "Give every chart a height", text: "A `Chart` takes the space it is offered, and inside a `ScrollView` that space is not fixed. Always add `.frame(height:)` to a chart so it looks the same on every screen." },

    {
      t: "exercise",
      title: "A steps chart with a goal line",
      prompt: "Make a `StepsBarChart` with one `BarMark` per day for seven days. Bars where the steps reach the goal of **10,000** are green. The others are light grey. Add a dashed horizontal line at 10,000 with a `RuleMark`. Give the chart a height of 200.",
      hint: "Inside `Chart { }` you can mix a `ForEach` of bar marks with one `RuleMark(y: .value(\"Goal\", goal))`. A dashed line is `.lineStyle(StrokeStyle(lineWidth: 1.5, dash: [5, 4]))`.",
      solution: `import SwiftUI
import Charts

struct DaySteps: Identifiable {
    let id = UUID()
    let day: String
    let steps: Int
}

struct StepsBarChart: View {
    let goal = 10_000
    let data = [
        DaySteps(day: "Mon", steps: 8200),
        DaySteps(day: "Tue", steps: 10400),
        DaySteps(day: "Wed", steps: 7600),
        DaySteps(day: "Thu", steps: 11800),
        DaySteps(day: "Fri", steps: 9300),
        DaySteps(day: "Sat", steps: 12600),
        DaySteps(day: "Sun", steps: 6900)
    ]

    var body: some View {
        Chart {
            ForEach(data) { item in
                BarMark(
                    x: .value("Day", item.day),
                    y: .value("Steps", item.steps)
                )
                .foregroundStyle(item.steps >= goal ? Color.green : Color.gray.opacity(0.35))
                .cornerRadius(6)
            }

            RuleMark(y: .value("Goal", goal))
                .lineStyle(StrokeStyle(lineWidth: 1.5, dash: [5, 4]))
                .foregroundStyle(.secondary)
        }
        .frame(height: 200)
        .padding()
    }
}

#Preview {
    StepsBarChart()
}`,
      check: "ios",
      legacy: true,
      explain: "`Chart { }` without data works like a `VStack` of marks: you can put a `ForEach` and single marks side by side. `10_000` is the same number as `10000`. Swift lets you put `_` in long numbers so they are clearer to read."
    },
    {
      t: "quiz",
      q: "What do you need to add before you can use `BarMark` in a file?",
      options: ["A Swift Package called SwiftCharts", "`npx expo install` of a chart library", "Nothing, it is part of SwiftUI", "`import Charts` at the top of the file"],
      answer: 3,
      why: "Swift Charts is part of iOS, but it is a separate framework from SwiftUI. Each file that uses `Chart` or a mark needs `import Charts`. There is nothing to install."
    },
    {
      t: "quiz",
      q: "How does `.refreshable` know when to hide the spinner?",
      options: ["When you set `isRefreshing = false`", "When the `async` closure returns", "After a fixed one second", "When the `ScrollView` reaches the top"],
      answer: 1,
      why: "The closure is `async`. iOS keeps the spinner visible while it runs and hides it when it returns, so you do not keep a refreshing state yourself."
    }
  ]
});

GUIDE.add({
  id: "modals",
  section: "patterns",
  order: 4,
  title: "Modals, sheets & alerts",
  navTitle: "Modals, sheets & alerts",
  rn: ["Modal", "presentation: \"modal\"", "@gorhom/bottom-sheet", "Alert.alert", "Alert.prompt", "ActionSheetIOS", "react-native-toast-message"],
  swift: [".sheet", ".fullScreenCover", ".presentationDetents", "@Environment(\\.dismiss)", ".alert", ".confirmationDialog", ".popover", "overlay + transition"],
  summary: "Every way to show something on top of a screen: sheets, bottom sheets with detents, full-screen covers, alerts with buttons and text fields, confirmation dialogs, popovers and a home-made toast. You will also pass data back from a sheet.",
  minutes: 28,
  blocks: [
    { t: "h", text: "Modal → .sheet" },
    { t: "p", text: "In React Native you show a modal with `<Modal visible={...}>`, or with an expo-router screen that has `presentation: \"modal\"`. Either way, a modal is something you render.\n\nIn SwiftUI, a sheet is a modifier. You attach `.sheet(isPresented:)` to a view, and give it a binding to a `Bool`. When the `Bool` becomes `true`, iOS slides the sheet up. When the user swipes it down, SwiftUI sets the `Bool` back to `false` for you.\n\nInside the sheet, close it with `dismiss`. You read it from the **environment**: values that SwiftUI passes down to every view, like React context. `@Environment(\\.dismiss) private var dismiss` gives you a function that closes the screen it is called from." },
    {
      t: "compare",
      title: "A New note sheet",
      rnFile: "Notes.tsx",
      swiftFile: "NotesView.swift",
      rn: `import { useState } from "react";
import { Button, FlatList, Modal, Text, TextInput, View } from "react-native";

export default function Notes() {
  const [showNew, setShowNew] = useState(false);

  return (
    <View style={{ flex: 1 }}>
      <Button title="New note" onPress={() => setShowNew(true)} />
      <FlatList data={notes} renderItem={({ item }) => <Text>{item.title}</Text>} />

      <Modal
        visible={showNew}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowNew(false)}
      >
        <NewNote onClose={() => setShowNew(false)} />
      </Modal>
    </View>
  );
}

function NewNote({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <View style={styles.bar}>
        <Button title="Cancel" onPress={onClose} />
        <Text style={styles.title}>New note</Text>
        <Button title="Save" onPress={onClose} disabled={text === ""} />
      </View>
      <TextInput value={text} onChangeText={setText} placeholder="Write something" multiline />
    </View>
  );
}`,
      swift: `import SwiftUI

struct NotesView: View {
    @State private var showNew = false

    var body: some View {
        NavigationStack {
            List {
                Text("Shopping list")
                Text("Ideas for the weekend")
            }
            .navigationTitle("Notes")
            .toolbar {
                Button("New note", systemImage: "plus") {
                    showNew = true
                }
            }
            .sheet(isPresented: $showNew) {
                NewNoteView()
            }
        }
    }
}

struct NewNoteView: View {
    @Environment(\\.dismiss) private var dismiss
    @State private var text = ""

    var body: some View {
        NavigationStack {
            TextField("Write something", text: $text, axis: .vertical)
                .padding()
                .frame(maxHeight: .infinity, alignment: .top)
                .navigationTitle("New note")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("Cancel") { dismiss() }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Save") { dismiss() }
                            .disabled(text.isEmpty)
                    }
                }
        }
    }
}

#Preview {
    NotesView()
}`,
      check: "ios",
      note: "`.cancellationAction` and `.confirmationAction` put the buttons where iOS users expect them: Cancel on the left, Save on the right. A toolbar button with `systemImage:` shows only the icon, and VoiceOver reads the title."
    },
    {
      t: "preview",
      height: 600,
      html: `<div class="ios-nav"><div class="bar"><div class="lead"></div><div class="title"></div><div class="trail"><button class="glass-btn" data-open="new" aria-label="New note"><i class="sym" data-s="plus"></i></button></div></div><div class="large">Notes</div></div>
<div class="ios-list">
  <div class="ios-group">
    <div class="ios-row"><span class="label">Shopping list</span></div>
    <div class="ios-row"><span class="label">Ideas for the weekend</span></div>
  </div>
</div>
<div class="ios-layer sheet" data-layer="new">
  <div class="ios-sheet large" style="background:var(--ios-bg2)">
    <div class="ios-nav"><div class="bar"><div class="lead"><button class="navbtn" data-close>Cancel</button></div><div class="title">New note</div><div class="trail"><button class="navbtn semibold" style="color:var(--ios-label3)">Save</button></div></div></div>
    <div class="pad-h"><textarea class="ios-field" placeholder="Write something" aria-label="Note"></textarea></div>
  </div>
</div>`,
      caption: "Tap **+** to open the sheet and **Cancel** to close it. **Save** is grey because the text is empty."
    },
    { t: "rn", title: "A sheet is state, not a route", text: "With expo-router, a modal is a screen in your file tree, and you open it with `router.push(\"/new-note\")`. In SwiftUI, a sheet is not a route. It belongs to the view that shows it, and a `Bool` decides if it is open.\n\nThat is why the sheet needs no `onRequestClose`. The swipe down, the `dismiss()` call and `showNew = false` all close the same sheet, and the `Bool` is always correct. If you do want sheets that a deep link can open, see [Deep links](#deep-links)." },
    { t: "warn", title: "A sheet does not inherit the navigation stack", text: "The sheet is a new screen on top, outside the `NavigationStack` that opened it. If the sheet needs a title or toolbar buttons, wrap its content in its own `NavigationStack`, like `NewNoteView` does." },

    { t: "h", text: "Sheets for an item, and passing data back" },
    { t: "p", text: "Often the sheet shows one item, like the contact the user tapped. In React Native you keep `selected` in state, show the modal when it is not `null`, and check for `null` again inside.\n\nSwiftUI has `.sheet(item:)`. It takes a binding to an optional value. The sheet opens when the value is not `nil`, and the closure gets the unwrapped value. When the sheet closes, SwiftUI sets the value back to `nil`. The item type must be `Identifiable`, so SwiftUI knows when it changes." },
    {
      t: "compare",
      title: "Show the contact you tapped",
      rnFile: "Contacts.tsx",
      swiftFile: "ContactsView.swift",
      rn: `export default function Contacts() {
  const [selected, setSelected] = useState<Contact | null>(null);

  return (
    <>
      <FlatList
        data={contacts}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => (
          <Pressable onPress={() => setSelected(item)}>
            <Text style={styles.row}>{item.name}</Text>
          </Pressable>
        )}
      />
      <Modal
        visible={selected !== null}
        presentationStyle="pageSheet"
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        {selected && <ContactCard contact={selected} />}
      </Modal>
    </>
  );
}`,
      swift: `import SwiftUI

struct Contact: Identifiable {
    let id = UUID()
    let name: String
    let phone: String
}

struct ContactsView: View {
    let contacts = [
        Contact(name: "Ada Obi", phone: "+44 20 7946 0001"),
        Contact(name: "Ben Silva", phone: "+44 20 7946 0002")
    ]
    @State private var selected: Contact?

    var body: some View {
        List(contacts) { contact in
            Button(contact.name) {
                selected = contact
            }
        }
        .sheet(item: $selected) { contact in
            VStack(spacing: 8) {
                Text(contact.name)
                    .font(.title2.bold())
                Text(contact.phone)
                    .foregroundStyle(.secondary)
            }
            .presentationDetents([.medium])
        }
    }
}

#Preview {
    ContactsView()
}`,
      check: "ios",
      note: "Put `.sheet(item:)` on the list, once. A `.sheet` inside every row adds one presentation per row, and if the rows share one `Bool`, every row tries to open its sheet at the same time."
    },
    { t: "p", text: "To send data back from a sheet, React Native passes a callback prop like `onDone`. SwiftUI does the same: give the sheet view a closure property. The sheet calls it, then calls `dismiss()`.\n\nWhen the sheet edits a value that the parent owns, pass a `@Binding` instead. Then there is nothing to send back, because the sheet writes straight into the parent's state. The bottom sheet in the next section works like that." },
    {
      t: "compare",
      title: "A tag picker that reports the choice",
      rnFile: "EditTask.tsx",
      swiftFile: "EditTaskView.swift",
      rn: `export function EditTask() {
  const [tag, setTag] = useState("None");
  const [picking, setPicking] = useState(false);

  return (
    <View>
      <Row label="Tag" value={tag} />
      <Button title="Choose tag" onPress={() => setPicking(true)} />
      <Modal visible={picking} presentationStyle="pageSheet" onRequestClose={() => setPicking(false)}>
        <TagPicker
          onDone={(chosen) => {
            setTag(chosen);
            setPicking(false);
          }}
        />
      </Modal>
    </View>
  );
}

function TagPicker({ onDone }: { onDone: (tag: string) => void }) {
  return ["Home", "Work", "Errands"].map((tag) => (
    <Pressable key={tag} onPress={() => onDone(tag)}>
      <Text style={styles.row}>{tag}</Text>
    </Pressable>
  ));
}`,
      swift: `struct EditTaskView: View {
    @State private var tag = "None"
    @State private var showPicker = false

    var body: some View {
        Form {
            LabeledContent("Tag", value: tag)
            Button("Choose tag") {
                showPicker = true
            }
        }
        .sheet(isPresented: $showPicker) {
            TagPicker { chosen in
                tag = chosen
            }
        }
    }
}

struct TagPicker: View {
    let onPick: (String) -> Void
    @Environment(\\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            List(["Home", "Work", "Errands"], id: \\.self) { tag in
                Button(tag) {
                    onPick(tag)
                    dismiss()
                }
            }
            .navigationTitle("Choose a tag")
        }
        .presentationDetents([.medium])
    }
}

#Preview {
    EditTaskView()
}`,
      check: "ios",
      note: "`TagPicker { chosen in ... }` uses a **trailing closure**: when the last parameter is a closure, you can write it after the parentheses, or drop the parentheses. It is the same as `TagPicker(onPick: { chosen in ... })`."
    },
    { t: "tip", title: "Run code after any close", text: "`.sheet(isPresented: $show, onDismiss: { reload() }) { ... }` calls `onDismiss` however the sheet closed: a swipe, a `dismiss()` or your own code. Use it to refresh the screen under the sheet." },

    { t: "h", text: "Bottom sheets with detents" },
    { t: "p", text: "`@gorhom/bottom-sheet` is the usual package for sheets that stop at half height. You give it `snapPoints` like `[\"50%\", \"90%\"]`, a ref, and a `GestureHandlerRootView` around the screen.\n\nIn SwiftUI, every sheet can do this. Add `.presentationDetents` inside the sheet. A **detent** is a height where the sheet can rest. `.medium` is about half the screen, `.large` is the full sheet. With two detents, the user drags between them. `.presentationDragIndicator(.visible)` shows the grabber at the top." },
    {
      t: "compare",
      title: "A filter sheet that stops at half height",
      rnFile: "Shop.tsx",
      swiftFile: "ShopView.swift",
      rn: `import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function Shop() {
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ["50%", "90%"], []);
  const [maxPrice, setMaxPrice] = useState(100);
  const [inStockOnly, setInStockOnly] = useState(true);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ProductList maxPrice={maxPrice} inStockOnly={inStockOnly} />
      <Button title="Filters" onPress={() => sheetRef.current?.snapToIndex(0)} />

      <BottomSheet ref={sheetRef} index={-1} snapPoints={snapPoints} enablePanDownToClose>
        <BottomSheetView style={{ padding: 24, gap: 20 }}>
          <Text style={styles.title}>Filters</Text>
          <Text>Max price: \${maxPrice}</Text>
          <Slider minimumValue={10} maximumValue={200} step={10}
            value={maxPrice} onValueChange={setMaxPrice} />
          <Row label="In stock only">
            <Switch value={inStockOnly} onValueChange={setInStockOnly} />
          </Row>
          <Button title="Show results" onPress={() => sheetRef.current?.close()} />
        </BottomSheetView>
      </BottomSheet>
    </GestureHandlerRootView>
  );
}`,
      swift: `import SwiftUI

struct ShopView: View {
    @State private var showFilters = false
    @State private var maxPrice = 100.0
    @State private var inStockOnly = true

    var body: some View {
        NavigationStack {
            List {
                LabeledContent("Trail runner", value: "$89")
                LabeledContent("City sneaker", value: "$74")
                LabeledContent("Rain jacket", value: "$120")
            }
            .navigationTitle("Shop")
            .toolbar {
                Button("Filters", systemImage: "slider.horizontal.3") {
                    showFilters = true
                }
            }
            .sheet(isPresented: $showFilters) {
                FiltersSheet(maxPrice: $maxPrice, inStockOnly: $inStockOnly)
                    .presentationDetents([.medium, .large])
                    .presentationDragIndicator(.visible)
            }
        }
    }
}

struct FiltersSheet: View {
    @Binding var maxPrice: Double
    @Binding var inStockOnly: Bool
    @Environment(\\.dismiss) private var dismiss

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Text("Filters")
                .font(.title2.bold())

            VStack(alignment: .leading) {
                Text("Max price: \\(maxPrice, format: .currency(code: "USD").precision(.fractionLength(0)))")
                Slider(value: $maxPrice, in: 10...200, step: 10)
            }

            Toggle("In stock only", isOn: $inStockOnly)

            Button {
                dismiss()
            } label: {
                Text("Show results")
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.borderedProminent)
            .controlSize(.large)

            Spacer()
        }
        .padding(24)
    }
}

#Preview {
    ShopView()
}`,
      check: "ios",
      note: "`FiltersSheet` gets `@Binding`s, so the slider and the toggle change the parent's state directly. The list behind the sheet can react while the user drags."
    },
    {
      t: "preview",
      height: 640,
      html: `<div class="ios-nav"><div class="bar"><div class="lead"></div><div class="title"></div><div class="trail"><button class="glass-btn" data-open="filters" aria-label="Filters"><i class="sym" data-s="slider.horizontal.3"></i></button></div></div><div class="large">Shop</div></div>
<div class="ios-list">
  <div class="ios-group">
    <div class="ios-row"><span class="label">Trail runner</span><span class="value">$89</span></div>
    <div class="ios-row"><span class="label">City sneaker</span><span class="value">$74</span></div>
    <div class="ios-row"><span class="label">Rain jacket</span><span class="value">$120</span></div>
  </div>
</div>
<div class="ios-layer sheet" data-layer="filters">
  <div class="ios-sheet medium" style="background:var(--ios-bg2)">
    <div class="grabber"></div>
    <div class="vstack stretch" style="--gap:20px;padding:12px 24px 24px">
      <div class="t-title2 bold">Filters</div>
      <div class="vstack stretch" style="--gap:6px"><div>Max price: $<span data-out="price">100</span></div><input type="range" class="ios-slider" min="10" max="200" step="10" value="100" data-bind="price" aria-label="Max price"></div>
      <div class="hstack"><span class="grow">In stock only</span><button class="ios-toggle" role="switch" aria-checked="true" aria-label="In stock only"></button></div>
      <button class="ios-btn prominent large full" data-close>Show results</button>
    </div>
  </div>
</div>`,
      caption: "Tap the filter button. The sheet stops at the `.medium` detent, and the slider updates the price as you drag. In the app, drag the grabber up to reach `.large`."
    },
    {
      t: "table",
      title: "More presentation modifiers",
      head: ["Modifier", "What it does", "@gorhom/bottom-sheet"],
      rows: [
        ["`.presentationDetents([.height(220)])`", "A fixed height in points.", "`snapPoints={[220]}`"],
        ["`.presentationDetents([.fraction(0.3), .large])`", "30% of the screen, or full.", "`snapPoints={[\"30%\", \"90%\"]}`"],
        ["`.presentationDetents([.medium, .large], selection: $detent)`", "Read or change the current detent from code.", "`onChange` + `snapToIndex`"],
        ["`.presentationBackgroundInteraction(.enabled(upThrough: .medium))`", "The screen behind stays usable while the sheet is at medium.", "no `backdropComponent`"],
        ["`.presentationCornerRadius(32)`", "Changes the corner radius.", "`backgroundStyle={{ borderRadius: 32 }}`"],
        ["`.presentationBackground(.thinMaterial)`", "A see-through sheet background.", "`backgroundComponent`"],
        ["`.interactiveDismissDisabled()`", "The user cannot swipe the sheet away.", "`enablePanDownToClose={false}`"]
      ]
    },
    { t: "p", text: "`.interactiveDismissDisabled` takes a `Bool`, so you can block the swipe only while there are unsaved changes. The user then has to tap Cancel or Save." },
    {
      t: "code",
      file: "EditProfileSheet.swift",
      check: "ios",
      code: `struct EditProfileSheet: View {
    let original: String
    @State private var name: String
    @Environment(\\.dismiss) private var dismiss

    init(name: String) {
        original = name
        _name = State(initialValue: name)
    }

    var hasChanges: Bool {
        name != original
    }

    var body: some View {
        NavigationStack {
            Form {
                TextField("Name", text: $name)
            }
            .navigationTitle("Edit profile")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") { dismiss() }
                }
            }
        }
        .interactiveDismissDisabled(hasChanges)
    }
}`,
      note: "`_name = State(initialValue: name)` sets the first value of a `@State` property inside an `init`. The underscore gives you the property wrapper itself, not the value."
    },

    { t: "h", text: "Full-screen covers and popovers" },
    { t: "p", text: "A **full-screen cover** hides the whole screen, with no card look and no swipe to close. Use it for flows that need all of the user's attention: sign in, a camera, a video. In React Native this is `presentationStyle=\"fullScreen\"`, or `presentation: \"fullScreenModal\"` in expo-router. In SwiftUI it is `.fullScreenCover(isPresented:)`, which works like `.sheet`. Because there is no swipe, always add a close button." },
    {
      t: "code",
      file: "SignInGate.swift",
      check: "ios",
      code: `struct SignInGate: View {
    @State private var showSignIn = false

    var body: some View {
        Button("Sign in") {
            showSignIn = true
        }
        .buttonStyle(.borderedProminent)
        .fullScreenCover(isPresented: $showSignIn) {
            SignInView()
        }
    }
}

struct SignInView: View {
    @Environment(\\.dismiss) private var dismiss
    @State private var email = ""

    var body: some View {
        NavigationStack {
            Form {
                TextField("Email", text: $email)
                    .textContentType(.emailAddress)
                    .keyboardType(.emailAddress)
                    .textInputAutocapitalization(.never)
            }
            .navigationTitle("Sign in")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close", systemImage: "xmark") {
                        dismiss()
                    }
                }
            }
        }
    }
}`
    },
    { t: "p", text: "A **popover** is a small bubble with an arrow that points at the button that opened it. React Native has no built-in popover. In SwiftUI, use `.popover(isPresented:)`. On iPad it is a bubble. On iPhone, iOS turns it into a sheet, unless you add `.presentationCompactAdaptation(.popover)` to the content (iOS 16.4+)." },
    {
      t: "code",
      file: "HelpButton.swift",
      check: "ios",
      code: `struct HelpButton: View {
    @State private var showHelp = false

    var body: some View {
        Button("Where is my code?", systemImage: "info.circle") {
            showHelp = true
        }
        .popover(isPresented: $showHelp) {
            Text("Your code is on the back of the gift card.")
                .padding()
                .presentationCompactAdaptation(.popover)
        }
    }
}`
    },

    { t: "h", text: "Alerts" },
    { t: "p", text: "In React Native, `Alert.alert(title, message, buttons)` is a function you call. Each button has a `style`: `\"cancel\"`, `\"destructive\"` or `\"default\"`.\n\nIn SwiftUI, an alert is a modifier, like a sheet. `.alert(\"Title\", isPresented: $show)` takes the buttons in one closure and the message in a second one. Each button has a `role:`. `.destructive` makes it red. `.cancel` marks the button that closes the alert without doing anything, and iOS puts it in the right place. Every button closes the alert after it runs, so you never set the `Bool` back to `false`." },
    {
      t: "compare",
      title: "Confirm before deleting",
      rnFile: "Photo.tsx",
      swiftFile: "PhotoView.swift",
      rn: `import { Alert, Button } from "react-native";

export function DeletePhotoButton({ onDelete }: { onDelete: () => void }) {
  function confirmDelete() {
    Alert.alert(
      "Delete photo?",
      "This photo will be removed from all your devices.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: onDelete },
      ]
    );
  }

  return <Button title="Delete photo" color="#FF3B30" onPress={confirmDelete} />;
}`,
      swift: `struct DeletePhotoButton: View {
    let onDelete: () -> Void
    @State private var showDelete = false

    var body: some View {
        Button("Delete photo", systemImage: "trash", role: .destructive) {
            showDelete = true
        }
        .alert("Delete photo?", isPresented: $showDelete) {
            Button("Delete", role: .destructive) {
                onDelete()
            }
            Button("Cancel", role: .cancel) { }
        } message: {
            Text("This photo will be removed from all your devices.")
        }
    }
}`,
      check: "ios",
      note: "An alert with no buttons at all gets one **OK** button. That is enough for a simple \"Saved\" or \"No connection\" message."
    },
    { t: "p", text: "React Native's `Alert.prompt` shows an alert with a text field, on iOS only. In SwiftUI, put a `TextField` in the alert's buttons closure. Use a separate `draft` state, so that Cancel does not change the real value." },
    {
      t: "compare",
      title: "An alert with a text field",
      rnFile: "RenamePhoto.tsx",
      swiftFile: "RenamePhotoButton.swift",
      rn: `function rename() {
  Alert.prompt(
    "Rename photo",
    "Enter a new name.",
    [
      { text: "Cancel", style: "cancel" },
      { text: "Save", onPress: (name) => name && setTitle(name) },
    ],
    "plain-text",
    title
  );
}`,
      swift: `struct RenamePhotoButton: View {
    @State private var title = "Beach day"
    @State private var draft = ""
    @State private var showRename = false

    var body: some View {
        Button("Rename photo", systemImage: "pencil") {
            draft = title
            showRename = true
        }
        .alert("Rename photo", isPresented: $showRename) {
            TextField("Name", text: $draft)
            Button("Save") {
                if !draft.isEmpty { title = draft }
            }
            Button("Cancel", role: .cancel) { }
        } message: {
            Text("Enter a new name.")
        }
    }
}`,
      check: "ios"
    },
    { t: "tip", title: "An alert for an error", text: "When the alert shows details of something, like an error, use the `presenting:` version: `.alert(\"Could not save\", isPresented: $showError, presenting: error) { _ in Button(\"OK\") { } } message: { error in Text(error.localizedDescription) }`. The closures receive the value, so you do not unwrap an optional." },

    { t: "h", text: "Action sheets → confirmationDialog" },
    { t: "p", text: "`ActionSheetIOS.showActionSheetWithOptions` shows a list of choices with a Cancel button. You pass the options as strings and get back an index.\n\nIn SwiftUI, use `.confirmationDialog`. It works like `.alert`: a title, a binding, and real `Button`s with their own actions, so there are no indexes to match. `titleVisibility: .visible` makes sure the title is shown. Without it, iOS may hide the title. iOS adds a Cancel button if you do not write one." },
    {
      t: "compare",
      title: "Photo options",
      rnFile: "PhotoOptions.tsx",
      swiftFile: "PhotoOptionsButton.swift",
      rn: `import { ActionSheetIOS } from "react-native";

function showOptions() {
  ActionSheetIOS.showActionSheetWithOptions(
    {
      title: "Share this photo",
      options: ["Save to Photos", "Copy link", "Delete", "Cancel"],
      destructiveButtonIndex: 2,
      cancelButtonIndex: 3,
    },
    (index) => {
      if (index === 0) savePhoto();
      if (index === 1) copyLink();
      if (index === 2) deletePhoto();
    }
  );
}`,
      swift: `struct PhotoOptionsButton: View {
    @State private var showOptions = false

    var body: some View {
        Button("Options", systemImage: "ellipsis") {
            showOptions = true
        }
        .confirmationDialog("Share this photo",
                            isPresented: $showOptions,
                            titleVisibility: .visible) {
            Button("Save to Photos") { }
            Button("Copy link") { }
            Button("Delete", role: .destructive) { }
            Button("Cancel", role: .cancel) { }
        }
    }
}`,
      check: "ios"
    },
    {
      t: "preview",
      height: 700,
      html: `<div class="ios-nav"><div class="bar"><div class="lead"><button class="navbtn"><i class="sym" data-s="chevron.left"></i>Album</button></div><div class="title">Beach day</div><div class="trail"><button class="glass-btn" data-open="options" aria-label="Options"><i class="sym" data-s="ellipsis"></i></button></div></div></div>
<div class="ios-img img-sunset mountains r0" style="height:330px"></div>
<div class="vstack stretch pad" style="--gap:12px">
  <button class="ios-btn bordered large full" data-open="rename"><i class="sym" data-s="pencil"></i>Rename photo</button>
  <button class="ios-btn bordered destructive large full" data-open="delete"><i class="sym" data-s="trash"></i>Delete photo</button>
</div>
<div class="ios-layer alert" data-layer="delete">
  <div class="ios-alert"><div class="a-title">Delete photo?</div><div class="a-msg">This photo will be removed from all your devices.</div><div class="a-actions"><button data-close>Cancel</button><button class="destructive" data-close>Delete</button></div></div>
</div>
<div class="ios-layer alert" data-layer="rename">
  <div class="ios-alert"><div class="a-title">Rename photo</div><div class="a-msg">Enter a new name.</div><input class="ios-field rounded" value="Beach day" aria-label="Name"><div class="a-actions"><button data-close>Cancel</button><button data-close>Save</button></div></div>
</div>
<div class="ios-layer dialog" data-layer="options">
  <div class="ios-dialog"><div class="d-group"><div class="d-title">Share this photo</div><button data-close>Save to Photos</button><button data-close>Copy link</button><button class="destructive" data-close>Delete</button></div><div class="d-group"><button class="cancel" data-close>Cancel</button></div></div>
</div>`,
      caption: "Three buttons, three presentations: **Rename photo** opens the alert with a text field, **Delete photo** opens the destructive alert, and **•••** opens the confirmation dialog."
    },

    { t: "h", text: "Toasts and snackbars" },
    { t: "p", text: "iOS has no toast or snackbar. In React Native you install `react-native-toast-message`, or you animate an absolute-positioned view. In SwiftUI you build one in a few lines, and make it reusable with a view modifier:\n\nAn `.overlay(alignment: .bottom)` shows the toast when a message exists. `.transition(.move(edge: .bottom).combined(with: .opacity))` slides it in and out. `.task(id: message)` waits two seconds, then clears the message. The task starts again each time the message changes, and SwiftUI cancels the old one." },
    {
      t: "compare",
      title: "A reusable toast",
      rnFile: "Profile.tsx",
      swiftFile: "Toast.swift",
      rn: `import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";

export default function Profile() {
  const [name, setName] = useState("Ada");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <View style={{ flex: 1 }}>
      <TextInput value={name} onChangeText={setName} style={styles.field} />
      <Button title="Save changes" onPress={() => setToast("Saved")} />

      {toast && (
        <Animated.View entering={FadeInDown} exiting={FadeOutDown} style={styles.toast}>
          <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
          <Text style={styles.toastText}>{toast}</Text>
        </Animated.View>
      )}
    </View>
  );
}
// styles.toast: position "absolute", bottom: 48, alignSelf: "center", ...`,
      swift: `import SwiftUI

struct ToastModifier: ViewModifier {
    @Binding var message: String?

    func body(content: Content) -> some View {
        content
            .overlay(alignment: .bottom) {
                if let message {
                    Label(message, systemImage: "checkmark.circle")
                        .font(.subheadline.weight(.medium))
                        .foregroundStyle(Color(.systemBackground))
                        .padding(.horizontal, 18)
                        .padding(.vertical, 12)
                        .background(Color(.label), in: .capsule)
                        .padding(.bottom, 32)
                        .transition(.move(edge: .bottom).combined(with: .opacity))
                }
            }
            .animation(.spring(duration: 0.35), value: message)
            .task(id: message) {
                guard let message else { return }
                AccessibilityNotification.Announcement(message).post()
                do {
                    try await Task.sleep(for: .seconds(2))
                    self.message = nil
                } catch {
                    // Cancelled: a new message arrived, or the view went away.
                }
            }
    }
}

extension View {
    func toast(_ message: Binding<String?>) -> some View {
        modifier(ToastModifier(message: message))
    }
}

struct ProfileView: View {
    @State private var name = "Ada"
    @State private var toastMessage: String?

    var body: some View {
        NavigationStack {
            Form {
                TextField("Name", text: $name)
                Button("Save changes") {
                    toastMessage = "Saved"
                }
            }
            .navigationTitle("Profile")
        }
        .toast($toastMessage)
    }
}

#Preview {
    ProfileView()
}`,
      check: "ios",
      note: "`Color(.label)` is black in light mode and white in dark mode, and `Color(.systemBackground)` is the opposite. The toast stands out in both. `AccessibilityNotification.Announcement` makes VoiceOver read the message aloud."
    },
    {
      t: "preview",
      height: 460,
      html: `<div class="ios-nav"><div class="large">Profile</div></div>
<div class="ios-list">
  <div class="ios-group">
    <div class="ios-row"><input class="ios-field" value="Ada" aria-label="Name"></div>
    <button class="ios-row action" data-open="toast">Save changes</button>
  </div>
</div>
<div class="ios-layer toast" data-layer="toast" data-autoclose="2000"><div class="ios-toast"><i class="sym" data-s="checkmark.circle"></i>Saved</div></div>`,
      caption: "Tap **Save changes**. The toast slides up, stays for two seconds, then fades away."
    },
    { t: "warn", title: "Do not clear the message after a cancelled sleep", text: "If you write `try? await Task.sleep(...)` and then `message = nil`, a cancelled task still reaches `message = nil`, because `try?` hides the cancellation. When the user saves twice quickly, the first task then clears the second message too early. Put `message = nil` inside `do`, after the `try await`, like the code above." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`<Modal visible={show}>`", "`.sheet(isPresented: $show) { }`", "Swiping down sets `show` back to `false`."],
        ["`presentationStyle=\"pageSheet\"`", "`.sheet` (the default look)", "The card style with the parent screen behind."],
        ["`presentationStyle=\"fullScreen\"`", "`.fullScreenCover(isPresented:) { }`", "No swipe to close. Add a close button."],
        ["expo-router `presentation: \"modal\"`", "`.sheet` on the presenting view", "A sheet is state, not a route."],
        ["`visible={item !== null}` + `{item && ...}`", "`.sheet(item: $item) { item in }`", "The item must be `Identifiable`."],
        ["`onClose` prop, `router.back()`", "`@Environment(\\.dismiss)` + `dismiss()`", "Works in sheets, covers and pushed screens."],
        ["`onRequestClose`", "nothing", "SwiftUI updates the binding for you."],
        ["`onDismiss`", "`.sheet(isPresented:onDismiss:)`", "Runs however the sheet closed."],
        ["callback prop `onDone(value)`", "a closure property, or a `@Binding`", "Call it, then `dismiss()`."],
        ["`snapPoints={[\"50%\", \"90%\"]}`", "`.presentationDetents([.medium, .large])`", "Also `.height(220)` and `.fraction(0.3)`."],
        ["the bottom sheet handle", "`.presentationDragIndicator(.visible)`", ""],
        ["`enablePanDownToClose={false}`", "`.interactiveDismissDisabled()`", "Pass a `Bool` to block only with unsaved changes."],
        ["`Alert.alert(title, message, buttons)`", "`.alert(\"Title\", isPresented:) { buttons } message: { Text }`", "Declared on a view, shown by state."],
        ["`style: \"cancel\"` / `\"destructive\"`", "`role: .cancel` / `role: .destructive`", ""],
        ["`Alert.prompt` (iOS only)", "a `TextField` inside `.alert`", "Use a draft state so Cancel changes nothing."],
        ["`ActionSheetIOS.showActionSheetWithOptions`", "`.confirmationDialog(\"Title\", isPresented:) { }`", "Real buttons, no indexes."],
        ["a popover package", "`.popover` + `.presentationCompactAdaptation(.popover)`", "Without the adaptation, iPhone shows a sheet."],
        ["`react-native-toast-message`", "`.overlay` + `.transition` + `.task(id:)`", "No native toast on iOS."]
      ]
    },
    { t: "warn", title: "Only one presentation at a time", text: "A view can show one sheet, alert or dialog at a time. If you set two `Bool`s to `true` together, only the first presentation appears. To show an alert after a sheet closes, set its `Bool` in the sheet's `onDismiss:`." },

    {
      t: "exercise",
      title: "An Add item sheet",
      prompt: "Make a `ShoppingListView` with a `List` of item names and a **+** toolbar button. The button opens a sheet at the `.medium` detent with a `TextField` and an **Add** button. Tapping **Add** sends the name back to the list (which appends it) and closes the sheet. **Add** is disabled while the field is empty.",
      hint: "Give the sheet view a closure property `let onAdd: (String) -> Void` and read `@Environment(\\.dismiss)`. The list can be `List(items, id: \\.self) { Text($0) }`.",
      solution: `struct ShoppingListView: View {
    @State private var items = ["Milk", "Bread"]
    @State private var showAdd = false

    var body: some View {
        NavigationStack {
            List(items, id: \\.self) { item in
                Text(item)
            }
            .navigationTitle("Shopping")
            .toolbar {
                Button("Add item", systemImage: "plus") {
                    showAdd = true
                }
            }
            .sheet(isPresented: $showAdd) {
                AddItemSheet { name in
                    items.append(name)
                }
                .presentationDetents([.medium])
            }
        }
    }
}

struct AddItemSheet: View {
    let onAdd: (String) -> Void
    @Environment(\\.dismiss) private var dismiss
    @State private var name = ""

    var body: some View {
        VStack(spacing: 16) {
            TextField("Item name", text: $name)
                .textFieldStyle(.roundedBorder)
            Button("Add") {
                onAdd(name)
                dismiss()
            }
            .buttonStyle(.borderedProminent)
            .disabled(name.isEmpty)
        }
        .padding(24)
    }
}

#Preview {
    ShoppingListView()
}`,
      check: "ios",
      explain: "The parent owns the list and decides what to do with the new name. The sheet only collects the name. This keeps the sheet reusable, like a React component with an `onSubmit` prop."
    },
    {
      t: "quiz",
      q: "How does a view inside a sheet close the sheet?",
      options: ["It calls `router.back()`", "It sets `visible = false` on the sheet", "It reads `@Environment(\\.dismiss)` and calls `dismiss()`", "It calls `self.close()`"],
      answer: 2,
      why: "`dismiss` is a function from the environment that closes the current presentation. The parent's `Bool` is set back to `false` for you."
    },
    {
      t: "quiz",
      q: "Which modifier makes a sheet stop at half the screen, with an option to drag it to full height?",
      options: ["`.sheetHeight(.half)`", "`.presentationDetents([.medium, .large])`", "`.frame(height: 400)` on the sheet content", "`.snapPoints([\"50%\", \"100%\"])`"],
      answer: 1,
      why: "Detents are the heights where a sheet can rest. With two detents, the user can drag between them. A frame on the content does not change the sheet's height."
    }
  ]
});

GUIDE.add({
  id: "loading",
  section: "patterns",
  order: 5,
  title: "Loading, empty & error states",
  navTitle: "Loading, empty & error",
  rn: ["ActivityIndicator", "skeleton placeholders", "ListEmptyComponent", "{ status: ... } unions", "useEffect + fetch"],
  swift: ["ProgressView", ".redacted(reason:)", "ContentUnavailableView", "LoadState enum", ".task(id:)", ".overlay"],
  summary: "Every screen that loads data has four states: loading, loaded, empty and failed. This page shows the SwiftUI view for each one, then drives a whole screen from one `LoadState` enum, with a retry button and a saving overlay.",
  minutes: 24,
  blocks: [
    { t: "h", text: "ActivityIndicator → ProgressView" },
    { t: "p", text: "React Native has `ActivityIndicator` for a spinner and no built-in progress bar. SwiftUI has one view for both: `ProgressView`.\n\nWith no value, `ProgressView()` is a spinner. Give it a title and it shows the text under the spinner. Give it a `value:` and it becomes a bar that fills up. A progress view with a value is called **determinate**: it knows how much work is done." },
    {
      t: "compare",
      title: "Spinners and a progress bar",
      rnFile: "Spinners.tsx",
      swiftFile: "LoadingExamples.swift",
      rn: `import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export function LoadingExamples({ uploaded, total }: { uploaded: number; total: number }) {
  return (
    <View style={{ gap: 32, padding: 16 }}>
      <ActivityIndicator />

      <View style={{ alignItems: "center", gap: 8 }}>
        <ActivityIndicator size="large" />
        <Text style={{ color: "#8E8E93" }}>Loading orders…</Text>
      </View>

      {/* No built-in progress bar: draw one */}
      <View style={{ gap: 6 }}>
        <Text>Uploading photos</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: \`\${(uploaded / total) * 100}%\` }]} />
        </View>
        <Text style={{ color: "#8E8E93" }}>{uploaded} of {total}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 4, borderRadius: 2, backgroundColor: "#E5E5EA" },
  fill: { height: 4, borderRadius: 2, backgroundColor: "#007AFF" },
});`,
      swift: `import SwiftUI

struct LoadingExamples: View {
    let uploaded = 3
    let total = 5

    var body: some View {
        VStack(spacing: 32) {
            ProgressView()

            ProgressView("Loading orders…")
                .controlSize(.large)

            ProgressView(value: Double(uploaded), total: Double(total)) {
                Text("Uploading photos")
            } currentValueLabel: {
                Text("\\(uploaded) of \\(total)")
            }
        }
        .padding()
    }
}

#Preview {
    LoadingExamples()
}`,
      check: "ios",
      note: "`value:` and `total:` must be the same number type, so the `Int`s are turned into `Double`s. Without `total:`, the value goes from 0 to 1."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="vstack" style="--gap:32px;padding:12px 0">
  <span class="ios-progress"></span>
  <div class="vstack" style="--gap:8px"><span class="ios-progress lg"></span><span class="secondary">Loading orders…</span></div>
  <div class="vstack stretch fill-w" style="--gap:6px"><span>Uploading photos</span><div class="ios-progress-bar" style="--p:60%"><i></i></div><span class="t-subheadline secondary">3 of 5</span></div>
</div>`,
      caption: "From the top: `ProgressView()`, a large spinner with a title, and a determinate bar at 3 of 5."
    },
    { t: "rn", title: "One view, chosen by its parameters", text: "In React Native, a spinner and a progress bar are different components, and the bar is often a package. In SwiftUI, `ProgressView` picks its look from what you give it: no value means \"busy, but I do not know how long\", a value means \"this much is done\".\n\n`size=\"large\"` becomes `.controlSize(.large)`. `.controlSize` also works on other controls, like buttons, and it applies to every control inside the view you put it on." },

    { t: "h", text: "Skeletons with .redacted" },
    { t: "p", text: "A **skeleton** is a grey outline of the content that is coming. It feels faster than a spinner, because the layout does not jump when the data arrives. In React Native you draw grey `View`s by hand that copy your real layout, or use a skeleton package.\n\nIn SwiftUI you do not draw a second layout. You show the real views with sample data, and add `.redacted(reason: .placeholder)`. SwiftUI replaces every `Text` and `Image` inside with a grey rounded shape of the same size. Backgrounds and shapes stay as they are." },
    {
      t: "compare",
      title: "The same rows as a skeleton",
      rnFile: "OrderList.tsx",
      swiftFile: "OrdersList.swift",
      rn: `function OrderRowSkeleton() {
  return (
    <View style={styles.row}>
      <View style={[styles.bone, { width: 44, height: 44, borderRadius: 10 }]} />
      <View style={{ flex: 1, gap: 6 }}>
        <View style={[styles.bone, { width: "60%", height: 14 }]} />
        <View style={[styles.bone, { width: "35%", height: 12 }]} />
      </View>
    </View>
  );
}

export function OrderList({ orders, loading }: { orders: Order[]; loading: boolean }) {
  if (loading) {
    return <View>{[1, 2, 3, 4].map((i) => <OrderRowSkeleton key={i} />)}</View>;
  }
  return (
    <FlatList
      data={orders}
      keyExtractor={(o) => o.id}
      renderItem={({ item }) => <OrderRow order={item} />}
    />
  );
}
// styles.bone: backgroundColor "#E5E5EA", borderRadius 6`,
      swift: `import SwiftUI

struct Order: Identifiable {
    let id = UUID()
    let title: String
    let status: String

    static let placeholders = (1...4).map { _ in
        Order(title: "Order #0000", status: "Arriving on Thursday")
    }
}

struct OrderRow: View {
    let order: Order

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: "shippingbox")
                .font(.title3)
                .foregroundStyle(.blue)
                .frame(width: 44, height: 44)
                .background(Color.blue.opacity(0.15), in: .rect(cornerRadius: 10))
            VStack(alignment: .leading, spacing: 4) {
                Text(order.title)
                    .font(.headline)
                Text(order.status)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
        }
    }
}

struct OrdersList: View {
    let orders: [Order]
    let isLoading: Bool

    var body: some View {
        List(isLoading ? Order.placeholders : orders) { order in
            OrderRow(order: order)
        }
        .redacted(reason: isLoading ? .placeholder : [])
        .allowsHitTesting(!isLoading)
    }
}

#Preview("Loading") {
    OrdersList(orders: [], isLoading: true)
}`,
      check: "ios",
      note: "`[]` means \"no redaction reasons\", so nothing is redacted. `.allowsHitTesting(!isLoading)` stops taps on the fake rows. The sample text decides the size of each grey bar, so pick text with a realistic length."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-seg" data-bind="rows"><button aria-pressed="true">Loading</button><button>Loaded</button></div>
<div data-case="rows:Loading">
  <div class="ios-group">
    <div class="ios-row"><div class="skeleton block" style="width:44px;height:44px;border-radius:10px;flex:none"></div><div class="label vstack leading" style="--gap:6px"><div class="skeleton line" style="width:55%"></div><div class="skeleton line" style="width:80%;height:12px"></div></div></div>
    <div class="ios-row"><div class="skeleton block" style="width:44px;height:44px;border-radius:10px;flex:none"></div><div class="label vstack leading" style="--gap:6px"><div class="skeleton line" style="width:55%"></div><div class="skeleton line" style="width:80%;height:12px"></div></div></div>
    <div class="ios-row"><div class="skeleton block" style="width:44px;height:44px;border-radius:10px;flex:none"></div><div class="label vstack leading" style="--gap:6px"><div class="skeleton line" style="width:55%"></div><div class="skeleton line" style="width:80%;height:12px"></div></div></div>
  </div>
</div>
<div data-case="rows:Loaded" hidden>
  <div class="ios-group">
    <div class="ios-row"><span class="ios-icon c-blue" style="width:44px;height:44px;border-radius:10px;background:color-mix(in srgb,var(--ios-blue) 15%,transparent)"><i class="sym" data-s="shippingbox"></i></span><span class="label"><span class="t-headline">Order #1042</span><span class="sub">Arriving on Thursday</span></span></div>
    <div class="ios-row"><span class="ios-icon c-blue" style="width:44px;height:44px;border-radius:10px;background:color-mix(in srgb,var(--ios-blue) 15%,transparent)"><i class="sym" data-s="shippingbox"></i></span><span class="label"><span class="t-headline">Order #1039</span><span class="sub">Delivered</span></span></div>
    <div class="ios-row"><span class="ios-icon c-blue" style="width:44px;height:44px;border-radius:10px;background:color-mix(in srgb,var(--ios-blue) 15%,transparent)"><i class="sym" data-s="shippingbox"></i></span><span class="label"><span class="t-headline">Order #1031</span><span class="sub">Delivered</span></span></div>
  </div>
</div>`,
      caption: "Switch between **Loading** and **Loaded**. The rows keep the same size, so nothing jumps. This preview pulses, like the `skeleton(_:)` modifier below."
    },
    { t: "h3", text: "Add a pulse" },
    { t: "p", text: "SwiftUI's placeholders do not move. To make them pulse, animate the opacity with `.phaseAnimator`. A phase animator moves through a list of values again and again, and animates between them. Wrap it in a small modifier so every screen can use it." },
    {
      t: "code",
      file: "Skeleton.swift",
      check: "ios",
      code: `extension View {
    @ViewBuilder
    func skeleton(_ isLoading: Bool) -> some View {
        if isLoading {
            self
                .redacted(reason: .placeholder)
                .phaseAnimator([1.0, 0.45]) { view, opacity in
                    view.opacity(opacity)
                } animation: { _ in
                    .easeInOut(duration: 0.8)
                }
                .allowsHitTesting(false)
        } else {
            self
        }
    }
}

// Use it:
struct ProfileHeader: View {
    let isLoading: Bool

    var body: some View {
        HStack {
            Circle()
                .fill(.gray.opacity(0.3))
                .frame(width: 56, height: 56)
            VStack(alignment: .leading) {
                Text("Ada Obi")
                    .font(.headline)
                Text("Member since 2021")
                    .foregroundStyle(.secondary)
            }
        }
        .skeleton(isLoading)
    }
}`,
      note: "Add `.unredacted()` to a view inside a redacted area to keep it visible, for example a screen title or a Cancel button."
    },

    { t: "h", text: "Empty states with ContentUnavailableView" },
    { t: "p", text: "In React Native, `FlatList` has `ListEmptyComponent`, and you design the empty view yourself: an icon, a title, a line of text, maybe a button.\n\nSwiftUI has a ready-made view for this: `ContentUnavailableView` (iOS 17+). It has the standard iOS layout for an empty or missing screen. Show it in an `.overlay` on the list, only when the list is empty. The list stays on screen behind it, so pull to refresh and the search bar still work." },
    {
      t: "compare",
      title: "No orders yet",
      rnFile: "Orders.tsx",
      swiftFile: "OrdersView.swift",
      rn: `<FlatList
  data={orders}
  keyExtractor={(o) => o.id}
  renderItem={({ item }) => <OrderRow order={item} />}
  contentContainerStyle={orders.length === 0 && { flex: 1 }}
  ListEmptyComponent={
    <View style={styles.empty}>
      <Ionicons name="cube-outline" size={52} color="#C7C7CC" />
      <Text style={styles.emptyTitle}>No orders yet</Text>
      <Text style={styles.emptyText}>Your orders will appear here.</Text>
      <Button title="Start shopping" onPress={() => router.push("/shop")} />
    </View>
  }
/>`,
      swift: `struct Order: Identifiable {
    let id = UUID()
    let title: String
}

struct OrdersView: View {
    @State private var orders: [Order] = []

    var body: some View {
        NavigationStack {
            List(orders) { order in
                Text(order.title)
            }
            .overlay {
                if orders.isEmpty {
                    ContentUnavailableView {
                        Label("No orders yet", systemImage: "shippingbox")
                    } description: {
                        Text("Your orders will appear here.")
                    } actions: {
                        Button("Start shopping") { }
                            .buttonStyle(.borderedProminent)
                    }
                }
            }
            .navigationTitle("Orders")
        }
    }
}

#Preview {
    OrdersView()
}`,
      check: "ios",
      note: "Without a button, use the short form: `ContentUnavailableView(\"No orders yet\", systemImage: \"shippingbox\", description: Text(\"Your orders will appear here.\"))`."
    },
    { t: "p", text: "A search with no results is a special empty state. `ContentUnavailableView.search(text:)` shows the standard iOS message with the search words in it, in the user's language. You write no text at all." },
    {
      t: "code",
      file: "ContactSearchView.swift",
      check: "ios",
      code: `struct ContactSearchView: View {
    let contacts = ["Ada Obi", "Ben Silva", "Chen Wei"]
    @State private var query = ""

    var results: [String] {
        query.isEmpty ? contacts : contacts.filter { $0.localizedStandardContains(query) }
    }

    var body: some View {
        NavigationStack {
            List(results, id: \\.self) { name in
                Text(name)
            }
            .overlay {
                if results.isEmpty {
                    ContentUnavailableView.search(text: query)
                }
            }
            .searchable(text: $query)
            .navigationTitle("Contacts")
        }
    }
}`,
      note: "`localizedStandardContains` ignores upper and lower case and accents, the way search works across iOS."
    },

    { t: "h", text: "Error states with a retry button" },
    { t: "p", text: "An error state is an empty state with a reason and a way out. Use `ContentUnavailableView` again, with a warning icon, a message the user understands, and a **Try again** button in `actions:`.\n\n`error.localizedDescription` is not always helpful. For your own error types it is often a vague sentence like \"The operation couldn't be completed.\" Turn the errors you expect into plain sentences. Network errors from `URLSession` are `URLError`s, and their `code` tells you what happened." },
    {
      t: "compare",
      title: "An error view with a friendly message",
      rnFile: "ErrorState.tsx",
      swiftFile: "ErrorStateView.swift",
      rn: `function friendlyMessage(error: unknown) {
  if (error instanceof TypeError) {
    // fetch() throws a TypeError when there is no network
    return "You are offline. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <View style={styles.empty}>
      <Ionicons name="warning-outline" size={52} color="#C7C7CC" />
      <Text style={styles.emptyTitle}>Could not load orders</Text>
      <Text style={styles.emptyText}>{friendlyMessage(error)}</Text>
      <Button title="Try again" onPress={onRetry} />
    </View>
  );
}`,
      swift: `import SwiftUI

func friendlyMessage(for error: Error) -> String {
    if let urlError = error as? URLError {
        switch urlError.code {
        case .notConnectedToInternet:
            return "You are offline. Check your connection and try again."
        case .timedOut:
            return "The server took too long to answer. Try again in a moment."
        default:
            break
        }
    }
    return "Something went wrong. Please try again."
}

struct ErrorStateView: View {
    let error: Error
    let retry: () -> Void

    var body: some View {
        ContentUnavailableView {
            Label("Could not load orders", systemImage: "exclamationmark.triangle")
        } description: {
            Text(friendlyMessage(for: error))
        } actions: {
            Button("Try again", action: retry)
                .buttonStyle(.bordered)
        }
    }
}

#Preview {
    ErrorStateView(error: URLError(.notConnectedToInternet)) { }
}`,
      check: "ios",
      note: "`Button(\"Try again\", action: retry)` passes the `retry` function as the button's action. It is the same as `Button(\"Try again\") { retry() }`."
    },

    { t: "h", text: "One LoadState enum for the whole screen" },
    { t: "p", text: "With separate `isLoading`, `error` and `data` states, you can end up in states that make no sense, like loading and failed at the same time. In TypeScript you fix this with a union type: `{ status: \"loading\" } | { status: \"loaded\"; orders: Order[] } | ...`.\n\nSwift has the same idea, and it is stronger: an `enum` with **associated values**. Each case can carry its own data, like `.loaded([Order])` or `.failed(String)`. The screen then has exactly one state at a time, and a `switch` draws it. The compiler checks that you handled every case. See [Enums & pattern matching](#swift-enums).\n\nFor loading, use `.task(id: attempt)`. It runs when the screen appears, and again every time `attempt` changes. So the retry button only needs `attempt += 1`." },
    {
      t: "compare",
      title: "A screen driven by LoadState",
      rnFile: "app/orders.tsx",
      swiftFile: "OrdersScreen.swift",
      rn: `type LoadState =
  | { status: "loading" }
  | { status: "loaded"; orders: Order[] }
  | { status: "empty" }
  | { status: "failed"; message: string };

export default function Orders() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    fetchOrders()
      .then((orders) => {
        if (cancelled) return;
        setState(orders.length > 0 ? { status: "loaded", orders } : { status: "empty" });
      })
      .catch((e) => {
        if (!cancelled) setState({ status: "failed", message: friendlyMessage(e) });
      });
    return () => { cancelled = true; };
  }, [attempt]);

  switch (state.status) {
    case "loading":
      return <ActivityIndicator size="large" style={{ flex: 1 }} />;
    case "empty":
      return <EmptyOrders />;
    case "failed":
      return <ErrorState message={state.message} onRetry={() => setAttempt((a) => a + 1)} />;
    case "loaded":
      return <FlatList data={state.orders} renderItem={({ item }) => <OrderRow order={item} />} />;
  }
}`,
      swift: `import SwiftUI

struct Order: Identifiable {
    let id = UUID()
    let title: String
    let status: String
}

enum LoadState {
    case loading
    case loaded([Order])
    case empty
    case failed(String)
}

struct OrdersScreen: View {
    @State private var state = LoadState.loading
    @State private var attempt = 0

    var body: some View {
        NavigationStack {
            content
                .navigationTitle("Orders")
        }
        .task(id: attempt) {
            await load()
        }
    }

    @ViewBuilder
    var content: some View {
        switch state {
        case .loading:
            ProgressView("Loading orders…")
                .controlSize(.large)
        case .loaded(let orders):
            List(orders) { order in
                VStack(alignment: .leading) {
                    Text(order.title)
                        .font(.headline)
                    Text(order.status)
                        .foregroundStyle(.secondary)
                }
            }
        case .empty:
            ContentUnavailableView("No orders yet", systemImage: "shippingbox",
                                   description: Text("Your orders will appear here."))
        case .failed(let message):
            ContentUnavailableView {
                Label("Could not load orders", systemImage: "exclamationmark.triangle")
            } description: {
                Text(message)
            } actions: {
                Button("Try again") {
                    attempt += 1
                }
                .buttonStyle(.bordered)
            }
        }
    }

    func load() async {
        state = .loading
        do {
            let orders = try await fetchOrders()
            state = orders.isEmpty ? .empty : .loaded(orders)
        } catch is CancellationError {
            // The screen went away, or a new attempt started. Do nothing.
        } catch {
            state = .failed(error.localizedDescription)
        }
    }

    func fetchOrders() async throws -> [Order] {
        try await Task.sleep(for: .seconds(1))     // stands in for a network call
        return [
            Order(title: "Order #1042", status: "Arriving on Thursday"),
            Order(title: "Order #1039", status: "Delivered")
        ]
    }
}

#Preview {
    OrdersScreen()
}`,
      check: "ios",
      note: "`case .loaded(let orders):` takes the array out of the case so you can use it. In a real app, use `friendlyMessage(for: error)` from the section above instead of `localizedDescription`."
    },
    {
      t: "preview",
      height: 720,
      html: `<div class="vstack stretch pad-h" style="--gap:6px;padding-top:4px">
  <div class="t-caption2 tertiary center">PREVIEW ONLY: PICK A STATE</div>
  <div class="ios-seg" data-bind="state"><button aria-pressed="true">Loading</button><button>Loaded</button><button>Empty</button><button>Failed</button></div>
</div>
<div class="ios-nav"><div class="large">Orders</div></div>
<div data-case="state:Loading">
  <div class="vstack" style="height:480px;justify-content:center;--gap:10px"><span class="ios-progress lg"></span><span class="secondary">Loading orders…</span></div>
</div>
<div data-case="state:Loaded" hidden>
  <div class="ios-list">
    <div class="ios-group">
      <div class="ios-row"><span class="label"><span class="t-headline">Order #1042</span><span class="sub">Arriving on Thursday</span></span></div>
      <div class="ios-row"><span class="label"><span class="t-headline">Order #1039</span><span class="sub">Delivered</span></span></div>
    </div>
  </div>
</div>
<div data-case="state:Empty" hidden>
  <div class="vstack" style="height:480px;justify-content:center">
    <div class="ios-empty"><i class="sym" data-s="shippingbox"></i><b>No orders yet</b><span>Your orders will appear here.</span></div>
  </div>
</div>
<div data-case="state:Failed" hidden>
  <div class="vstack" style="height:480px;justify-content:center">
    <div class="ios-empty"><i class="sym" data-s="exclamationmark.triangle"></i><b>Could not load orders</b><span>You are offline. Check your connection and try again.</span><button class="ios-btn bordered" style="margin-top:14px">Try again</button></div>
  </div>
</div>`,
      caption: "Pick each state. The segmented control is only part of this preview. In the app, `load()` sets the state, and **Try again** adds 1 to `attempt`, which runs `.task(id:)` again."
    },
    { t: "rn", title: "No cancelled flag", text: "In the React version, the `cancelled` flag stops an old request from writing its result after the screen is gone, or after a newer attempt started.\n\n`.task(id:)` handles this for you. When `attempt` changes or the screen disappears, SwiftUI **cancels** the running task. `Task.sleep` and `URLSession` notice the cancel and throw, so the old request never reaches `state = ...`." },
    { t: "warn", title: "A cancelled task is not an error", text: "If you treat every thrown error as a failure, the screen can flash the error view when the user leaves quickly or taps **Try again** twice. Catch the cancel first and do nothing: `catch is CancellationError { }`. Note that `URLSession` reports a cancel as `URLError(.cancelled)`, so check for that code too when you load from the network." },

    { t: "h", text: "Overlays while saving" },
    { t: "p", text: "Some work happens on top of content that is already on screen, like saving a form. You keep the form visible, block input, and show a small box with a spinner.\n\nIn React Native this is a `View` with `StyleSheet.absoluteFill` on top of the screen. In SwiftUI it is `.overlay`, with an `if` inside. `.disabled(isSaving)` blocks every control in the form at once." },
    {
      t: "compare",
      title: "A saving overlay",
      rnFile: "EditProfile.tsx",
      swiftFile: "EditProfileView.swift",
      rn: `export function EditProfile() {
  const [name, setName] = useState("Ada");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await api.saveProfile({ name });
    setSaving(false);
  }

  return (
    <View style={{ flex: 1 }}>
      <TextInput value={name} onChangeText={setName} editable={!saving} />
      <Button title="Save" onPress={save} disabled={saving} />

      {saving && (
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          <View style={styles.hud}>
            <ActivityIndicator size="large" />
            <Text style={styles.hudText}>Saving…</Text>
          </View>
        </View>
      )}
    </View>
  );
}`,
      swift: `struct EditProfileView: View {
    @State private var name = "Ada"
    @State private var isSaving = false

    var body: some View {
        NavigationStack {
            Form {
                TextField("Name", text: $name)
                Button("Save") {
                    Task { await save() }
                }
            }
            .disabled(isSaving)
            .overlay {
                if isSaving {
                    ProgressView("Saving…")
                        .controlSize(.large)
                        .padding(24)
                        .background(.regularMaterial, in: .rect(cornerRadius: 16))
                }
            }
            .animation(.default, value: isSaving)
            .navigationTitle("Edit profile")
        }
    }

    func save() async {
        isSaving = true
        try? await Task.sleep(for: .seconds(1.5))     // stands in for a network call
        isSaving = false
    }
}

#Preview {
    EditProfileView()
}`,
      check: "ios",
      note: "A button's action is not `async`, so `Task { await save() }` starts the async work from it. Here a task is correct, because the work belongs to the tap. `.task` is for work that belongs to the screen being visible."
    },
    {
      t: "preview",
      height: 460,
      html: `<div class="ios-nav"><div class="large">Edit profile</div></div>
<div class="ios-list">
  <div class="ios-group">
    <div class="ios-row"><input class="ios-field" value="Ada" aria-label="Name"></div>
    <button class="ios-row action" data-open="saving">Save</button>
  </div>
</div>
<div class="ios-layer" data-layer="saving" data-autoclose="1500"><div class="ios-alert" style="width:170px;padding:24px"><div class="vstack" style="--gap:12px"><span class="ios-progress lg"></span><span class="t-subheadline secondary">Saving…</span></div></div></div>`,
      caption: "Tap **Save**. The material box with the spinner shows for 1.5 seconds, while the form behind it is disabled."
    },
    { t: "tip", title: "A spinner inside the button", text: "For a single button, you can also swap its label: `Button { Task { await save() } } label: { if isSaving { ProgressView() } else { Text(\"Save\") } }`. Add `.disabled(isSaving)` so a second tap does nothing." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`<ActivityIndicator />`", "`ProgressView()`", "A spinner."],
        ["`size=\"large\"`", "`.controlSize(.large)`", ""],
        ["`color=\"...\"`", "`.tint(...)`", ""],
        ["text next to the spinner", "`ProgressView(\"Loading orders…\")`", "The title shows under the spinner."],
        ["a progress bar package, or a `View` with `width: \"60%\"`", "`ProgressView(value: 3, total: 5)`", "Add `label:` and `currentValueLabel:` for text."],
        ["skeleton `View`s that copy the layout", "`.redacted(reason: .placeholder)` on the real views", "Use sample data with realistic text lengths."],
        ["a part that should not be grey", "`.unredacted()`", ""],
        ["a pulsing skeleton", "`.phaseAnimator([1.0, 0.45]) { view, o in view.opacity(o) }`", "iOS 17+."],
        ["`ListEmptyComponent`", "`.overlay { if items.isEmpty { ContentUnavailableView(...) } }`", "The list stays behind it."],
        ["a \"No results\" view for search", "`ContentUnavailableView.search(text: query)`", "Standard text in the user's language."],
        ["an error view with a retry button", "`ContentUnavailableView { } description: { } actions: { }`", ""],
        ["`{ status: \"loading\" } | { status: \"loaded\"; ... }`", "`enum LoadState { case loading, loaded([Order]) ... }`", "One state at a time, checked by the compiler."],
        ["`useEffect(..., [attempt])` + a `cancelled` flag", "`.task(id: attempt) { await load() }`", "Old tasks are cancelled for you."],
        ["`e.message`", "`error.localizedDescription`, or your own message", "Check `URLError.code` for network errors."],
        ["`StyleSheet.absoluteFill` overlay", "`.overlay { if isSaving { ... } }`", ""],
        ["`editable={false}`, `disabled`", "`.disabled(isSaving)` on the form", "Disables every control inside."]
      ]
    },
    { t: "warn", title: "Do not flash a spinner for fast loads", text: "If the data often arrives in a fraction of a second, a spinner that appears and disappears looks like a glitch. Prefer skeletons, or keep the old content on screen while you refresh it, and only show the full loading state on the very first load." },

    {
      t: "exercise",
      title: "A weather screen with three states",
      prompt: "Make a `WeatherView` with an enum `WeatherState` that has three cases: `loading`, `loaded(Int)` for the temperature, and `failed`. Show a `ProgressView` while loading, the temperature in a very large font when loaded (for example **21°**), and a `ContentUnavailableView` with a **Try again** button when it failed. Load with `.task(id:)`, and make the button start a new attempt.",
      hint: "Keep `@State private var attempt = 0` and use `.task(id: attempt)`. For the large text, use `.font(.system(size: 72, weight: .thin))`. A fake loader can be `try await Task.sleep(for: .seconds(1))` followed by `return 21`.",
      solution: `struct WeatherView: View {
    enum WeatherState {
        case loading
        case loaded(Int)
        case failed
    }

    @State private var state = WeatherState.loading
    @State private var attempt = 0

    var body: some View {
        Group {
            switch state {
            case .loading:
                ProgressView("Checking the weather…")
            case .loaded(let temperature):
                Text("\\(temperature)°")
                    .font(.system(size: 72, weight: .thin))
            case .failed:
                ContentUnavailableView {
                    Label("No weather data", systemImage: "cloud")
                } description: {
                    Text("Check your connection and try again.")
                } actions: {
                    Button("Try again") {
                        attempt += 1
                    }
                }
            }
        }
        .task(id: attempt) {
            state = .loading
            do {
                state = .loaded(try await fetchTemperature())
            } catch is CancellationError {
                // A new attempt started, or the view went away.
            } catch {
                state = .failed
            }
        }
    }

    func fetchTemperature() async throws -> Int {
        try await Task.sleep(for: .seconds(1))
        return 21
    }
}

#Preview {
    WeatherView()
}`,
      check: "ios",
      explain: "`Group` lets you attach `.task` to whichever view the `switch` returns. You could also use a `@ViewBuilder` property, like `content` in `OrdersScreen`."
    },
    {
      t: "quiz",
      q: "Which modifier turns real views into grey placeholder shapes?",
      options: ["`.redacted(reason: .placeholder)`", "`.skeleton()`, which is built in", "`.opacity(0.3)`", "`.placeholder(true)`"],
      answer: 0,
      why: "`.redacted(reason: .placeholder)` draws every `Text` and `Image` inside it as a grey shape of the same size. `skeleton(_:)` on this page is a helper you write yourself."
    },
    {
      t: "quiz",
      q: "Why does the retry button only need `attempt += 1`?",
      options: ["`attempt` is a special SwiftUI keyword for retries", "Changing any `@State` reloads the whole app", "`ContentUnavailableView` calls the loader for you", "`.task(id: attempt)` cancels the old task and runs the loader again when `attempt` changes"],
      answer: 3,
      why: "`.task(id:)` restarts its closure every time the id changes. The loader sets `state = .loading` first, so the screen shows the spinner again."
    }
  ]
});

GUIDE.add({
  id: "splash",
  section: "patterns",
  order: 6,
  title: "Splash screen",
  navTitle: "Splash screen",
  rn: ["expo-splash-screen", "app.json splash", "SplashScreen.preventAutoHideAsync", "SplashScreen.hideAsync", "react-native-pager-view"],
  swift: ["UILaunchScreen", "UIColorName", "UIImageName", "@State isReady", ".task", ".transition", "@AppStorage", ".tabViewStyle(.page)"],
  summary: "An iOS app has two splash screens: the static launch screen that iOS shows before your code runs, and your own SwiftUI view that stays while the app loads. This page builds both, animates the hand-off, and adds a first-launch onboarding pager.",
  minutes: 20,
  blocks: [
    { t: "h", text: "Two kinds of splash screen" },
    { t: "p", text: "In Expo, you set the splash image and colour in `app.json`, and `expo-splash-screen` turns them into a native launch screen when you build. Then `SplashScreen.preventAutoHideAsync()` keeps it on screen until you call `SplashScreen.hideAsync()`, for example after your fonts load.\n\nIn a SwiftUI app, these are two separate things:\n\nThe **launch screen** is drawn by iOS from a few keys in `Info.plist`. iOS shows it the moment the user taps your icon, before any of your code runs. It is static: a colour and an image, nothing else.\n\nThe **splash view** is a normal SwiftUI view that you show first. It looks the same as the launch screen, so the user does not see the switch. It stays while your app loads, and it can animate." },
    {
      t: "table",
      head: ["", "Launch screen", "Your splash view"],
      rows: [
        ["Who draws it", "iOS", "Your SwiftUI code"],
        ["When", "From the tap on the icon until your first view is drawn", "As long as you want, usually until loading ends"],
        ["What it can show", "A background colour and one image", "Anything: animation, progress, text"],
        ["Where you set it up", "`Info.plist` (`UILaunchScreen`) and the asset catalog", "A `View` plus `@State` in your root view"],
        ["Expo equivalent", "`expo-splash-screen` config in `app.json`", "`preventAutoHideAsync()` until `hideAsync()`"]
      ]
    },

    { t: "h", text: "The launch screen in Info.plist" },
    { t: "p", text: "Here is a typical Expo splash setup, using the `expo-splash-screen` config plugin. Older projects use a top-level `splash` key with the same fields." },
    {
      t: "code",
      lang: "json",
      file: "app.json",
      code: `{
  "expo": {
    "name": "Shop",
    "plugins": [
      [
        "expo-splash-screen",
        {
          "image": "./assets/splash-icon.png",
          "imageWidth": 120,
          "backgroundColor": "#5856D6",
          "dark": { "backgroundColor": "#2C2A6B" }
        }
      ]
    ]
  }
}`
    },
    { t: "p", text: "In a native app you set the same two things with the `UILaunchScreen` key. It is a dictionary. `UIColorName` is the name of a **colour set** in your asset catalog, and `UIImageName` is the name of an **image set**. Because a colour set can have a light and a dark version, the launch screen follows dark mode with no extra keys." },
    {
      t: "code",
      lang: "xml",
      file: "Info.plist",
      code: `<key>UILaunchScreen</key>
<dict>
    <key>UIColorName</key>
    <string>LaunchBackground</string>
    <key>UIImageName</key>
    <string>LaunchLogo</string>
    <key>UIImageRespectsSafeAreaInsets</key>
    <true/>
</dict>`,
      note: "A new Xcode project has no `Info.plist` file. You edit the same keys in the target's **Info** tab, where `UILaunchScreen` appears as **Launch Screen** and the keys inside it have readable names."
    },
    {
      t: "steps",
      items: [
        "Open `Assets.xcassets`. Right-click in the list, choose **New Color Set**, and name it `LaunchBackground`. In the Attributes inspector, set **Appearances** to **Any, Dark** and pick both colours.",
        "Drag your logo into the asset catalog to make an image set, and name it `LaunchLogo`. Make the image the size you want it to appear on screen, because iOS draws it in the centre.",
        "Select the app target, open the **Info** tab, and expand **Launch Screen**. Add the background colour key with the value `LaunchBackground` and the image name key with the value `LaunchLogo`.",
        "Delete the app from the simulator and run it again. iOS keeps a copy of the old launch screen, so a new one only appears after a fresh install."
      ]
    },
    {
      t: "preview",
      height: 560,
      html: `<div class="ios-layer splash open" data-layer="launch"><div class="ios-splash" style="--splash:var(--ios-indigo)"><i class="sym xl" data-s="cart" style="font-size:44px"></i></div></div>`,
      caption: "This is all a launch screen can be: the `LaunchBackground` colour and the `LaunchLogo` image in the centre. No text that changes and no animation."
    },
    { t: "rn", title: "Static on purpose", text: "iOS draws the launch screen while your app is still starting, before your code runs. So nothing in your code can animate it or change it. Apple's Human Interface Guidelines say it should look like the first screen of your app, and should not be used for adverts or branding.\n\nIn the `ios` folder of an Expo app you will see `UILaunchStoryboardName` instead, pointing to a storyboard file that `expo-splash-screen` generates. That is the older way to describe a launch screen. New SwiftUI projects use `UILaunchScreen`." },
    { t: "warn", title: "You changed the launch screen and nothing happened", text: "iOS caches the launch screen. After you change the colour, the image or the keys, delete the app from the simulator (or device) and run it again. If the old one still shows, restart the simulator." },

    { t: "h", text: "Keep a splash on screen while the app loads" },
    { t: "p", text: "SwiftUI has no `preventAutoHideAsync`. iOS removes the launch screen as soon as your first view is drawn, and you cannot hold it.\n\nInstead, make your first view look exactly like the launch screen: the same colour set, the same image, in the same place. Show it while a `@State` called `isReady` is `false`. Do the loading in `.task`, and set `isReady = true` at the end. To the user, it looks like one splash screen that stays until the app is ready." },
    {
      t: "compare",
      title: "Wait for loading, then show the app",
      rnFile: "app/_layout.tsx",
      swiftFile: "ShopApp.swift",
      rn: `import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";

// Keep the native splash visible until we say so.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Brand: require("../assets/Brand.ttf") });
  const [dataReady, setDataReady] = useState(false);

  useEffect(() => {
    loadCatalog().finally(() => setDataReady(true));
  }, []);

  const ready = fontsLoaded && dataReady;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;  // the native splash is still on top
  return <Stack />;
}`,
      swift: `import SwiftUI

@main
struct ShopApp: App {
    var body: some Scene {
        WindowGroup {
            RootView()
        }
    }
}

struct RootView: View {
    @State private var isReady = false

    var body: some View {
        Group {
            if isReady {
                HomeView()
            } else {
                SplashView()
            }
        }
        .task {
            await loadCatalog()
            isReady = true
        }
    }

    func loadCatalog() async {
        try? await Task.sleep(for: .seconds(1.5))   // stands in for real work
    }
}

struct SplashView: View {
    var body: some View {
        ZStack {
            Color("LaunchBackground")
                .ignoresSafeArea()
            Image("LaunchLogo")
        }
    }
}

struct HomeView: View {
    var body: some View {
        NavigationStack {
            Text("Welcome back")
                .navigationTitle("Shop")
        }
    }
}`,
      check: "ios",
      note: "`Color(\"LaunchBackground\")` and `Image(\"LaunchLogo\")` load the same colour set and image set as the launch screen. That is what makes the switch invisible."
    },
    { t: "rn", title: "The same trick Expo uses", text: "`expo-splash-screen` also cannot stop iOS from removing the launch screen. It keeps a native copy of the splash on top of your app until you call `hideAsync()`. In SwiftUI you do this yourself, and the copy is a normal view, so you can change it whenever you like.\n\nThere is also no custom font loading step to wait for. Fonts that you add to the Xcode project and list in `Info.plist` are ready when the app starts." },
    { t: "tip", title: "Keep it short", text: "Only wait for work that the first screen really needs, like the signed-in user or a small cached catalog. Load the rest in the background after the home screen is visible. Never add a delay only to show your logo for longer." },

    { t: "h", text: "An animated hand-off" },
    { t: "p", text: "Now make the switch from the splash to the app look smooth. Set `isReady` inside `withAnimation`, and give each view a `.transition`. A transition says how a view enters or leaves when an `if` adds or removes it.\n\nHere the home screen fades in, and the splash zooms up a little while it fades out. The splash also gets `.zIndex(1)`, so it stays on top of the home screen while it leaves." },
    {
      t: "compare",
      title: "Zoom and fade into the app",
      rnFile: "app/_layout.tsx",
      swiftFile: "RootView.swift",
      rn: `import Animated, { Keyframe } from "react-native-reanimated";

const splashExit = new Keyframe({
  0: { opacity: 1, transform: [{ scale: 1 }] },
  100: { opacity: 0, transform: [{ scale: 1.4 }] },
}).duration(400);

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadCatalog().finally(() => {
      SplashScreen.hideAsync();  // the native splash goes, our copy stays
      setReady(true);            // ...and animates out
    });
  }, []);

  return (
    <View style={{ flex: 1 }}>
      {ready && <Stack />}
      {!ready && (
        <Animated.View exiting={splashExit} style={[StyleSheet.absoluteFill, styles.splash]}>
          <Image source={require("../assets/splash-icon.png")} style={styles.logo} />
        </Animated.View>
      )}
    </View>
  );
}`,
      swift: `struct RootView: View {
    @State private var isReady = false

    var body: some View {
        ZStack {
            if isReady {
                HomeView()
                    .transition(.opacity)
            } else {
                SplashView()
                    .transition(.opacity.combined(with: .scale(scale: 1.4)))
                    .zIndex(1)
            }
        }
        .task {
            await loadCatalog()
            withAnimation(.easeOut(duration: 0.4)) {
                isReady = true
            }
        }
    }

    func loadCatalog() async {
        try? await Task.sleep(for: .seconds(1.5))   // stands in for real work
    }
}`,
      check: "ios",
      ctx: `struct SplashView: View {
    var body: some View { Color.indigo }
}

struct HomeView: View {
    var body: some View { Text("Home") }
}`,
      note: "`SplashView` and `HomeView` are the views from the section above. `.scale(scale: 1.4)` means the leaving splash grows to 140% of its size. The background colour fills the screen either way, so the user sees the logo grow."
    },
    {
      t: "preview",
      height: 620,
      html: `<div class="ios-nav"><div class="large">Shop</div></div>
<div class="vstack stretch pad-h" style="--gap:16px">
  <div class="ios-card p0">
    <div class="ios-img img-sunset mountains r0" style="height:150px"></div>
    <div class="vstack leading pad" style="--gap:4px"><div class="t-headline">Welcome back</div><div class="t-subheadline secondary">New arrivals are in. Have a look.</div></div>
  </div>
  <div class="hstack" style="justify-content:center"><button class="ios-btn bordered small" data-open="splash"><i class="sym" data-s="arrow.clockwise"></i>Replay splash (preview only)</button></div>
</div>
<div class="ios-layer splash open" data-layer="splash" data-autoclose="1800"><div class="ios-splash" style="--splash:var(--ios-indigo)"><i class="sym xl" data-s="cart" style="font-size:44px"></i></div></div>`,
      caption: "The splash stays while `loadCatalog()` runs (here 1.8 seconds), then fades into the home screen. Tap **Replay splash** to see the hand-off again."
    },
    { t: "warn", title: "A leaving view in a ZStack needs a zIndex", text: "When an `if` in a `ZStack` swaps one view for another, SwiftUI can draw the leaving view behind the new one. Then you never see its exit animation, and the switch looks like a cut. Give the view that leaves on top a higher `.zIndex`, like `.zIndex(1)` on the splash." },

    { t: "h", text: "First-launch onboarding" },
    { t: "p", text: "Many apps show a few welcome pages on the first launch only. In Expo you save a flag with AsyncStorage, read it in the root layout, and swipe between pages with `react-native-pager-view` or a `FlatList` with `pagingEnabled`.\n\nIn SwiftUI, `@AppStorage(\"hasSeenOnboarding\")` is a property that saves its value in **UserDefaults**, the small key-value store every iOS app has. It works like `@State`, but the value survives app restarts. Every view that uses the same key sees the same value, and redraws when it changes.\n\nFor the pages, use a `TabView` with `.tabViewStyle(.page)`. It becomes a swipeable pager with dots, instead of a tab bar. `selection: $page` tells you which page is showing, and setting `page` moves to another page." },
    {
      t: "compare",
      title: "A three-page welcome pager",
      rnFile: "Onboarding.tsx",
      swiftFile: "OnboardingView.swift",
      rn: `import AsyncStorage from "@react-native-async-storage/async-storage";
import PagerView from "react-native-pager-view";

const pages = [
  { icon: "cart", title: "Shop in seconds", text: "Find what you need and order in a few taps." },
  { icon: "cube", title: "Track every order", text: "See where your parcel is, live." },
  { icon: "notifications", title: "Never miss a deal", text: "Get a message when prices drop." },
];

export function Onboarding({ onDone }: { onDone: () => void }) {
  const pager = useRef<PagerView>(null);
  const [page, setPage] = useState(0);
  const isLast = page === pages.length - 1;

  async function next() {
    if (!isLast) {
      pager.current?.setPage(page + 1);
    } else {
      await AsyncStorage.setItem("hasSeenOnboarding", "true");
      onDone();
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <PagerView
        ref={pager}
        style={{ flex: 1 }}
        initialPage={0}
        onPageSelected={(e) => setPage(e.nativeEvent.position)}
      >
        {pages.map((p) => (
          <View key={p.title} style={styles.page}>
            <Ionicons name={p.icon} size={72} color="#5856D6" />
            <Text style={styles.title}>{p.title}</Text>
            <Text style={styles.text}>{p.text}</Text>
          </View>
        ))}
      </PagerView>
      <Dots count={pages.length} active={page} />
      <Button title={isLast ? "Get started" : "Next"} onPress={next} />
    </View>
  );
}`,
      swift: `import SwiftUI

struct OnboardingPage: Identifiable {
    let id = UUID()
    let systemImage: String
    let title: String
    let text: String
}

struct OnboardingView: View {
    @AppStorage("hasSeenOnboarding") private var hasSeenOnboarding = false
    @State private var page = 0

    let pages = [
        OnboardingPage(systemImage: "cart", title: "Shop in seconds",
                       text: "Find what you need and order in a few taps."),
        OnboardingPage(systemImage: "shippingbox", title: "Track every order",
                       text: "See where your parcel is, live."),
        OnboardingPage(systemImage: "bell", title: "Never miss a deal",
                       text: "Get a message when prices drop.")
    ]

    var isLast: Bool {
        page == pages.count - 1
    }

    var body: some View {
        VStack(spacing: 24) {
            TabView(selection: $page) {
                ForEach(pages.indices, id: \\.self) { index in
                    let item = pages[index]
                    VStack(spacing: 16) {
                        Image(systemName: item.systemImage)
                            .font(.system(size: 72))
                            .foregroundStyle(.indigo)
                        Text(item.title)
                            .font(.title.bold())
                        Text(item.text)
                            .foregroundStyle(.secondary)
                            .multilineTextAlignment(.center)
                    }
                    .padding(32)
                    .tag(index)
                }
            }
            .tabViewStyle(.page)
            .indexViewStyle(.page(backgroundDisplayMode: .always))

            Button {
                if isLast {
                    hasSeenOnboarding = true
                } else {
                    withAnimation {
                        page += 1
                    }
                }
            } label: {
                Text(isLast ? "Get started" : "Next")
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.borderedProminent)
            .controlSize(.large)
            .padding(.horizontal, 24)
        }
        .padding(.bottom, 24)
    }
}

#Preview {
    OnboardingView()
}`,
      check: "ios",
      note: "`.tag(index)` connects each page to a value of `page`. `.indexViewStyle(.page(backgroundDisplayMode: .always))` puts a grey pill behind the dots, so you can see them on a white background."
    },
    {
      t: "preview",
      height: 700,
      plain: true,
      html: `<div data-pane="p1">
  <div class="vstack" style="height:600px;--gap:24px;padding:0 24px 24px">
    <div class="spacer"></div>
    <div class="vstack" style="--gap:16px;padding:32px"><i class="sym xl c-indigo" data-s="cart" style="font-size:36px"></i><div class="t-title bold center">Shop in seconds</div><div class="secondary center">Find what you need and order in a few taps.</div></div>
    <div class="spacer"></div>
    <div class="hstack bg-fill" style="--gap:8px;padding:8px 12px;border-radius:999px"><span style="width:8px;height:8px;border-radius:4px;background:var(--ios-label)"></span><span style="width:8px;height:8px;border-radius:4px;background:var(--ios-label3)"></span><span style="width:8px;height:8px;border-radius:4px;background:var(--ios-label3)"></span></div>
    <button class="ios-btn prominent large full" data-tab="p2">Next</button>
  </div>
</div>
<div data-pane="p2" hidden>
  <div class="vstack" style="height:600px;--gap:24px;padding:0 24px 24px">
    <div class="spacer"></div>
    <div class="vstack" style="--gap:16px;padding:32px"><i class="sym xl c-indigo" data-s="shippingbox" style="font-size:36px"></i><div class="t-title bold center">Track every order</div><div class="secondary center">See where your parcel is, live.</div></div>
    <div class="spacer"></div>
    <div class="hstack bg-fill" style="--gap:8px;padding:8px 12px;border-radius:999px"><span style="width:8px;height:8px;border-radius:4px;background:var(--ios-label3)"></span><span style="width:8px;height:8px;border-radius:4px;background:var(--ios-label)"></span><span style="width:8px;height:8px;border-radius:4px;background:var(--ios-label3)"></span></div>
    <button class="ios-btn prominent large full" data-tab="p3">Next</button>
  </div>
</div>
<div data-pane="p3" hidden>
  <div class="vstack" style="height:600px;--gap:24px;padding:0 24px 24px">
    <div class="spacer"></div>
    <div class="vstack" style="--gap:16px;padding:32px"><i class="sym xl c-indigo" data-s="bell" style="font-size:36px"></i><div class="t-title bold center">Never miss a deal</div><div class="secondary center">Get a message when prices drop.</div></div>
    <div class="spacer"></div>
    <div class="hstack bg-fill" style="--gap:8px;padding:8px 12px;border-radius:999px"><span style="width:8px;height:8px;border-radius:4px;background:var(--ios-label3)"></span><span style="width:8px;height:8px;border-radius:4px;background:var(--ios-label3)"></span><span style="width:8px;height:8px;border-radius:4px;background:var(--ios-label)"></span></div>
    <button class="ios-btn prominent large full" data-tab="home">Get started</button>
  </div>
</div>
<div data-pane="home" hidden>
  <div class="ios-nav"><div class="large">Shop</div></div>
  <div class="vstack stretch pad-h" style="--gap:16px">
    <div class="ios-card outline"><div class="vstack leading" style="--gap:4px"><div class="t-headline">Welcome!</div><div class="t-subheadline secondary">hasSeenOnboarding is now true, so next time the app opens straight here.</div></div></div>
    <div class="hstack" style="justify-content:center"><button class="ios-btn bordered small" data-tab="p1"><i class="sym" data-s="arrow.clockwise"></i>Start again (preview only)</button></div>
  </div>
</div>`,
      caption: "Tap **Next** to move through the pages. In the app you can also swipe. **Get started** sets `hasSeenOnboarding = true`, and the root view switches to the home screen."
    },
    { t: "rn", title: "No async read on start", text: "With AsyncStorage, reading the flag is `async`, so the root layout needs a loading state (or the splash) until the value arrives. `@AppStorage` reads UserDefaults right away, so the first frame already knows if onboarding was seen. There is no flash of the wrong screen.\n\nUse `@AppStorage` only for small values like flags and settings. For tokens use the Keychain, and for real data use SwiftData or files. See [AsyncStorage, SecureStore & SwiftData](#storage)." },

    { t: "h", text: "The full start-up flow" },
    { t: "p", text: "Here is the order of everything on this page, from the tap on the icon to the home screen:" },
    {
      t: "steps",
      items: [
        "iOS shows the **launch screen** from `UILaunchScreen`. None of your code is running yet.",
        "Your app starts, and `RootView` draws `SplashView`. It looks the same as the launch screen, so the user sees no change.",
        "`.task` runs `loadCatalog()`. When it finishes, `isReady` becomes `true` inside `withAnimation`, and the splash zooms and fades away.",
        "On the first launch, `hasSeenOnboarding` is `false`, so the user sees `OnboardingView`. On every later launch, they go straight to `HomeView`."
      ]
    },
    {
      t: "code",
      file: "RootView.swift",
      check: "ios",
      ctx: `struct SplashView: View {
    var body: some View { Color.indigo }
}

struct HomeView: View {
    var body: some View { Text("Home") }
}

struct OnboardingView: View {
    var body: some View { Text("Welcome") }
}`,
      code: `@main
struct ShopApp: App {
    var body: some Scene {
        WindowGroup {
            RootView()
        }
    }
}

struct RootView: View {
    @AppStorage("hasSeenOnboarding") private var hasSeenOnboarding = false
    @State private var isReady = false

    var body: some View {
        ZStack {
            if !isReady {
                SplashView()
                    .transition(.opacity.combined(with: .scale(scale: 1.4)))
                    .zIndex(1)
            } else if hasSeenOnboarding {
                HomeView()
                    .transition(.opacity)
            } else {
                OnboardingView()
                    .transition(.opacity)
            }
        }
        .animation(.easeInOut(duration: 0.4), value: hasSeenOnboarding)
        .task {
            await loadCatalog()
            withAnimation(.easeOut(duration: 0.4)) {
                isReady = true
            }
        }
    }

    func loadCatalog() async {
        try? await Task.sleep(for: .seconds(1))   // stands in for real work
    }
}`,
      note: "`OnboardingView` writes `hasSeenOnboarding = true`. `RootView` reads the same `@AppStorage` key, so it redraws and shows `HomeView`. The `.animation(value:)` modifier fades between the two."
    },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`backgroundColor` in the splash config", "`UILaunchScreen` > `UIColorName`", "The name of a colour set in the asset catalog."],
        ["`dark.backgroundColor`", "a **Dark** appearance in the same colour set", "No extra key needed."],
        ["`image` in the splash config", "`UILaunchScreen` > `UIImageName`", "The name of an image set."],
        ["`imageWidth`, `resizeMode`", "the size of the image itself", "iOS draws the image in the centre."],
        ["`SplashScreen.preventAutoHideAsync()`", "no equivalent", "Show your own `SplashView` while `isReady` is `false`."],
        ["`SplashScreen.hideAsync()`", "`isReady = true`", "Inside `withAnimation` for a smooth hand-off."],
        ["`SplashScreen.setOptions({ fade: true })`", "`.transition(.opacity)` + `withAnimation`", "You choose any transition."],
        ["`useFonts` + loading in `_layout.tsx`", "`.task { await load() }` on the root view", "Bundled fonts need no loading step."],
        ["Reanimated `exiting={...}`", "`.transition(...)`", "Add `.zIndex(1)` to the view that leaves on top."],
        ["AsyncStorage `hasSeenOnboarding`", "`@AppStorage(\"hasSeenOnboarding\")`", "Saved in UserDefaults, read without `await`."],
        ["`react-native-pager-view`, `pagingEnabled`", "`TabView { }.tabViewStyle(.page)`", "Swipe between pages, with dots."],
        ["`onPageSelected` / `setPage`", "`TabView(selection: $page)` + `.tag(index)`", "Read and set the page with one binding."],
        ["a `Dots` component", "built in", "`.indexViewStyle(.page(backgroundDisplayMode: .always))` for a pill behind the dots."],
        ["`<Redirect href=\"/onboarding\" />`", "`if hasSeenOnboarding { ... } else { ... }`", "In the root view."]
      ]
    },
    { t: "warn", title: "Do not test the launch screen in Xcode Previews", text: "`#Preview` draws your SwiftUI views, not the launch screen. To check the launch screen, run the app on a simulator after a fresh install. To slow it down and look closely, keep `SplashView` on screen longer while you test, and remove the delay before you ship." },

    {
      t: "exercise",
      title: "Show the welcome pages again",
      prompt: "Make a `SettingsView` with a `Form` and one button: **Show the welcome screens again**. Tapping it sets the same `hasSeenOnboarding` flag back to `false`. Disable the button when the flag is already `false`. Add a footer under the button that explains what happens.",
      hint: "Use `@AppStorage(\"hasSeenOnboarding\") private var hasSeenOnboarding = false`, the same key and default as `RootView`. Use `Section { ... } footer: { Text(...) }`.",
      solution: `struct SettingsView: View {
    @AppStorage("hasSeenOnboarding") private var hasSeenOnboarding = false

    var body: some View {
        Form {
            Section {
                Button("Show the welcome screens again") {
                    hasSeenOnboarding = false
                }
                .disabled(!hasSeenOnboarding)
            } footer: {
                Text("The app goes back to the welcome screens right away.")
            }
        }
    }
}

#Preview {
    SettingsView()
}`,
      check: "ios",
      explain: "`RootView` reads the same key. When this button writes `false`, `RootView` redraws and shows `OnboardingView`. Two views share the value through UserDefaults, with no context or store."
    },
    {
      t: "quiz",
      q: "Can your Swift code change the launch screen while it is showing, for example to show a progress bar?",
      options: ["Yes, with `.task` in the `App` struct", "No. iOS draws it before your code runs. Show progress in your own `SplashView` instead", "Yes, by editing `Info.plist` from code", "Only on iOS 26 and later"],
      answer: 1,
      why: "The launch screen comes from `Info.plist` and the asset catalog, and iOS shows it before your app starts. Anything dynamic belongs in the SwiftUI view you show first."
    },
    {
      t: "quiz",
      q: "Where does `@AppStorage(\"hasSeenOnboarding\")` keep its value?",
      options: ["Only in memory, like `@State`", "In the Keychain", "In UserDefaults, so it survives app restarts", "In `Info.plist`"],
      answer: 2,
      why: "`@AppStorage` reads and writes UserDefaults, the small key-value store of your app. It is right for flags and settings, not for secrets or large data."
    }
  ]
});
