GUIDE.add({
  id: "view",
  section: "basics",
  order: 1,
  title: "View → stacks",
  navTitle: "View → stacks",
  rn: ["View", "flexDirection", "justifyContent", "alignItems", "gap", "flex", "position: absolute", "SafeAreaView", "useWindowDimensions"],
  swift: ["VStack", "HStack", "ZStack", "Spacer", "frame", "padding", "overlay", "offset", "containerRelativeFrame", "GeometryReader", "ignoresSafeArea"],
  summary: "React Native has one `View` that you shape with flexbox. SwiftUI gives you three stacks instead: `VStack`, `HStack` and `ZStack`. This page maps every flexbox habit to SwiftUI and explains how SwiftUI decides the size of each view.",
  minutes: 24,
  blocks: [
    { t: "h", text: "One View, three stacks" },
    { t: "p", text: "In React Native almost everything is a `View`. You choose the direction with `flexDirection`. The default is `column`, so children go from top to bottom.\n\nSwiftUI has no general box like `View`. You choose a stack, and the name of the stack is the direction:" },
    {
      t: "list",
      items: [
        "`VStack` (vertical stack) puts children in a column, top to bottom. Like `flexDirection: \"column\"`.",
        "`HStack` (horizontal stack) puts children in a row, from the leading side to the trailing side. Like `flexDirection: \"row\"`.",
        "`ZStack` (depth stack) puts children on top of each other, back to front. Like children with `position: \"absolute\"`."
      ]
    },
    { t: "p", text: "*Leading* and *trailing* are the SwiftUI words for the start and the end of a line. In English, leading is the left side. In right-to-left languages like Arabic, leading is the right side, and SwiftUI flips the layout for you." },
    {
      t: "compare",
      title: "Column, row and layers",
      rnFile: "Stacks.tsx",
      swiftFile: "StacksDemo.swift",
      rn: `import { StyleSheet, Text, View } from "react-native";

export default function Stacks() {
  return (
    <View style={styles.screen}>
      {/* column */}
      <View style={{ gap: 8, alignItems: "center" }}>
        <Text>Top</Text>
        <Text>Bottom</Text>
      </View>

      {/* row */}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Text>Left</Text>
        <Text>Right</Text>
      </View>

      {/* layers, back to front */}
      <View style={styles.layers}>
        <View style={styles.back} />
        <Text style={{ color: "white" }}>Front</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 32, alignItems: "center", justifyContent: "center" },
  layers: { width: 100, height: 100, alignItems: "center", justifyContent: "center" },
  back: { ...StyleSheet.absoluteFillObject, backgroundColor: "teal", borderRadius: 12 },
});`,
      swift: `import SwiftUI

struct StacksDemo: View {
    var body: some View {
        VStack(spacing: 32) {
            // column
            VStack(spacing: 8) {
                Text("Top")
                Text("Bottom")
            }

            // row
            HStack(spacing: 8) {
                Text("Left")
                Text("Right")
            }

            // layers, back to front
            ZStack {
                RoundedRectangle(cornerRadius: 12)
                    .fill(.teal)
                    .frame(width: 100, height: 100)
                Text("Front")
                    .foregroundStyle(.white)
            }
        }
    }
}

#Preview {
    StacksDemo()
}`,
      check: "ios",
      note: "The SwiftUI version needs no `flex: 1` and no centring styles. The root view of a screen is centred in the space it gets, and every stack centres its children by default."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack" style="--gap:32px">
  <div class="vstack frame-dbg" style="--gap:8px"><span>Top</span><span>Bottom</span></div>
  <div class="hstack frame-dbg" style="--gap:8px"><span>Left</span><span>Right</span></div>
  <div class="zstack frame-dbg"><div class="box bg-teal" style="width:100px;height:100px;border-radius:12px"></div><span class="c-white">Front</span></div>
</div>`,
      caption: "The red dashed lines are not part of the app. They show the size of each stack: every stack is only as big as its children."
    },
    { t: "rn", title: "View is a protocol, not a component", text: "In SwiftUI, `View` is a **protocol**. A protocol is a list of rules that a type promises to follow. `struct StacksDemo: View` means \"this struct can be drawn on screen\", so it plays the role of a function component. `var body: some View` is like the `ReactNode` that the component returns. Neither of them is the `<View>` box from React Native." },

    { t: "h", text: "How SwiftUI decides sizes" },
    { t: "p", text: "Flexbox works from the outside in. A `View` in a column stretches to the full width of its parent, because `alignItems: \"stretch\"` is the default.\n\nSwiftUI works the other way. Most views are only as big as their content. We say they **hug** their content. Layout happens in three steps:" },
    {
      t: "steps",
      items: [
        "The parent **offers** a size to the child. For example: \"You can have 358 by 700 points.\"",
        "The child **chooses** its own size. A `Text` takes only the space its words need. A `Color` or a shape takes all of the offer.",
        "The parent **places** the child inside its own space. By default it centres the child."
      ]
    },
    { t: "p", text: "Each modifier joins this conversation as a new parent. A modifier is a method like `.padding()` or `.frame()` that wraps a view and returns a new view. `.padding(16)` offers its child 32 points less in each direction, then reports a size that is 32 points bigger. `.frame(maxWidth: .infinity)` accepts the full width that its parent offers, and then places the child inside that width." },
    {
      t: "compare",
      title: "Hug or stretch",
      rnFile: "Banner.tsx",
      swiftFile: "Banner.swift",
      rn: `<View style={{ padding: 16, gap: 12 }}>
  {/* hugs its content */}
  <Text style={{ backgroundColor: "#DCEBFF", alignSelf: "center" }}>
    Hugs
  </Text>

  {/* stretches: alignItems "stretch" is the default */}
  <Text style={{ backgroundColor: "#DCEBFF", textAlign: "center" }}>
    Stretches
  </Text>

  {/* stretches, text on the left */}
  <Text style={{ backgroundColor: "#DCEBFF" }}>
    Stretches, text on the leading side
  </Text>
</View>`,
      swift: `        VStack(spacing: 12) {
            // hugs its content (the default)
            Text("Hugs")
                .background(.blue.opacity(0.15))

            // stretches: take all the width that is offered
            Text("Stretches")
                .frame(maxWidth: .infinity)
                .background(.blue.opacity(0.15))

            // stretches, text on the leading side
            Text("Stretches, text on the leading side")
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(.blue.opacity(0.15))
        }
        .padding()`,
      check: "view",
      note: "`.frame(maxWidth: .infinity)` must come **before** `.background`. The background then fills the wide frame. If you put it after, the background only covers the text."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack frame-dbg" style="--gap:12px">
  <span style="background:color-mix(in srgb, var(--ios-blue) 15%, transparent)">Hugs</span>
  <div class="fill-w center" style="background:color-mix(in srgb, var(--ios-blue) 15%, transparent)">Stretches</div>
  <div class="fill-w" style="background:color-mix(in srgb, var(--ios-blue) 15%, transparent)">Stretches, text on the leading side</div>
</div>`,
      caption: "The red dashed line is the `VStack`. It grows to the full width only because one of its children asked for the full width."
    },
    { t: "rn", title: "Why is my background so small?", text: "This is the first surprise for most React Native developers. A coloured `Text` or `HStack` in SwiftUI covers only its content. When you want the React Native look, add `.frame(maxWidth: .infinity)` before the background.\n\nThe rule to remember: **in flexbox, children stretch unless you stop them. In SwiftUI, children hug unless you stretch them.**" },

    { t: "h", text: "Alignment, spacing and Spacer" },
    { t: "p", text: "Flexbox has a main axis and a cross axis. SwiftUI splits the same jobs into three tools:" },
    {
      t: "list",
      items: [
        "`alignItems` becomes the stack's `alignment:` parameter. `VStack(alignment: .leading)` lines children up on the leading side. `HStack(alignment: .top)` lines them up at the top.",
        "`gap` becomes the stack's `spacing:` parameter. If you leave it out, SwiftUI picks a small default gap that depends on the views. Write `spacing: 0` when you want no gap at all.",
        "`justifyContent` becomes `Spacer()`. A spacer is an empty view that takes all the free space along the stack's direction. Where you put it decides where the free space goes."
      ]
    },
    {
      t: "compare",
      title: "alignItems → alignment",
      rnFile: "OrderSummary.tsx",
      swiftFile: "OrderSummary.swift",
      rn: `<View style={{ alignItems: "flex-start", gap: 4 }}>
  <Text style={{ fontSize: 17, fontWeight: "600" }}>Order #1042</Text>
  <Text style={{ color: "gray" }}>2 items</Text>
  <Text style={{ color: "gray" }}>Arrives Friday</Text>
</View>`,
      swift: `        VStack(alignment: .leading, spacing: 4) {
            Text("Order #1042")
                .font(.headline)
            Text("2 items")
                .foregroundStyle(.secondary)
            Text("Arrives Friday")
                .foregroundStyle(.secondary)
        }`,
      check: "view",
      note: "A `VStack` takes `.leading`, `.center` or `.trailing`. An `HStack` takes `.top`, `.center`, `.bottom`, `.firstTextBaseline` or `.lastTextBaseline`."
    },
    {
      t: "compare",
      title: "justifyContent → Spacer",
      rnFile: "Rows.tsx",
      swiftFile: "Rows.swift",
      rn: `{/* space-between */}
<View style={{ flexDirection: "row", justifyContent: "space-between" }}>
  <Text>Total</Text>
  <Text>$24.00</Text>
</View>

{/* flex-end */}
<View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 12 }}>
  <Button title="Cancel" onPress={onCancel} />
  <Button title="Save" onPress={onSave} />
</View>

{/* space-evenly */}
<View style={{ flexDirection: "row", justifyContent: "space-evenly" }}>
  <Ionicons name="home-outline" size={22} />
  <Ionicons name="search" size={22} />
  <Ionicons name="person-outline" size={22} />
</View>`,
      swift: `        VStack(spacing: 24) {
            // space-between
            HStack {
                Text("Total")
                Spacer()
                Text("$24.00")
            }

            // flex-end
            HStack(spacing: 12) {
                Spacer()
                Button("Cancel") { }
                Button("Save") { }
            }

            // space-evenly
            HStack(spacing: 0) {
                Spacer()
                Image(systemName: "house")
                Spacer()
                Image(systemName: "magnifyingglass")
                Spacer()
                Image(systemName: "person")
                Spacer()
            }
        }
        .padding()`,
      check: "view",
      note: "Every `Spacer` in the same stack gets an equal share of the free space. The last row uses `spacing: 0` so that only the spacers make the gaps, and every gap is the same."
    },
    {
      t: "compare",
      title: "flex: 1 → frame(maxWidth: .infinity)",
      rnFile: "InviteActions.tsx",
      swiftFile: "InviteActions.swift",
      rn: `<View style={{ flexDirection: "row", gap: 12, padding: 16 }}>
  <View style={styles.icon}>
    <Ionicons name="star-outline" size={20} color="#007AFF" />
  </View>
  <Text style={[styles.action, { flex: 1 }]}>Decline</Text>
  <Text style={[styles.action, styles.primary, { flex: 1 }]}>Accept</Text>
</View>
// icon: 44 x 44, action: height 44 and centred text`,
      swift: `        HStack(spacing: 12) {
            Image(systemName: "star")
                .frame(width: 44, height: 44)
                .background(.blue.opacity(0.15), in: .rect(cornerRadius: 10))

            Text("Decline")
                .frame(maxWidth: .infinity, minHeight: 44)
                .background(.gray.opacity(0.15), in: .rect(cornerRadius: 10))

            Text("Accept")
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity, minHeight: 44)
                .background(.blue, in: .rect(cornerRadius: 10))
        }
        .padding()`,
      check: "view",
      note: "Two views that both ask for `maxWidth: .infinity` share the free space equally, like two children with `flex: 1`. `.background(_:in:)` draws a colour in a shape. You will see it again on [StyleSheet → modifiers](#styling)."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack stretch" style="--gap:24px">
  <div class="hstack"><span>Total</span><span class="spacer frame-dbg" style="align-self:stretch"></span><span>$24.00</span></div>
  <div class="hstack" style="--gap:12px"><span class="spacer frame-dbg" style="align-self:stretch"></span><button class="ios-btn">Cancel</button><button class="ios-btn">Save</button></div>
  <div class="hstack" style="--gap:0"><span class="spacer frame-dbg" style="align-self:stretch"></span><i class="sym" data-s="house"></i><span class="spacer frame-dbg" style="align-self:stretch"></span><i class="sym" data-s="magnifyingglass"></i><span class="spacer frame-dbg" style="align-self:stretch"></span><i class="sym" data-s="person"></i><span class="spacer frame-dbg" style="align-self:stretch"></span></div>
  <div class="hstack" style="--gap:12px">
    <span class="c-blue" style="width:44px;height:44px;border-radius:10px;display:grid;place-items:center;flex:none;background:color-mix(in srgb, var(--ios-blue) 15%, transparent)"><i class="sym" data-s="star"></i></span>
    <span class="grow center bg-fill" style="height:44px;line-height:44px;border-radius:10px">Decline</span>
    <span class="grow center bg-blue c-white" style="height:44px;line-height:44px;border-radius:10px">Accept</span>
  </div>
</div>`,
      caption: "The red dashed boxes show where each `Spacer` sits and how much space it takes. In the last row, **Decline** and **Accept** share the free width equally."
    },
    { t: "tip", title: "Line up text of different sizes", text: "`HStack(alignment: .firstTextBaseline)` lines up the first line of text in each child, like `alignItems: \"baseline\"`. Use it for a big price next to a small currency label." },

    { t: "h", text: "Fixed sizes and percentages" },
    { t: "p", text: "`width` and `height` become `.frame(width:height:)`. `minWidth` and `maxHeight` become `.frame(minWidth:maxHeight:)`, and so on.\n\nSwiftUI has no percentage sizes like `width: \"60%\"`. You have two tools:" },
    {
      t: "list",
      items: [
        "`GeometryReader` gives you the size that its parent offers, in a value called a *proxy*. You then do the maths yourself: `proxy.size.width * 0.6`.",
        "`.containerRelativeFrame(.horizontal)` (iOS 17) sizes a view relative to its nearest container. The container is the nearest scroll view or list, navigation stack, tab, or else the screen. It does **not** measure the parent stack."
      ]
    },
    {
      t: "compare",
      title: "Fixed, 60% of the parent, 80% of the screen",
      rnFile: "Sizes.tsx",
      swiftFile: "SizesDemo.swift",
      rn: `import { ScrollView, useWindowDimensions, View } from "react-native";

export default function Sizes() {
  const { width } = useWindowDimensions();
  const progress = 0.6;

  return (
    <View style={{ gap: 20 }}>
      {/* fixed size */}
      <View style={{ width: 120, height: 80, borderRadius: 12, backgroundColor: "orange" }} />

      {/* 60% of the parent */}
      <View style={{ height: 8, borderRadius: 4, marginHorizontal: 16, backgroundColor: "#E5E5EA" }}>
        <View style={{ width: \`\${progress * 100}%\`, height: 8, borderRadius: 4, backgroundColor: "#34C759" }} />
      </View>

      {/* 80% of the screen */}
      <ScrollView horizontal contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}>
        {[1, 2, 3].map((n) => (
          <View key={n} style={{ width: width * 0.8, height: 140, borderRadius: 16, backgroundColor: "#5856D6" }} />
        ))}
      </ScrollView>
    </View>
  );
}`,
      swift: `import SwiftUI

struct SizesDemo: View {
    let progress = 0.6

    var body: some View {
        VStack(spacing: 20) {
            // fixed size
            RoundedRectangle(cornerRadius: 12)
                .fill(.orange)
                .frame(width: 120, height: 80)

            // 60% of the parent
            GeometryReader { proxy in
                ZStack(alignment: .leading) {
                    Capsule()
                        .fill(.gray.opacity(0.2))
                    Capsule()
                        .fill(.green)
                        .frame(width: proxy.size.width * progress)
                }
            }
            .frame(height: 8)
            .padding(.horizontal)

            // 80% of the scroll view
            ScrollView(.horizontal) {
                HStack(spacing: 12) {
                    ForEach(1...3, id: \\.self) { _ in
                        RoundedRectangle(cornerRadius: 16)
                            .fill(.indigo)
                            .frame(height: 140)
                            .containerRelativeFrame(.horizontal) { length, _ in
                                length * 0.8
                            }
                    }
                }
                .padding(.horizontal)
            }
        }
    }
}

#Preview {
    SizesDemo()
}`,
      check: "ios",
      note: "The `.frame(height: 8)` on the `GeometryReader` matters. Without it, the reader takes all the height it is offered."
    },
    { t: "warn", title: "Do not start with GeometryReader", text: "`GeometryReader` takes **all** the space it is offered, in both directions, and it places its content at the top-leading corner. That often breaks a layout, and the cause is hard to see. Try `.frame(maxWidth: .infinity)`, `Spacer()` and `.containerRelativeFrame` first. Use `GeometryReader` only when you need the real number, like the width of a progress bar.\n\nNever read the screen size with `UIScreen.main`. It is deprecated, and it is wrong on iPad, where your app can run in a window of any size." },

    { t: "h", text: "Padding, margin and the safe area" },
    { t: "p", text: "React Native has `padding` (space inside the box) and `margin` (space outside the box). SwiftUI only has `.padding()`. Because every modifier wraps the view before it, padding added **after** a background works like a margin." },
    {
      t: "compare",
      title: "padding and margin",
      rnFile: "ShippedBanner.tsx",
      swiftFile: "ShippedBanner.swift",
      rn: `<View
  style={{
    margin: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#DCEBFF",
  }}
>
  <Text>Your order has shipped.</Text>
</View>`,
      swift: `        Text("Your order has shipped.")
            // inside the colour: like padding
            .padding(12)
            .background(.blue.opacity(0.15), in: .rect(cornerRadius: 12))
            // outside the colour: like margin
            .padding(16)`,
      check: "view"
    },
    {
      t: "list",
      items: [
        "`.padding()` adds a default amount on every side. On iPhone this is usually 16 points.",
        "`.padding(12)` adds 12 points on every side.",
        "`.padding(.horizontal, 20)` is `paddingHorizontal: 20`. You can also use `.vertical`, `.top`, `.bottom`, `.leading` and `.trailing`.",
        "`.padding(EdgeInsets(top: 4, leading: 8, bottom: 4, trailing: 8))` sets each side.",
        "Space **between** children is the stack's `spacing:`, not a margin on each child."
      ]
    },
    { t: "p", text: "The **safe area** is the part of the screen that is not covered by the status bar, the Dynamic Island and the home indicator. In React Native you wrap a screen in `SafeAreaView` or read `useSafeAreaInsets()`. In SwiftUI every view stays inside the safe area **by default**. You do the opposite: you tell a background that it may go outside it, with `.ignoresSafeArea()`." },
    {
      t: "compare",
      title: "A full-screen colour behind safe content",
      rnFile: "Welcome.tsx",
      swiftFile: "WelcomeView.swift",
      rn: `import { SafeAreaView } from "react-native-safe-area-context";

export default function Welcome() {
  return (
    <View style={{ flex: 1, backgroundColor: "#5856D6" }}>
      <SafeAreaView style={{ flex: 1, padding: 24 }}>
        <Text style={styles.title}>Welcome</Text>
      </SafeAreaView>
    </View>
  );
}
// title: fontSize 34, fontWeight "700", color "white"`,
      swift: `struct WelcomeView: View {
    var body: some View {
        ZStack {
            // the colour goes under the status bar and the home indicator
            Color.indigo
                .ignoresSafeArea()

            // the content stays inside the safe area
            VStack {
                Text("Welcome")
                    .font(.largeTitle.bold())
                    .foregroundStyle(.white)
                Spacer()
            }
            .padding(24)
        }
    }
}

#Preview {
    WelcomeView()
}`,
      check: "ios",
      note: "Put `.ignoresSafeArea()` on the background only. If you put it on the `VStack`, the title moves up under the Dynamic Island."
    },
    { t: "tip", title: "Two shortcuts", text: "`.background(.indigo)` with a colour already extends under the bars. So `VStack { ... }.frame(maxWidth: .infinity, maxHeight: .infinity).background(.indigo)` gives the same result as the `ZStack` above.\n\nFor a footer that stays at the bottom, like a checkout bar with `position: \"absolute\", bottom: 0`, use `.safeAreaInset(edge: .bottom) { CheckoutBar() }`. It sits above the home indicator and it also moves the scroll content up, so the last row is never hidden behind the bar." },

    { t: "h", text: "Layers: position absolute → ZStack, overlay, offset" },
    { t: "p", text: "React Native uses `position: \"absolute\"` with `top`, `right`, `bottom` and `left`. SwiftUI has no absolute position inside a stack. It has four tools, and each one has a clear job:" },
    {
      t: "list",
      items: [
        "`ZStack(alignment:)` when the layers are equal parts of the design, like a photo with a title on it.",
        "`.overlay(alignment:) { }` when you put something small on top of **one** view, like a badge. The overlay is placed inside the frame of the view under it, so it never changes the layout around it.",
        "`.background(alignment:) { }` is the same idea, but the layer goes behind the view.",
        "`.offset(x:y:)` moves a view by a few points after layout. Like `transform: [{ translateX }]`, the other views do not move."
      ]
    },
    {
      t: "compare",
      title: "An avatar with an unread badge",
      rnFile: "AvatarWithBadge.tsx",
      swiftFile: "AvatarWithBadge.swift",
      rn: `export function AvatarWithBadge({ unread }: { unread: number }) {
  return (
    <View style={styles.avatar}>
      <Text style={styles.initials}>MC</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{unread}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: "#AF52DE",
    alignItems: "center", justifyContent: "center",
  },
  initials: { color: "white", fontSize: 20, fontWeight: "600" },
  badge: {
    position: "absolute", top: -4, right: -4,
    minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6,
    alignItems: "center", justifyContent: "center",
    backgroundColor: "#FF3B30", borderWidth: 2, borderColor: "white",
  },
  badgeText: { color: "white", fontSize: 13, fontWeight: "600" },
});`,
      swift: `struct AvatarWithBadge: View {
    let unread: Int

    var body: some View {
        Text("MC")
            .font(.title3.weight(.semibold))
            .foregroundStyle(.white)
            .frame(width: 56, height: 56)
            .background(.purple, in: .circle)
            .overlay(alignment: .topTrailing) {
                Text("\\(unread)")
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(.white)
                    .padding(.horizontal, 6)
                    .frame(minWidth: 22, minHeight: 22)
                    .background(.red, in: .capsule)
                    .overlay {
                        Capsule().stroke(.white, lineWidth: 2)
                    }
                    .offset(x: 4, y: -4)
            }
    }
}

#Preview {
    AvatarWithBadge(unread: 3)
}`,
      check: "ios",
      note: "`alignment: .topTrailing` puts the badge in the top-trailing corner of the avatar. `.offset(x: 4, y: -4)` then pushes it a little outside, like `top: -4, right: -4`."
    },
    { t: "warn", title: "`.position` is not `position: \"absolute\"`", text: "SwiftUI has a `.position(x:y:)` modifier, but it is not the same thing. It puts the **centre** of the view at that point, and the view then takes all the space it is offered. This breaks the layout around it. For badges, labels on photos and floating buttons, use `.overlay(alignment:)` or a `ZStack(alignment:)` instead." },

    { t: "h", text: "A realistic screen: header and message rows" },
    { t: "p", text: "Now put it all together. A message row has four parts. On the leading side is an avatar with an online dot. In the middle are the name and the time on one line, with a preview of the message under it. On the trailing side is an unread badge." },
    {
      t: "compare",
      title: "A message row",
      rnFile: "MessageRow.tsx",
      swiftFile: "MessageRow.swift",
      rn: `type Message = {
  id: string; name: string; initials: string;
  text: string; time: string; unread: number; isOnline: boolean;
};

export function MessageRow({ message }: { message: Message }) {
  return (
    <View style={styles.row}>
      <View>
        <View style={styles.avatar}>
          <Text style={styles.initials}>{message.initials}</Text>
        </View>
        {message.isOnline && <View style={styles.dot} />}
      </View>

      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={styles.name} numberOfLines={1}>{message.name}</Text>
          <Text style={styles.time}>{message.time}</Text>
        </View>
        <Text style={styles.preview} numberOfLines={2}>{message.text}</Text>
      </View>

      {message.unread > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{message.unread}</Text>
        </View>
      )}
    </View>
  );
}
// row: flexDirection "row", alignItems "center", gap 12,
//      paddingHorizontal 16, paddingVertical 10
// dot: position "absolute", right: 0, bottom: 0, 14 x 14
// ...about 30 more lines of styles`,
      swift: `import SwiftUI

struct Message: Identifiable {
    let id = UUID()
    let name: String
    let initials: String
    let text: String
    let time: String
    let unread: Int
    let isOnline: Bool
}

struct MessageRow: View {
    let message: Message

    var body: some View {
        HStack(spacing: 12) {
            Text(message.initials)
                .font(.headline)
                .foregroundStyle(.white)
                .frame(width: 48, height: 48)
                .background(.indigo, in: .circle)
                .overlay(alignment: .bottomTrailing) {
                    if message.isOnline {
                        Circle()
                            .fill(.green)
                            .stroke(.background, lineWidth: 2)
                            .frame(width: 14, height: 14)
                    }
                }

            VStack(alignment: .leading, spacing: 2) {
                HStack {
                    Text(message.name)
                        .font(.headline)
                        .lineLimit(1)
                    Spacer()
                    Text(message.time)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
                Text(message.text)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .lineLimit(2)
            }

            if message.unread > 0 {
                Text("\\(message.unread)")
                    .font(.footnote.bold())
                    .foregroundStyle(.white)
                    .padding(.horizontal, 7)
                    .frame(minWidth: 22, minHeight: 22)
                    .background(.blue, in: .capsule)
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
    }
}

#Preview {
    MessageRow(message: Message(
        name: "Maya Chen", initials: "MC",
        text: "The new build is ready. Can you test the checkout screen today?",
        time: "9:41", unread: 2, isOnline: true
    ))
}`,
      check: "ios",
      note: "The `Spacer` in the top line makes that `HStack` flexible, so the middle `VStack` takes all the width that is left. That is the job `flex: 1` does in React Native. `.stroke(.background, lineWidth: 2)` draws a ring in the screen's background colour, so the dot looks cut out in light and dark mode."
    },
    {
      t: "compare",
      title: "The screen with its header",
      rnFile: "Inbox.tsx",
      swiftFile: "InboxView.swift",
      rn: `export default function Inbox() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        <Pressable onPress={compose} hitSlop={8} accessibilityLabel="New message">
          <Ionicons name="add" size={28} color="#007AFF" />
        </Pressable>
      </View>

      <FlatList
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => <MessageRow message={item} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 16, paddingBottom: 12,
  },
  title: { fontSize: 34, fontWeight: "700" },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: "#C6C6C8", marginLeft: 76 },
});`,
      swift: `// Message and MessageRow are the types from the block above.
struct InboxView: View {
    let messages = [
        Message(name: "Maya Chen", initials: "MC",
                text: "The new build is ready. Can you test the checkout screen today?",
                time: "9:41", unread: 2, isOnline: true),
        Message(name: "Leo Martin", initials: "LM",
                text: "Found the bug. It was a missing await.",
                time: "8:15", unread: 0, isOnline: false),
        Message(name: "Sara Ali", initials: "SA",
                text: "Lunch on Friday?",
                time: "Yesterday", unread: 1, isOnline: true)
    ]

    var body: some View {
        VStack(spacing: 0) {
            // header
            HStack {
                Text("Messages")
                    .font(.largeTitle.bold())
                Spacer()
                Button("New message", systemImage: "plus") { }
                    .labelStyle(.iconOnly)
                    .font(.title2)
            }
            .padding(.horizontal)
            .padding(.bottom, 12)

            // rows
            ScrollView {
                LazyVStack(spacing: 0) {
                    ForEach(messages) { message in
                        MessageRow(message: message)
                        Divider()
                            .padding(.leading, 76)
                    }
                }
            }
        }
    }
}

#Preview {
    InboxView()
}`,
      check: "ios",
      ctx: `struct Message: Identifiable {
    let id = UUID()
    let name: String
    let initials: String
    let text: String
    let time: String
    let unread: Int
    let isOnline: Bool
}

struct MessageRow: View {
    let message: Message
    var body: some View { Text(message.name) }
}`,
      note: "`Divider()` is a thin system line, like a `View` with `StyleSheet.hairlineWidth`. The leading padding of 76 points (16 + 48 + 12) starts the line under the name, as in iOS Messages."
    },
    {
      t: "preview",
      plain: true,
      height: 560,
      html: `<div class="hstack" style="padding:4px 16px 12px">
  <span class="t-large-title">Messages</span><span class="spacer"></span><button class="ios-btn" style="font-size:22px" aria-label="New message"><i class="sym" data-s="plus"></i></button>
</div>
<div class="hstack" style="--gap:12px;padding:10px 16px">
  <div class="zstack" style="--zalign:end"><span class="ios-avatar" style="width:48px;height:48px;font-size:17px;background:var(--ios-indigo)">MC</span><span style="width:14px;height:14px;border-radius:7px;background:var(--ios-green);border:2px solid var(--ios-plain)"></span></div>
  <div class="vstack leading grow" style="--gap:2px">
    <div class="hstack fill-w"><span class="t-headline lines-1">Maya Chen</span><span class="spacer"></span><span class="t-subheadline secondary">9:41</span></div>
    <span class="t-subheadline secondary lines-2">The new build is ready. Can you test the checkout screen today?</span>
  </div>
  <span class="ios-badge" style="background:var(--ios-blue);min-width:22px;height:22px;border-radius:11px">2</span>
</div>
<div class="divider" style="margin-left:76px"></div>
<div class="hstack" style="--gap:12px;padding:10px 16px">
  <div class="zstack" style="--zalign:end"><span class="ios-avatar" style="width:48px;height:48px;font-size:17px;background:var(--ios-indigo)">LM</span></div>
  <div class="vstack leading grow" style="--gap:2px">
    <div class="hstack fill-w"><span class="t-headline lines-1">Leo Martin</span><span class="spacer"></span><span class="t-subheadline secondary">8:15</span></div>
    <span class="t-subheadline secondary lines-2">Found the bug. It was a missing await.</span>
  </div>
</div>
<div class="divider" style="margin-left:76px"></div>
<div class="hstack" style="--gap:12px;padding:10px 16px">
  <div class="zstack" style="--zalign:end"><span class="ios-avatar" style="width:48px;height:48px;font-size:17px;background:var(--ios-indigo)">SA</span><span style="width:14px;height:14px;border-radius:7px;background:var(--ios-green);border:2px solid var(--ios-plain)"></span></div>
  <div class="vstack leading grow" style="--gap:2px">
    <div class="hstack fill-w"><span class="t-headline lines-1">Sara Ali</span><span class="spacer"></span><span class="t-subheadline secondary">Yesterday</span></div>
    <span class="t-subheadline secondary lines-2">Lunch on Friday?</span>
  </div>
  <span class="ios-badge" style="background:var(--ios-blue);min-width:22px;height:22px;border-radius:11px">1</span>
</div>
<div class="divider" style="margin-left:76px"></div>`,
      caption: "The inbox from the code. Leo has no unread messages, so the `if` leaves out his badge, and his text takes the full width."
    },
    { t: "tip", title: "In a real app", text: "A real screen usually puts the title in a navigation bar with `NavigationStack`, `.navigationTitle(\"Messages\")` and `.toolbar`. You then get the large title that shrinks when you scroll, with no extra code. See [Stack navigation](#stack). For long lists, `List` is often better than `ScrollView`. See [FlatList → List](#flatlist)." },

    { t: "h", text: "Flexbox to SwiftUI, prop by prop" },
    {
      t: "map",
      rows: [
        ["`<View>` (a column)", "`VStack { }`", "Children go top to bottom and are centred, not stretched."],
        ["`flexDirection: \"row\"`", "`HStack { }`", "Leading to trailing. It flips for right-to-left languages."],
        ["children with `position: \"absolute\"`", "`ZStack { }`", "Back to front: the last child is on top."],
        ["`alignItems`", "`VStack(alignment: .leading)`, `HStack(alignment: .top)`", "Set on the stack, for all children."],
        ["`alignItems: \"stretch\"` (the default)", "`.frame(maxWidth: .infinity)` on the child", "SwiftUI views hug by default."],
        ["`alignItems: \"baseline\"`", "`HStack(alignment: .firstTextBaseline)`", "Lines up the first line of text."],
        ["`alignSelf`", "`.frame(maxWidth: .infinity, alignment: .trailing)` on that child", "There is no per-child alignment in a stack."],
        ["`gap`", "`spacing:`", "`spacing: 0` for none. Leave it out for the system default."],
        ["`justifyContent: \"space-between\"`", "`Spacer()` between the children", "Each spacer takes an equal share of the free space."],
        ["`justifyContent: \"flex-end\"`", "`Spacer()` before the children", ""],
        ["`justifyContent: \"center\"`", "a `Spacer()` on each side", "Or a frame: `.frame(maxWidth: .infinity)` centres by default."],
        ["`justifyContent: \"space-evenly\"`", "a `Spacer()` around every child, with `spacing: 0`", ""],
        ["`flex: 1`", "`Spacer()` or `.frame(maxWidth: .infinity)`", "Spacer for empty space, frame for a view that grows."],
        ["`flex: 2` (ratios)", "`containerRelativeFrame(count:span:spacing:)` or `GeometryReader`", "There is no flex ratio in a stack."],
        ["`flexWrap: \"wrap\"`", "`LazyVGrid`, or a custom `Layout`", "Stacks never wrap. See [SectionList & grids](#sectionlist)."],
        ["`width`, `height`", "`.frame(width:height:)`", "In points, like React Native."],
        ["`minWidth`, `maxWidth`", "`.frame(minWidth:maxWidth:)`", "`.infinity` means as much as the parent offers."],
        ["`width: \"80%\"`", "`.containerRelativeFrame(.horizontal) { w, _ in w * 0.8 }`", "Relative to the nearest container, like a scroll view."],
        ["`aspectRatio`", "`.aspectRatio(16 / 9, contentMode: .fit)`", ""],
        ["`padding`", "`.padding()`", "Before the background."],
        ["`margin`", "`.padding()` after the background, or the parent's `spacing`", "There is no margin modifier."],
        ["`top` / `left` with `position: \"absolute\"`", "`.overlay(alignment:)` plus `.offset(x:y:)`", "Offset does not move the other views."],
        ["`zIndex`", "`.zIndex(1)`, or the order inside a `ZStack`", ""],
        ["`overflow: \"hidden\"`", "`.clipped()` or `.clipShape(...)`", "SwiftUI does not clip by default."],
        ["`display: \"none\"`", "an `if` in the body", "The view is not built at all."],
        ["`SafeAreaView`", "nothing: it is the default", "`.ignoresSafeArea()` to go under the bars."],
        ["a footer with `position: \"absolute\", bottom: 0`", "`.safeAreaInset(edge: .bottom) { }`", "Also moves scroll content up."],
        ["`onLayout`", "`.onGeometryChange(for:of:action:)` or `GeometryReader`", "Reads a view's size after layout."]
      ]
    },
    { t: "warn", title: "A Spacer does nothing inside a ScrollView", text: "On a plain screen, a `Spacer()` at the end of a `VStack` pushes a button to the bottom. Inside a vertical `ScrollView` it does nothing, because a scroll view offers unlimited height, so there is no free space to fill. For a button at the bottom of a scrolling screen, use `.safeAreaInset(edge: .bottom)`." },
    { t: "warn", title: "Old tutorials and the ten-child limit", text: "Some old tutorials say a stack can hold only ten children. That limit is gone in current Swift. You can put as many children as you need in a `VStack`. For long, repeated content, still use `ForEach` inside a `LazyVStack` or a `List`." },

    {
      t: "exercise",
      title: "A weather row",
      prompt: "Make a `WeatherRow` view. On the leading side, show the SF Symbol `sun.max.fill` in orange, in a 44 by 44 frame. Next to it, show a column with the city **Lisbon** (headline font) and **Sunny** (secondary colour) lined up on the leading side. On the trailing side, show **24°** in the `.title2` font. Add 16 points of padding around the whole row.",
      hint: "You need an `HStack`, a `VStack(alignment: .leading)` and a `Spacer()` before the temperature. Colour the icon with `.foregroundStyle(.orange)`.",
      solution: `struct WeatherRow: View {
    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: "sun.max.fill")
                .font(.title2)
                .foregroundStyle(.orange)
                .frame(width: 44, height: 44)

            VStack(alignment: .leading) {
                Text("Lisbon")
                    .font(.headline)
                Text("Sunny")
                    .foregroundStyle(.secondary)
            }

            Spacer()

            Text("24°")
                .font(.title2)
        }
        .padding(16)
    }
}

#Preview {
    WeatherRow()
}`,
      check: "ios",
      explain: "The `Spacer()` takes all the free width, so the temperature goes to the trailing edge. This is `justifyContent: \"space-between\"` in React Native."
    },
    {
      t: "exercise",
      title: "A button at the bottom",
      prompt: "Make an `OnboardingView`. Show a large title **Welcome** and a line of secondary text **Track your orders in one place.** at the top, both centred. Put a full-width **Get started** text at the very bottom, with white text on a blue rounded rectangle that is 50 points high. Keep 24 points of padding around everything.",
      hint: "Use a `VStack` with a `Spacer()` between the texts and the bottom view. For the full width, use `.frame(maxWidth: .infinity, minHeight: 50)` before `.background(.blue, in: .rect(cornerRadius: 14))`.",
      solution: `struct OnboardingView: View {
    var body: some View {
        VStack(spacing: 12) {
            Text("Welcome")
                .font(.largeTitle.bold())
            Text("Track your orders in one place.")
                .foregroundStyle(.secondary)

            Spacer()

            Text("Get started")
                .font(.headline)
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity, minHeight: 50)
                .background(.blue, in: .rect(cornerRadius: 14))
        }
        .padding(24)
    }
}

#Preview {
    OnboardingView()
}`,
      check: "ios",
      explain: "The `Spacer()` makes the `VStack` take the full height of the safe area, and pushes the button down. In a real app this would be a `Button`. See [Pressable → Button](#buttons)."
    },
    {
      t: "quiz",
      q: "You put `.background(.yellow)` on a `Text` inside a `VStack`. The yellow covers only the words, not the full width. How do you make it full width?",
      options: [
        "Add `.frame(maxWidth: .infinity)` before `.background`",
        "Add `.frame(maxWidth: .infinity)` after `.background`",
        "Add `alignment: .stretch` to the `VStack`",
        "Wrap the text in `GeometryReader`"
      ],
      answer: 0,
      why: "SwiftUI views hug their content. The frame must grow first, and then the background fills the frame. After the background, the frame grows but the yellow stays small. `VStack` has no `.stretch` alignment."
    },
    {
      t: "quiz",
      q: "Which tool replaces `position: \"absolute\", top: 0, right: 0` for a badge on an avatar?",
      options: [
        "`.position(x: 0, y: 0)`",
        "`.overlay(alignment: .topTrailing) { badge }`",
        "`HStack(alignment: .top)`",
        "`.zIndex(1)`"
      ],
      answer: 1,
      why: "An overlay is placed inside the frame of the view it is attached to, at the alignment you choose, and it does not change the layout. `.position` places the centre of a view and makes it take all the offered space."
    }
  ]
});

GUIDE.add({
  id: "text",
  section: "basics",
  order: 2,
  title: "Text",
  navTitle: "Text",
  rn: ["Text", "fontSize", "fontWeight", "numberOfLines", "ellipsizeMode", "selectable", "useFonts", "Intl.NumberFormat"],
  swift: ["Text", "Font", "fontWeight", "foregroundStyle", "lineLimit", "truncationMode", "AttributedString", "FormatStyle", "textSelection"],
  summary: "React Native's `Text` becomes SwiftUI's `Text`. The big change is that you choose a text style like `.headline` instead of a font size, so your text follows the user's text size setting. This page also covers lines and truncation, bold words inside a sentence, formatted prices and dates, and custom fonts.",
  minutes: 22,
  blocks: [
    { t: "h", text: "Text in SwiftUI" },
    { t: "p", text: "In React Native every piece of text must be inside a `<Text>` component. You style it with `fontSize`, `fontWeight` and `color`.\n\nIn SwiftUI, `Text` is a view, and you style it with modifiers. The big difference is the font. You usually do **not** pick a size in points. You pick a **text style**, like `.headline` or `.body`, and iOS picks the size." },
    {
      t: "compare",
      title: "Product details",
      rnFile: "ProductInfo.tsx",
      swiftFile: "ProductInfo.swift",
      rn: `import { StyleSheet, Text, View } from "react-native";

export function ProductInfo() {
  return (
    <View style={{ gap: 4, padding: 16 }}>
      <Text style={styles.name}>Ceramic Mug</Text>
      <Text style={styles.subtitle}>Handmade, 350 ml</Text>
      <Text style={styles.body}>
        A heavy mug that keeps your coffee warm. Safe for the dishwasher.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: 22, fontWeight: "700" },
  subtitle: { fontSize: 15, color: "#8E8E93" },
  body: { fontSize: 17, marginTop: 8 },
});`,
      swift: `import SwiftUI

struct ProductInfo: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Ceramic Mug")
                .font(.title2.bold())
            Text("Handmade, 350 ml")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Text("A heavy mug that keeps your coffee warm. Safe for the dishwasher.")
                .padding(.top, 8)
        }
        .padding()
    }
}

#Preview {
    ProductInfo()
}`,
      check: "ios",
      note: "The last `Text` has no `.font`. It uses `.body`, the default text style, which is 17 points at the default text size. Long text wraps onto more lines by default, as in React Native."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack leading" style="--gap:4px">
  <span class="t-title2 bold">Ceramic Mug</span>
  <span class="t-subheadline secondary">Handmade, 350 ml</span>
  <span class="t-body" style="padding-top:8px">A heavy mug that keeps your coffee warm. Safe for the dishwasher.</span>
</div>`,
      caption: "`.secondary` is the system grey for less important text. It changes for dark mode on its own."
    },
    { t: "rn", title: "Styles flow down to every Text", text: "In React Native only a nested `<Text>` takes the style of its parent `<Text>`. A `View` does not pass any text style down.\n\nIn SwiftUI, `.font()` and `.foregroundStyle()` on a stack apply to **every** `Text` inside it, unless a child sets its own. So `VStack { ... }.font(.subheadline)` sets the font for the whole group. This works because these modifiers write into the **environment**, a set of values that SwiftUI passes down to all child views." },

    { t: "h", text: "Text styles and Dynamic Type" },
    { t: "p", text: "**Dynamic Type** is the iOS setting that lets people choose a bigger or smaller text size (Settings > Accessibility > Display & Text Size > Larger Text). Many people change it. Text styles follow this setting. A `.body` text is 17 points at the default size and can grow to 53 points at the largest accessibility size.\n\nReact Native also scales `fontSize` with this setting, because `allowFontScaling` is `true` by default. But every size grows by the same factor. With text styles, iOS grows each style by its own amount, so headings and body text stay in balance. You also get the same sizes as every other iOS app." },
    {
      t: "compare",
      title: "fontSize → text style",
      rnFile: "RunSummary.tsx",
      swiftFile: "RunSummary.swift",
      rn: `<View style={{ gap: 6 }}>
  <Text style={{ fontSize: 34, fontWeight: "700" }}>Today</Text>
  <Text style={{ fontSize: 17, fontWeight: "600" }}>Morning run</Text>
  <Text style={{ fontSize: 15, color: "#8E8E93" }}>5.2 km in 28 minutes</Text>
  <Text style={{ fontSize: 12, color: "#8E8E93" }}>Updated 9:41</Text>
</View>`,
      swift: `        VStack(alignment: .leading, spacing: 6) {
            Text("Today")
                .font(.largeTitle.bold())
            Text("Morning run")
                .font(.headline)
            Text("5.2 km in 28 minutes")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Text("Updated 9:41")
                .font(.caption)
                .foregroundStyle(.secondary)
        }`,
      check: "view"
    },
    { t: "p", text: "Here are all eleven text styles. Learn their default sizes once. Then, when a design says \"15 points, grey\", you know it means `.subheadline` with `.secondary`." },
    {
      t: "code",
      file: "TextStyles.swift",
      check: "view",
      code: `        VStack(alignment: .leading, spacing: 8) {
            Text("Large Title").font(.largeTitle)
            Text("Title").font(.title)
            Text("Title 2").font(.title2)
            Text("Title 3").font(.title3)
            Text("Headline").font(.headline)
            Text("Body").font(.body)
            Text("Callout").font(.callout)
            Text("Subheadline").font(.subheadline)
            Text("Footnote").font(.footnote)
            Text("Caption").font(.caption)
            Text("Caption 2").font(.caption2)
        }`
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack leading" style="--gap:8px">
  <span class="t-large-title" style="font-weight:400">Large Title</span>
  <span class="t-title">Title</span>
  <span class="t-title2">Title 2</span>
  <span class="t-title3">Title 3</span>
  <span class="t-headline">Headline</span>
  <span class="t-body">Body</span>
  <span class="t-callout">Callout</span>
  <span class="t-subheadline">Subheadline</span>
  <span class="t-footnote">Footnote</span>
  <span class="t-caption">Caption</span>
  <span class="t-caption2">Caption 2</span>
</div>`,
      caption: "The eleven text styles at the default text size. Only `.headline` is bold by default."
    },
    {
      t: "table",
      title: "Default sizes",
      head: ["Text style", "Size (points)", "Weight", "Typical use"],
      rows: [
        ["`.largeTitle`", "34", "Regular", "The first title on a screen"],
        ["`.title`", "28", "Regular", "Big section titles"],
        ["`.title2`", "22", "Regular", "Card titles"],
        ["`.title3`", "20", "Regular", "Small titles"],
        ["`.headline`", "17", "Semibold", "Row titles, important labels"],
        ["`.body`", "17", "Regular", "Normal text (the default)"],
        ["`.callout`", "16", "Regular", "Text next to body text"],
        ["`.subheadline`", "15", "Regular", "Subtitles under a headline"],
        ["`.footnote`", "13", "Regular", "Notes and small print"],
        ["`.caption`", "12", "Regular", "Labels on images and charts"],
        ["`.caption2`", "11", "Regular", "The smallest text"]
      ]
    },
    { t: "warn", title: "A fixed size does not grow", text: "`.font(.system(size: 17))` is a fixed size. It stays 17 points even when the user chooses a large text size. Use it only for text that must not grow, like a number inside a small badge.\n\nWhen you need a custom size that still grows, use `@ScaledMetric`: `@ScaledMetric(relativeTo: .largeTitle) private var size = 48.0`, then `.font(.system(size: size))`. A **property wrapper** like `@ScaledMetric` is a label in front of a property that adds behaviour to it. Here, the number grows with the user's text size." },
    { t: "tip", title: "See every size at once", text: "In the Xcode preview canvas, the **Variants** button at the bottom can show your view at every Dynamic Type size side by side. You can also add `.dynamicTypeSize(.accessibility3)` to the view inside `#Preview` to test one large size." },

    { t: "h", text: "Weight, design, colour and spacing" },
    { t: "p", text: "These modifiers replace the rest of the text styles you know from `StyleSheet`:" },
    {
      t: "list",
      items: [
        "`.fontWeight(.semibold)` is `fontWeight: \"600\"`. The weights are `.ultraLight`, `.thin`, `.light`, `.regular`, `.medium`, `.semibold`, `.bold`, `.heavy` and `.black`. `.bold()` is a short form of `.fontWeight(.bold)`.",
        "`.font(.title2.bold())` or `.font(.body.weight(.semibold))` set the style and the weight together.",
        "`.font(.system(size: 56, weight: .bold, design: .rounded))` sets a fixed size, a weight and a **design**. The designs are `.default`, `.rounded`, `.serif` and `.monospaced`.",
        "`.font(.system(.largeTitle, design: .rounded, weight: .bold))` is the same, but it starts from a text style, so it grows with Dynamic Type.",
        "`.italic()`, `.underline()`, `.strikethrough()` and `.textCase(.uppercase)` do what their names say.",
        "`.monospacedDigit()` gives every digit the same width, like `fontVariant: [\"tabular-nums\"]`. Use it for numbers that change, so the text does not move left and right.",
        "`.foregroundStyle(.orange)` sets the colour. Prefer `.primary` and `.secondary` for normal text, because they adapt to dark mode.",
        "`.tracking(1.5)` adds space between letters, like `letterSpacing: 1.5`.",
        "`.lineSpacing(4)` adds 4 points **between** lines. It is not the same as `lineHeight`, which sets the full height of each line."
      ]
    },
    {
      t: "compare",
      title: "A step counter",
      rnFile: "StepCounter.tsx",
      swiftFile: "StepCounter.swift",
      rn: `<View style={{ alignItems: "center", gap: 4, padding: 16 }}>
  <Text style={styles.label}>Steps today</Text>
  <Text style={styles.value}>8,412</Text>
  <Text style={styles.goal}>
    Your goal is 10,000 steps. Walk for 15 more minutes to reach it.
  </Text>
</View>

const styles = StyleSheet.create({
  label: {
    fontSize: 13, fontWeight: "600", letterSpacing: 1.5,
    textTransform: "uppercase", color: "#FF9500",
  },
  value: { fontSize: 56, fontWeight: "700", fontVariant: ["tabular-nums"] },
  goal: { fontSize: 15, color: "#8E8E93", textAlign: "center", lineHeight: 22 },
});`,
      swift: `        VStack(spacing: 4) {
            Text("Steps today")
                .font(.footnote.weight(.semibold))
                .tracking(1.5)
                .textCase(.uppercase)
                .foregroundStyle(.orange)

            Text("8,412")
                .font(.system(size: 56, weight: .bold, design: .rounded))
                .monospacedDigit()

            Text("Your goal is 10,000 steps. Walk for 15 more minutes to reach it.")
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .lineSpacing(2)
        }
        .padding()`,
      check: "view",
      note: "`.multilineTextAlignment(.center)` is `textAlign: \"center\"`. It only changes how the lines of one text line up with each other. The big number uses a fixed size on purpose. Normal text should use text styles."
    },

    { t: "h", text: "Lines, truncation and alignment" },
    { t: "p", text: "`numberOfLines` becomes `.lineLimit()`. Pass `nil` for no limit (React Native uses `0`). `ellipsizeMode` becomes `.truncationMode()`, with `.tail` (the default), `.middle` or `.head`.\n\n`.lineLimit(2, reservesSpace: true)` always takes the height of two lines, even for a short text. This keeps cards in a grid the same height." },
    {
      t: "compare",
      title: "Line limits that change",
      rnFile: "MessagePreview.tsx",
      swiftFile: "MessagePreview.swift",
      rn: `export function MessagePreview() {
  const [showAll, setShowAll] = useState(false);

  return (
    <View style={{ padding: 16, gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Text style={{ flex: 1 }}>Show full message</Text>
        <Switch value={showAll} onValueChange={setShowAll} />
      </View>

      <Text numberOfLines={showAll ? 0 : 2} ellipsizeMode="tail">
        {message}
      </Text>

      <Text numberOfLines={1} ellipsizeMode="middle">
        Order-receipt-2026-12-30-customer-copy-final-version.pdf
      </Text>
    </View>
  );
}`,
      swift: `struct MessagePreview: View {
    @State private var showAll = false

    let message = "Hi! The package arrived this morning, but the box was damaged. The mug inside is fine. Can you send a new box for the return?"

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Toggle("Show full message", isOn: $showAll)

            Text(message)
                .lineLimit(showAll ? nil : 2)
                .truncationMode(.tail)

            Text("Order-receipt-2026-12-30-customer-copy-final-version.pdf")
                .lineLimit(1)
                .truncationMode(.middle)
        }
        .padding()
    }
}

#Preview {
    MessagePreview()
}`,
      check: "ios",
      note: "`showAll ? nil : 2` works because `.lineLimit` takes an optional `Int`. When `showAll` changes, SwiftUI draws the text again with the new limit."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack stretch" style="--gap:12px">
  <div class="hstack"><span class="grow">Show full message</span><button class="ios-toggle" role="switch" aria-checked="false" aria-label="Show full message" data-bind="full"></button></div>
  <div data-hide="full"><p class="lines-2">Hi! The package arrived this morning, but the box was damaged. The mug inside is fine. Can you send a new box for the return?</p></div>
  <div data-show="full" hidden><p>Hi! The package arrived this morning, but the box was damaged. The mug inside is fine. Can you send a new box for the return?</p></div>
  <p>Order-receipt-2026-1…-final-version.pdf</p>
</div>`,
      caption: "Turn the switch on to remove the line limit. The file name keeps its start and its end, because of `.truncationMode(.middle)`."
    },
    { t: "p", text: "Two more habits change:" },
    {
      t: "list",
      items: [
        "`adjustsFontSizeToFit` with `minimumFontScale: 0.7` becomes `.minimumScaleFactor(0.7)`. The text shrinks to 70% of its size before it truncates.",
        "To move a one-line text to the trailing edge, `.multilineTextAlignment` does nothing, because there is only one line. Give the text a wide frame instead: `.frame(maxWidth: .infinity, alignment: .trailing)`."
      ]
    },
    { t: "tip", title: "selectable → textSelection", text: "React Native's `selectable` prop becomes `.textSelection(.enabled)`. On iPhone, a long press then shows a menu to copy the text. You can put it on a whole `VStack` to make every `Text` inside it copyable." },

    { t: "h", text: "Bold words inside a sentence" },
    { t: "p", text: "In React Native you nest a `<Text>` inside another `<Text>` to make one word bold or blue. SwiftUI has three ways:" },
    {
      t: "list",
      items: [
        "**Markdown** in a string literal: `Text(\"Your order **#1042** has shipped.\")`. It supports `**bold**`, `*italic*`, `~~strikethrough~~`, backticks for code, and `[links](https://...)`. Links are drawn in the tint colour and open in the browser.",
        "**Text interpolation**: put a styled `Text` inside the string of another `Text`. Use this for values from your code.",
        "**`AttributedString`**: a string that stores styles for parts of it. Use it when you build styled text step by step, or when Markdown comes from a server."
      ]
    },
    {
      t: "compare",
      title: "Nested Text → Markdown and interpolation",
      rnFile: "OrderUpdate.tsx",
      swiftFile: "OrderUpdate.swift",
      rn: `export function OrderUpdate({ name }: { name: string }) {
  return (
    <View style={{ gap: 12 }}>
      <Text>
        Your order <Text style={{ fontWeight: "700" }}>#1042</Text> has
        shipped.{" "}
        <Text style={{ color: "#007AFF" }} onPress={() => Linking.openURL(trackUrl)}>
          Track it
        </Text>
      </Text>

      <Text>
        <Text style={{ fontWeight: "600" }}>{name}</Text> liked your photo.
      </Text>
    </View>
  );
}`,
      swift: `struct OrderUpdate: View {
    let name: String

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            // Markdown in a string literal
            Text("Your order **#1042** has shipped. [Track it](https://example.com/track/1042)")

            // a styled Text inside a Text
            Text("\\(Text(name).fontWeight(.semibold)) liked your photo.")
        }
    }
}

#Preview {
    OrderUpdate(name: "Maya")
}`,
      check: "ios",
      note: "Old tutorials join texts with `+`, like `Text(\"a\") + Text(\"b\").bold()`. That operator is deprecated since iOS 26. Use interpolation as shown here."
    },
    {
      t: "code",
      file: "LikeNotice.swift",
      check: "ios",
      code: `struct LikeNotice: View {
    let name: String
    let others: Int

    var message: AttributedString {
        var who = AttributedString(name)
        who.font = .body.weight(.semibold)
        who.foregroundColor = .blue

        let rest = AttributedString(" and \\(others) others liked your photo.")
        return who + rest
    }

    var body: some View {
        Text(message)
    }
}

#Preview {
    LikeNotice(name: "Maya", others: 3)
}`,
      note: "Each part of an `AttributedString` keeps its own font and colour. For Markdown from a server, use `try AttributedString(markdown: text)`."
    },
    { t: "warn", title: "Markdown only works in a string literal", text: "`Text(\"**Hi**\")` shows **Hi** in bold. But `let note = \"**Hi**\"` and then `Text(note)` shows the stars.\n\nA string literal in `Text(\"...\")` becomes a `LocalizedStringKey`. That is a key that SwiftUI looks up for translations, and it also reads Markdown. A `String` variable is shown exactly as it is. To read Markdown from a variable, use `Text(LocalizedStringKey(note))` or `AttributedString(markdown: note)`." },

    { t: "h", text: "Numbers, prices and dates" },
    { t: "p", text: "In React Native you format with `toLocaleString`, `Intl.NumberFormat` or a library like date-fns. In SwiftUI you pass the value and a **format style** to `Text`. A format style describes how to turn a value into text. It follows the user's language and region on its own, so a price in US dollars shows as `$42.50` in the US and as `US$42.50` in the UK." },
    {
      t: "compare",
      title: "An order receipt",
      rnFile: "Receipt.tsx",
      swiftFile: "ReceiptView.swift",
      rn: `const money = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });
const percent = new Intl.NumberFormat(undefined, { style: "percent" });

export function Receipt({ order }: { order: Order }) {
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={styles.headline}>
        Order <Text style={{ fontWeight: "700" }}>#1042</Text> is on its way
      </Text>
      <Text style={styles.footnote}>
        Updated {formatDistanceToNow(order.updatedAt)} ago
      </Text>

      <Row label="Placed" value={order.placedAt.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })} />
      <Row label="Items" value={order.items.toLocaleString()} />
      <Row label="Discount" value={percent.format(order.discount)} />
      <Row label="Total" value={money.format(order.total)} bold />
    </View>
  );
}`,
      swift: `import SwiftUI

struct Order {
    let placedAt = Date.now.addingTimeInterval(-2 * 86_400)
    let updatedAt = Date.now.addingTimeInterval(-125)
    let items = 3
    let discount = 0.15
    let total = 42.5
}

struct ReceiptView: View {
    let order = Order()

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Order **#1042** is on its way")
                .font(.headline)
            Text("Updated \\(order.updatedAt, style: .relative) ago")
                .font(.footnote)
                .foregroundStyle(.secondary)

            Divider()

            HStack {
                Text("Placed").foregroundStyle(.secondary)
                Spacer()
                Text(order.placedAt, format: .dateTime.day().month().year())
            }
            HStack {
                Text("Items").foregroundStyle(.secondary)
                Spacer()
                Text(order.items, format: .number)
            }
            HStack {
                Text("Discount").foregroundStyle(.secondary)
                Spacer()
                Text(order.discount, format: .percent)
            }
            HStack {
                Text("Total")
                Spacer()
                Text(order.total, format: .currency(code: "USD"))
            }
            .font(.headline)
        }
        .padding()
    }
}

#Preview {
    ReceiptView()
}`,
      check: "ios",
      note: "`style: .relative` keeps counting: SwiftUI updates the text every second, with no timer in your code. `.font(.headline)` on the last `HStack` sets the font of both texts inside it."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack stretch" style="--gap:12px">
  <span class="t-headline">Order <b>#1042</b> is on its way</span>
  <span class="t-footnote secondary">Updated 2 min, 5 sec ago</span>
  <div class="divider"></div>
  <div class="hstack"><span class="secondary">Placed</span><span class="spacer"></span><span>Dec 28, 2026</span></div>
  <div class="hstack"><span class="secondary">Items</span><span class="spacer"></span><span>3</span></div>
  <div class="hstack"><span class="secondary">Discount</span><span class="spacer"></span><span>15%</span></div>
  <div class="hstack t-headline"><span>Total</span><span class="spacer"></span><span>$42.50</span></div>
</div>`,
      caption: "The receipt for a user in the US. The date and the price change their format for other regions, with no change to the code."
    },
    { t: "p", text: "Outside of `Text`, every number and date has a `.formatted()` method with the same format styles. This is how you build a formatted `String` in your own code:" },
    {
      t: "code",
      file: "Formatting.swift",
      check: "run",
      code: `import Foundation

// In an app, leave out .locale(...) to follow the user's settings.
// Here the locale is fixed, so the output is the same on every computer.
let us = Locale(identifier: "en_US")
let uk = Locale(identifier: "en_GB")
let total = 1234.5

print(total.formatted(.currency(code: "USD").locale(us)))
print(total.formatted(.currency(code: "GBP").locale(uk)))
print(0.256.formatted(.percent.locale(us)))
print(0.256.formatted(.percent.precision(.fractionLength(0)).locale(us)))
print(12480.formatted(.number.locale(us)))
print(1_250_000.formatted(.number.notation(.compactName).locale(us)))`,
      output: `$1,234.50
£1,234.50
25.6%
26%
12,480
1.2M`
    },
    {
      t: "list",
      items: [
        "`Text(date, format: .dateTime.day().month().year())` shows `Dec 28, 2026` in the US. You list the parts you want, and iOS puts them in the right order for the region.",
        "`Text(date, format: .dateTime.weekday(.wide).day().month(.wide))` shows `Monday, December 28`.",
        "`Text(date, style: .time)` shows only the time. `style: .date` shows only the date.",
        "`Text(date, style: .relative)` shows the time between now and the date, like `2 min, 5 sec`, and keeps it up to date.",
        "`Text(\"^[\\(count) item](inflect: true)\")` writes `1 item` or `3 items` for you. This works in English and several other languages."
      ]
    },

    { t: "h", text: "Custom fonts" },
    { t: "p", text: "With Expo, you load a font file with `useFonts` from expo-font, hide the splash screen when it is ready, then use `fontFamily`. In a SwiftUI app there is no loading step. The font file ships inside the app, and iOS loads it at launch." },
    {
      t: "steps",
      items: [
        "Drag the `.ttf` or `.otf` files into your Xcode project. In the dialog, tick your app target under **Add to targets**.",
        "In `Info.plist`, add the key `UIAppFonts` (Xcode shows it as **Fonts provided by application**). Add one item for each file name.",
        "Use the font's **PostScript name** with `.font(.custom(\"Name\", size: 17, relativeTo: .body))`."
      ]
    },
    {
      t: "code",
      lang: "plist",
      file: "Info.plist",
      code: `<key>UIAppFonts</key>
<array>
    <string>Inter-Regular.ttf</string>
    <string>Inter-SemiBold.ttf</string>
</array>`
    },
    {
      t: "compare",
      title: "Using the font",
      rnFile: "app/_layout.tsx",
      swiftFile: "Fonts.swift",
      rn: `import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    "Inter-SemiBold": require("../assets/fonts/Inter-SemiBold.ttf"),
  });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 17 }}>
      Welcome back
    </Text>
  );
}`,
      swift: `import SwiftUI

// One place for the app's fonts.
extension Font {
    static let brandTitle = Font.custom("Inter-SemiBold", size: 28, relativeTo: .title)
    static let brandBody = Font.custom("Inter-Regular", size: 17, relativeTo: .body)
}

struct WelcomeTitle: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Welcome back")
                .font(.brandTitle)
            Text("You have 2 new orders.")
                .font(.brandBody)
        }
    }
}

#Preview {
    WelcomeTitle()
}`,
      check: "ios",
      note: "`relativeTo: .title` means \"28 points at the default size, and grow like `.title`\". `.custom(_:size:)` without `relativeTo` grows like `.body`. Only `.custom(_:fixedSize:)` stays fixed."
    },
    { t: "warn", title: "A wrong font name fails quietly", text: "If the name is wrong, there is no error. SwiftUI uses the system font instead, and you may not notice. The name must be the **PostScript name**, which can be different from the file name. Open the font in the Font Book app on your Mac to see it.\n\nIf you use the expo-font config plugin in an Expo app, it does steps 1 and 2 for you at build time." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`<Text>`", "`Text(\"...\")`", "A string literal reads Markdown and is looked up for translations."],
        ["`fontSize: 17`", "`.font(.body)`", "Use a text style. It follows Dynamic Type."],
        ["`fontSize: 56` (no matching style)", "`.font(.system(size: 56))`", "Fixed. Use `@ScaledMetric` if it should grow."],
        ["`fontWeight: \"600\"`", "`.fontWeight(.semibold)` or `.font(.body.weight(.semibold))`", "`.bold()` for bold."],
        ["`fontStyle: \"italic\"`", "`.italic()`", ""],
        ["`fontFamily`", "`.font(.custom(\"Inter-SemiBold\", size: 17, relativeTo: .body))`", "The PostScript name, plus `UIAppFonts` in Info.plist."],
        ["`fontVariant: [\"tabular-nums\"]`", "`.monospacedDigit()`", ""],
        ["`color`", "`.foregroundStyle(.secondary)`", "Works on a whole stack too."],
        ["`textAlign`", "`.multilineTextAlignment(.center)`", "For one line, use `.frame(maxWidth: .infinity, alignment:)`."],
        ["`numberOfLines`", "`.lineLimit(2)`", "`nil` means no limit (`0` in React Native)."],
        ["`ellipsizeMode`", "`.truncationMode(.middle)`", "`.tail` is the default."],
        ["`adjustsFontSizeToFit` + `minimumFontScale`", "`.minimumScaleFactor(0.7)`", ""],
        ["`lineHeight`", "`.lineSpacing(4)`", "Adds space between lines. iOS 26 also has `.lineHeight(.exact(points: 24))`."],
        ["`letterSpacing`", "`.tracking(1.5)`", ""],
        ["`textDecorationLine: \"underline\"`", "`.underline()`", ""],
        ["`textDecorationLine: \"line-through\"`", "`.strikethrough()`", ""],
        ["`textTransform: \"uppercase\"`", "`.textCase(.uppercase)`", ""],
        ["nested `<Text>` for bold words", "Markdown, `Text` interpolation or `AttributedString`", "`Text + Text` is deprecated since iOS 26."],
        ["`onPress` on part of a text", "a Markdown link `[Track it](https://...)`", "For an action in your app, use a `Button`."],
        ["`selectable`", "`.textSelection(.enabled)`", ""],
        ["`allowFontScaling`", "automatic with text styles", ""],
        ["`maxFontSizeMultiplier`", "`.dynamicTypeSize(...DynamicTypeSize.xxxLarge)`", "Sets the largest size. Use it rarely."],
        ["`Intl.NumberFormat`, `toLocaleString`", "`Text(value, format: .currency(code: \"USD\"))`, `.percent`, `.number`", "Follows the user's region."],
        ["date libraries", "`Text(date, format: .dateTime...)`, `Text(date, style: .relative)`", "`.relative` updates on its own."],
        ["`accessibilityRole=\"header\"`", "`.accessibilityAddTraits(.isHeader)`", "VoiceOver users can jump between headers."]
      ]
    },
    { t: "warn", title: "Do not build sentences from pieces", text: "Code like `Text(\"You have \") ... Text(\"\\(count)\") ... Text(\" messages\")` in an `HStack` breaks when the text wraps, and it cannot be translated well. Write one `Text` with interpolation: `Text(\"You have \\(count) messages\")`. One `Text` wraps as one paragraph." },

    {
      t: "exercise",
      title: "A price tag",
      prompt: "Make a `PriceTag` view. Show the product name **Desk Lamp** in the headline style. Under it, on one line, show two prices in US dollars. The price `39.99` is in `.title2` bold. The old price `49.99` is in the secondary colour, with a line through it. Line the two prices up on their text baseline. Under that, show **Save 20%** in green, where 20% comes from the value `0.2` with the percent format.",
      hint: "Use `HStack(alignment: .firstTextBaseline)`, `Text(price, format: .currency(code: \"USD\"))`, `.strikethrough()`, and interpolation with a format: `Text(\"Save \\(saving, format: .percent)\")`.",
      solution: `struct PriceTag: View {
    let price = 39.99
    let oldPrice = 49.99
    let saving = 0.2

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Desk Lamp")
                .font(.headline)

            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(price, format: .currency(code: "USD"))
                    .font(.title2.bold())
                Text(oldPrice, format: .currency(code: "USD"))
                    .strikethrough()
                    .foregroundStyle(.secondary)
            }

            Text("Save \\(saving, format: .percent)")
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(.green)
        }
        .padding()
    }
}

#Preview {
    PriceTag()
}`,
      check: "ios",
      explain: "`.firstTextBaseline` lines up the bottom of the letters, so the big price and the small old price sit on the same line. The percent format turns `0.2` into `20%` for you."
    },
    {
      t: "exercise",
      title: "Fix the stars",
      prompt: "This view shows `Tap **Save** to keep your changes.` with the stars, instead of a bold **Save**. Fix it, but keep the text in the `tip` property.\n\n`struct SaveTip: View { let tip = \"Tap **Save** to keep your changes.\"; var body: some View { Text(tip) } }`",
      hint: "A `String` variable is not read as Markdown. Turn it into a `LocalizedStringKey`, or into an `AttributedString`.",
      solution: `struct SaveTip: View {
    let tip = "Tap **Save** to keep your changes."

    var body: some View {
        Text(LocalizedStringKey(tip))
    }
}

#Preview {
    SaveTip()
}`,
      check: "ios",
      explain: "`LocalizedStringKey(tip)` makes SwiftUI read the string as Markdown, as it does for a literal. `Text((try? AttributedString(markdown: tip)) ?? AttributedString(tip))` also works and does not look up a translation."
    },
    {
      t: "quiz",
      q: "Why is `.font(.body)` usually better than `.font(.system(size: 17))`?",
      options: [
        "It follows the user's text size setting (Dynamic Type)",
        "It draws faster",
        "Only `.body` works in dark mode",
        "`.system(size:)` cannot be bold"
      ],
      answer: 0,
      why: "Both are 17 points at the default size. But only the text style grows and shrinks when the user changes the text size in Settings. A fixed size stays at 17 points."
    },
    {
      t: "quiz",
      q: "What does `Text(\"\\(Text(\"Maya\").bold()) sent you a message\")` show?",
      options: [
        "**Maya** in bold, then the rest of the sentence in the normal weight",
        "The whole sentence in bold",
        "The text with the word `Text` in it",
        "A compiler error, because you must use `+`"
      ],
      answer: 0,
      why: "A `Text` inside the interpolation of another `Text` keeps its own style. This is the modern replacement for joining texts with `+`, which is deprecated since iOS 26."
    }
  ]
});

GUIDE.add({
  id: "styling",
  section: "basics",
  order: 3,
  title: "StyleSheet → modifiers",
  navTitle: "StyleSheet → modifiers",
  rn: ["StyleSheet", "backgroundColor", "borderRadius", "borderWidth", "shadowColor", "elevation", "opacity", "overflow", "expo-linear-gradient", "expo-blur", "useColorScheme"],
  swift: ["ViewModifier", "background", "overlay", "clipShape", "shadow", "Color", "LinearGradient", "Material", "colorScheme", "glassEffect"],
  summary: "SwiftUI has no `StyleSheet` and no style objects. You style a view with a chain of modifiers, and the order of that chain changes the result. This page covers colours, backgrounds, borders, shadows, gradients, materials, dark mode, Liquid Glass and reusable styles.",
  minutes: 22,
  blocks: [
    { t: "h", text: "Modifiers instead of StyleSheet" },
    { t: "p", text: "In React Native you describe the look of a view with a style object, often made with `StyleSheet.create`. The keys in that object have no order. `padding` and `backgroundColor` mean the same thing in any order.\n\nSwiftUI has no style object. You call **modifiers** one after another. Each modifier wraps the view above it in a new view, and returns that new view." },
    {
      t: "compare",
      title: "A status chip",
      rnFile: "StatusChip.tsx",
      swiftFile: "StatusChip.swift",
      rn: `import { StyleSheet, Text } from "react-native";

export function StatusChip() {
  return <Text style={styles.chip}>Shipped</Text>;
}

const styles = StyleSheet.create({
  chip: {
    fontSize: 13,
    fontWeight: "600",
    color: "#248A3D",
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "#E3F7E8",
    borderRadius: 999,
    overflow: "hidden",
  },
});`,
      swift: `import SwiftUI

struct StatusChip: View {
    var body: some View {
        Text("Shipped")
            .font(.footnote.weight(.semibold))
            .foregroundStyle(.green)
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(.green.opacity(0.15), in: .capsule)
    }
}

#Preview {
    StatusChip()
}`,
      check: "ios",
      note: "`in: .capsule` draws the background as a pill. You do not need `borderRadius: 999` or `overflow: \"hidden\"`."
    },
    { t: "rn", title: "Read a chain from top to bottom", text: "Read modifiers like steps: take the text, make it semibold and green, add padding around it, then put a green capsule **behind everything so far**. Each line works on the result of the lines above it. This is why the order matters, as the next section shows." },

    { t: "h", text: "Modifier order matters" },
    { t: "p", text: "This is the biggest difference from `StyleSheet`. Here are the same two modifiers in two orders. The red dashed line in each preview shows the final size of the view." },
    {
      t: "compare",
      title: "Padding, then background",
      rn: `<Text style={{ padding: 16, backgroundColor: "orange" }}>
  Padding, then background
</Text>`,
      swift: `        Text("Padding, then background")
            .padding(16)
            .background(.orange)`,
      check: "view"
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack"><span class="bg-orange frame-dbg" style="padding:16px">Padding, then background</span></div>`,
      caption: "The padding is added first, so the orange background fills it. This is React Native's `padding`."
    },
    {
      t: "compare",
      title: "Background, then padding",
      rn: `<Text style={{ margin: 16, backgroundColor: "orange" }}>
  Background, then padding
</Text>`,
      swift: `        Text("Background, then padding")
            .background(.orange)
            .padding(16)`,
      check: "view"
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack"><span class="frame-dbg" style="padding:16px"><span class="bg-orange">Background, then padding</span></span></div>`,
      caption: "The orange is drawn first, behind the text only. The padding comes after it, outside the colour. This is React Native's `margin`."
    },
    { t: "p", text: "The same rule explains many other results:" },
    {
      t: "list",
      items: [
        "`.frame(width: 200).background(.blue)` is 200 points of blue. `.background(.blue).frame(width: 200)` is blue only behind the content, inside an invisible 200-point frame.",
        "`.padding().border(.red)` draws the border outside the padding. `.border(.red).padding()` draws it tight around the content.",
        "`.clipShape(.circle).shadow(radius: 4)` gives a round shadow. `.shadow(radius: 4).clipShape(.circle)` cuts the shadow away.",
        "`.offset(x: 20)` after `.background` moves the view and its background together. Before `.background`, it moves only the content, and the background stays in place."
      ]
    },

    { t: "h", text: "Colours" },
    { t: "p", text: "In React Native a colour is a string: `\"#1E66F5\"`, `\"tomato\"` or `\"rgba(0,0,0,0.5)\"`. In SwiftUI a colour is a `Color` value. There are four common ways to get one:" },
    {
      t: "list",
      items: [
        "**System colours** like `.blue`, `.red`, `.green`, `.orange`, `.teal` and `.indigo`. These are the iOS system colours, and each one has a light and a dark version.",
        "**Semantic colours** describe a job, not a hue. `.primary` is for main text, `.secondary` for less important text. In a `.foregroundStyle` you can also use `.tertiary`. `.background` is the screen's background colour. They all adapt to dark mode.",
        "**Colours from numbers**: `Color(red: 0.12, green: 0.40, blue: 0.96)`. The values go from 0 to 1, not from 0 to 255. Add `opacity:` for transparency, or call `.opacity(0.5)` on any colour.",
        "**Asset colours**: in `Assets.xcassets`, add a *Color Set* named `BrandBlue`, with a light and a dark version. Then write `Color(\"BrandBlue\")`. Xcode also creates a typed name for it, so `Color(.brandBlue)` works and catches typos."
      ]
    },
    {
      t: "compare",
      title: "Colour strings → Color",
      rnFile: "Colours.tsx",
      swiftFile: "Colours.swift",
      rn: `<View style={{ gap: 12 }}>
  {/* a fixed colour */}
  <View style={{ height: 44, backgroundColor: "#007AFF" }} />

  {/* grey text */}
  <Text style={{ color: "#8E8E93" }}>Last updated today</Text>

  {/* a transparent colour */}
  <View style={{ height: 44, backgroundColor: "rgba(30, 102, 245, 0.15)" }} />

  {/* a brand colour from your theme file */}
  <View style={{ height: 44, backgroundColor: theme.brandBlue }} />
</View>`,
      swift: `        VStack(spacing: 12) {
            // a system colour, with a light and a dark version
            Color.blue
                .frame(height: 44)

            // a semantic colour for less important text
            Text("Last updated today")
                .foregroundStyle(.secondary)

            // from numbers between 0 and 1, with opacity
            Color(red: 0.12, green: 0.40, blue: 0.96, opacity: 0.15)
                .frame(height: 44)

            // a Color Set from Assets.xcassets
            Color("BrandBlue")
                .frame(height: 44)
        }`,
      check: "view",
      note: "A `Color` is also a view. It fills all the space it is offered, so `Color.blue.frame(height: 44)` is a full-width blue bar."
    },
    { t: "p", text: "SwiftUI has no hex colour initialiser. If your design uses hex values, you can add one with an **extension**. An extension adds new methods or initialisers to a type that already exists. Prefer asset colours for your main palette, because they have a dark version." },
    {
      t: "code",
      file: "Color+Hex.swift",
      check: "ios",
      code: `import SwiftUI

extension Color {
    // Color(hex: 0x1E66F5)
    init(hex: UInt32, opacity: Double = 1) {
        let red = Double((hex >> 16) & 0xFF) / 255
        let green = Double((hex >> 8) & 0xFF) / 255
        let blue = Double(hex & 0xFF) / 255
        self.init(red: red, green: green, blue: blue, opacity: opacity)
    }
}

struct BrandBar: View {
    var body: some View {
        Color(hex: 0x1E66F5)
            .frame(height: 44)
    }
}

#Preview {
    BrandBar()
}`,
      note: "`0x1E66F5` is a number written in hexadecimal. The code takes out the red, green and blue parts with bit shifts and divides each by 255."
    },

    { t: "h", text: "Backgrounds, borders, corners and shadows" },
    { t: "p", text: "These are the modifiers for the box around a view:" },
    {
      t: "list",
      items: [
        "`.background(.blue, in: .rect(cornerRadius: 12))` fills a shape behind the view. Other shapes are `.capsule`, `.circle`, `.ellipse` and `.rect` (square corners).",
        "`.clipShape(.rect(cornerRadius: 12))` cuts the view and **everything inside it** to the shape. This is `borderRadius` with `overflow: \"hidden\"`. Use it for images.",
        "A border with round corners is a shape in an overlay: `.overlay { RoundedRectangle(cornerRadius: 12).strokeBorder(.gray, lineWidth: 1) }`. `.strokeBorder` keeps the line inside the shape. `.stroke` centres it on the edge.",
        "`.border(.gray, width: 1)` exists, but it only draws square corners.",
        "`.shadow(color: .black.opacity(0.1), radius: 8, x: 0, y: 4)` is one modifier for what React Native splits into `shadowColor`, `shadowOpacity`, `shadowRadius` and `shadowOffset`. There is no `elevation`, because that is an Android idea.",
        "`.opacity(0.5)` works like the `opacity` style."
      ]
    },
    {
      t: "compare",
      title: "A card with a border and a shadow",
      rnFile: "ReportCard.tsx",
      swiftFile: "ReportCard.swift",
      rn: `export function ReportCard() {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Weekly report</Text>
      <Text style={styles.body}>Sales are up 12% from last week.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 16,
    padding: 16,
    gap: 4,
    backgroundColor: "white",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    // iOS
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    // Android
    elevation: 3,
  },
  title: { fontSize: 17, fontWeight: "600" },
  body: { fontSize: 15, color: "#8E8E93" },
});`,
      swift: `import SwiftUI

struct ReportCard: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Weekly report")
                .font(.headline)
            Text("Sales are up 12% from last week.")
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.background, in: .rect(cornerRadius: 16))
        .overlay {
            RoundedRectangle(cornerRadius: 16)
                .strokeBorder(.black.opacity(0.08), lineWidth: 1)
        }
        .shadow(color: .black.opacity(0.08), radius: 12, x: 0, y: 4)
        .padding()
    }
}

#Preview {
    ReportCard()
}`,
      check: "ios",
      note: "`.background(.background, ...)` uses the screen's background colour: white in light mode and black in dark mode. The `.frame(maxWidth: .infinity)` makes the card full width, as a `View` is in React Native."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="ios-card" style="border:1px solid rgba(0,0,0,.08);border-radius:16px;box-shadow:0 4px 12px rgba(0,0,0,.08)">
  <div class="vstack leading" style="--gap:4px">
    <span class="t-headline">Weekly report</span>
    <span class="t-subheadline secondary">Sales are up 12% from last week.</span>
  </div>
</div>`,
      caption: "The card from the code: a thin border on top of the background, and a soft shadow under it."
    },
    { t: "tip", title: "Different corners", text: "For a different radius on each corner, use `.rect(topLeadingRadius: 16, bottomLeadingRadius: 0, bottomTrailingRadius: 0, topTrailingRadius: 16)`. This replaces `borderTopLeftRadius` and the other corner styles." },

    { t: "h", text: "Gradients, materials and Liquid Glass" },
    { t: "p", text: "In Expo you add `expo-linear-gradient` for gradients and `expo-blur` for a frosted glass look. In SwiftUI both are built in:" },
    {
      t: "list",
      items: [
        "`LinearGradient(colors:startPoint:endPoint:)` is a view, like `<LinearGradient>`. `startPoint: .topLeading` is `start={{ x: 0, y: 0 }}`. There are also `RadialGradient` and `AngularGradient`.",
        "`.blue.gradient` is a soft gradient made from one colour. It is a quick way to make a flat colour look less flat: `.background(.blue.gradient)`.",
        "A **material** is a blurred, see-through background, like `BlurView`. From thin to thick: `.ultraThinMaterial`, `.thinMaterial`, `.regularMaterial`, `.thickMaterial` and `.ultraThickMaterial`. They adapt to dark mode."
      ]
    },
    {
      t: "compare",
      title: "expo-linear-gradient and expo-blur",
      rnFile: "TripHeader.tsx",
      swiftFile: "TripHeader.swift",
      rn: `import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

export function TripHeader() {
  return (
    <LinearGradient
      colors={["#FF9500", "#FF2D55"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.header}
    >
      <BlurView intensity={40} tint="light" style={styles.caption}>
        <Text style={styles.city}>Lisbon</Text>
        <Text style={styles.dates}>3 nights, 12 to 15 March</Text>
      </BlurView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { height: 220, margin: 16, borderRadius: 24, overflow: "hidden", justifyContent: "flex-end" },
  caption: { alignSelf: "flex-start", margin: 16, padding: 12, borderRadius: 14, overflow: "hidden" },
  city: { fontSize: 22, fontWeight: "700" },
  dates: { fontSize: 15 },
});`,
      swift: `import SwiftUI

struct TripHeader: View {
    var body: some View {
        ZStack(alignment: .bottomLeading) {
            LinearGradient(
                colors: [.orange, .pink],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )

            VStack(alignment: .leading, spacing: 2) {
                Text("Lisbon")
                    .font(.title2.bold())
                Text("3 nights, 12 to 15 March")
                    .font(.subheadline)
            }
            .padding(12)
            .background(.ultraThinMaterial, in: .rect(cornerRadius: 14))
            .padding(16)
        }
        .frame(height: 220)
        .clipShape(.rect(cornerRadius: 24))
        .padding()
    }
}

#Preview {
    TripHeader()
}`,
      check: "ios",
      note: "A gradient fills all the space it is offered, like a `Color`. The `.frame(height: 220)` on the `ZStack` sets the height, and the width comes from the screen."
    },
    { t: "p", text: "**Liquid Glass** is the new look of iOS 26. It is a clear, shiny material that bends the light behind it. Tab bars, toolbars and sheets use it on their own. You can give your own views the same look with `.glassEffect()`. It needs **iOS 26 or later**. In an Expo app, the `expo-glass-effect` package wraps the same effect." },
    {
      t: "code",
      file: "TripHeader+Glass.swift",
      check: "ios",
      code: `import SwiftUI

struct TripHeader: View {
    var body: some View {
        ZStack(alignment: .bottomLeading) {
            LinearGradient(colors: [.orange, .pink], startPoint: .topLeading, endPoint: .bottomTrailing)

            VStack(alignment: .leading, spacing: 2) {
                Text("Lisbon")
                    .font(.title2.bold())
                Text("3 nights, 12 to 15 March")
                    .font(.subheadline)
            }
            .padding(12)
            .background(.ultraThinMaterial, in: .rect(cornerRadius: 14))
            .padding(16)
        }
        .frame(height: 220)
        .overlay(alignment: .topTrailing) {
            Label("21°", systemImage: "sun.max")
                .font(.headline)
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
                .glassEffect()          // iOS 26 and later
                .padding(16)
        }
        .clipShape(.rect(cornerRadius: 24))
        .padding()
    }
}

// If your app also runs on iOS 18 or older, check the version first.
extension View {
    @ViewBuilder
    func glassOrMaterial() -> some View {
        if #available(iOS 26, *) {
            glassEffect()
        } else {
            background(.ultraThinMaterial, in: .capsule)
        }
    }
}

#Preview {
    TripHeader()
}`,
      note: "`.glassEffect()` uses a capsule shape by default. You can change the shape and add a tint: `.glassEffect(.regular.tint(.orange).interactive(), in: .rect(cornerRadius: 16))`. `.interactive()` makes the glass react when the user touches it."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="ios-img" style="--img:linear-gradient(135deg, var(--ios-orange), var(--ios-pink));height:220px;border-radius:24px;place-items:stretch;color:var(--ios-label)">
  <div style="grid-area:1/1;align-self:end;justify-self:start;margin:16px;padding:12px;border-radius:14px;background:var(--ios-glass);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)">
    <div class="t-title2 bold">Lisbon</div>
    <div class="t-subheadline">3 nights, 12 to 15 March</div>
  </div>
  <span class="ios-btn glass" style="grid-area:1/1;align-self:start;justify-self:end;margin:16px;font-weight:600"><i class="sym" data-s="sun.max"></i>21°</span>
</div>`,
      caption: "The header with the glass chip from the second block. The caption sits on a material, and the temperature sits on Liquid Glass."
    },
    { t: "warn", title: "Do not put glass on everything", text: "Apple's design guidance uses Liquid Glass for controls that float above the content, like toolbars, buttons and small chips. Do not use it for the main content, such as a list of cards. Too much glass makes a screen hard to read." },

    { t: "h", text: "Dark mode" },
    { t: "p", text: "In React Native, `useColorScheme()` returns `\"light\"` or `\"dark\"`, and you pick each colour yourself. In Expo you also set `\"userInterfaceStyle\": \"automatic\"` in app.json, or the app stays light.\n\nIn a SwiftUI app, dark mode is on by default. System colours, semantic colours, materials and asset colours all switch on their own. So most of the time you write **no dark mode code at all**. When you do need to know the mode, read it from the environment with `@Environment(\\.colorScheme)`." },
    {
      t: "compare",
      title: "useColorScheme → @Environment(\\.colorScheme)",
      rnFile: "Logo.tsx",
      swiftFile: "Logo.swift",
      rn: `import { Image, useColorScheme } from "react-native";

export function Logo() {
  const scheme = useColorScheme();

  return (
    <Image
      source={
        scheme === "dark"
          ? require("./logo-white.png")
          : require("./logo-black.png")
      }
      style={{ width: 120, height: 40 }}
      resizeMode="contain"
    />
  );
}`,
      swift: `import SwiftUI

struct Logo: View {
    @Environment(\\.colorScheme) private var colorScheme

    var body: some View {
        Image(colorScheme == .dark ? "logo-white" : "logo-black")
            .resizable()
            .scaledToFit()
            .frame(width: 120, height: 40)
    }
}

#Preview("Light") {
    Logo()
}

#Preview("Dark") {
    Logo()
        .preferredColorScheme(.dark)
}`,
      check: "ios",
      note: "You often do not need this. An image or a colour in the asset catalog can have a **Dark** version (set *Appearances* to *Any, Dark* in the inspector). iOS then picks the right one, with no code."
    },
    { t: "tip", title: "Force a mode", text: "`.preferredColorScheme(.dark)` on a view forces dark mode for the whole window or sheet that the view is in. This is how a reading app could offer its own dark mode switch. Two named `#Preview` blocks let you see light and dark side by side in Xcode." },

    { t: "h", text: "Reusable styles and theme colours" },
    { t: "p", text: "In React Native you share styles with a theme file: `StyleSheet.create` objects, or a style you spread with `...cardStyle`. In SwiftUI you write a **ViewModifier**. A view modifier is a type with one method, `body(content:)`, that takes a view and returns the styled view. Then you add a small extension on `View`, so you can write `.cardStyle()` like any built-in modifier." },
    {
      t: "compare",
      title: "Shared styles → ViewModifier",
      rnFile: "theme.ts",
      swiftFile: "Theme.swift",
      rn: `// theme.ts
export const colors = {
  brand: "#1E66F5",
  surface: "#FFFFFF",
};

export const shared = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
});

// Reports.tsx
<View style={{ padding: 16, gap: 12 }}>
  <View style={shared.card}>
    <Text style={{ color: colors.brand }}>Weekly report</Text>
  </View>
  <View style={[shared.card, { opacity: 0.6 }]}>
    <Text>Monthly report</Text>
  </View>
</View>`,
      swift: `import SwiftUI

// Theme colours. Write .brand anywhere a colour or style is expected.
extension ShapeStyle where Self == Color {
    static var brand: Color { Color(red: 0.12, green: 0.40, blue: 0.96) }
}

// A reusable style
struct CardStyle: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(.background, in: .rect(cornerRadius: 16))
            .shadow(color: .black.opacity(0.08), radius: 12, x: 0, y: 4)
    }
}

extension View {
    func cardStyle() -> some View {
        modifier(CardStyle())
    }
}

// Usage
struct ReportsView: View {
    var body: some View {
        VStack(spacing: 12) {
            Text("Weekly report")
                .foregroundStyle(.brand)
                .cardStyle()

            Text("Monthly report")
                .cardStyle()
                .opacity(0.6)
        }
        .padding()
    }
}

#Preview {
    ReportsView()
}`,
      check: "ios",
      note: "`[shared.card, { opacity: 0.6 }]` becomes `.cardStyle().opacity(0.6)`. You add more modifiers after your own one, as with any chain."
    },
    { t: "p", text: "Why `extension ShapeStyle where Self == Color` and not `extension Color`? Modifiers like `.foregroundStyle` and `.background` accept any **shape style**: a colour, a gradient or a material. When you write `.brand` with a dot, Swift looks for `brand` on the shape style type, not on `Color`. So a colour added only to `Color` does not compile there:" },
    {
      t: "code",
      check: "error",
      expect: "has no member 'brand'",
      code: `import SwiftUI

extension Color {
    static let brand = Color(red: 0.12, green: 0.40, blue: 0.96)
}

struct Title: View {
    var body: some View {
        Text("Hello")
            .foregroundStyle(.brand)
    }
}`,
      note: "The error is *Type 'ShapeStyle' has no member 'brand'*. Fix it in one of two ways: write `Color.brand` in full, or define the colour in `extension ShapeStyle where Self == Color` as in the theme file above. `Color.brand` still works with the second way."
    },

    { t: "h", text: "StyleSheet to SwiftUI, prop by prop" },
    {
      t: "map",
      rows: [
        ["`style={styles.card}`", "a chain of modifiers", "The order of the chain matters."],
        ["shared `StyleSheet.create` objects", "a `ViewModifier` plus `extension View { func cardStyle() }`", ""],
        ["`style={[a, b]}`", "more modifiers after your own one", "`.cardStyle().opacity(0.6)`"],
        ["`backgroundColor`", "`.background(.blue)`", "With corners: `.background(.blue, in: .rect(cornerRadius: 12))`."],
        ["`borderRadius` on a box", "`in: .rect(cornerRadius:)` on the background", ""],
        ["`borderRadius` + `overflow: \"hidden\"`", "`.clipShape(.rect(cornerRadius: 12))`", "Cuts the content too. Use it for images."],
        ["`borderRadius: 999`", "`.capsule`", ""],
        ["`borderTopLeftRadius` and friends", "`.rect(topLeadingRadius:bottomLeadingRadius:bottomTrailingRadius:topTrailingRadius:)`", ""],
        ["`borderWidth` + `borderColor`", "`.overlay { RoundedRectangle(cornerRadius: 12).strokeBorder(.gray, lineWidth: 1) }`", "`.border(.gray, width: 1)` for square corners."],
        ["`borderStyle: \"dashed\"`", "`.strokeBorder(.gray, style: StrokeStyle(lineWidth: 1, dash: [4]))`", ""],
        ["`shadowColor`, `shadowOpacity`, `shadowRadius`, `shadowOffset`", "`.shadow(color: .black.opacity(0.1), radius: 8, x: 0, y: 4)`", "One modifier."],
        ["`elevation`", "none", "An Android idea. Use `.shadow`."],
        ["`opacity`", "`.opacity(0.5)`", ""],
        ["`overflow: \"hidden\"`", "`.clipped()`", "SwiftUI does not clip by default."],
        ["`transform: [{ scale: 1.1 }]`", "`.scaleEffect(1.1)`", "Like `transform`, it does not change the layout."],
        ["`transform: [{ rotate: \"45deg\" }]`", "`.rotationEffect(.degrees(45))`", ""],
        ["`\"#1E66F5\"`", "`Color(\"BrandBlue\")` from the asset catalog", "Or `Color(red:green:blue:)`, or a hex extension."],
        ["`\"rgba(0,0,0,0.5)\"`", "`.black.opacity(0.5)`", ""],
        ["`PlatformColor(\"systemBlue\")`", "`.blue`", "System colours are the default in SwiftUI."],
        ["grey text `#8E8E93`", "`.foregroundStyle(.secondary)`", "Adapts to dark mode."],
        ["`useColorScheme()`", "`@Environment(\\.colorScheme) private var colorScheme`", "Rarely needed."],
        ["`\"userInterfaceStyle\": \"automatic\"`", "nothing: dark mode is on by default", "`.preferredColorScheme(.dark)` to force it."],
        ["`expo-linear-gradient`", "`LinearGradient(colors:startPoint:endPoint:)`", "Or `.blue.gradient`."],
        ["`expo-blur` `BlurView`", "`.background(.ultraThinMaterial)`", "Five thicknesses."],
        ["`expo-glass-effect`", "`.glassEffect()`", "iOS 26 and later."],
        ["`tintColor`", "`.tint(.orange)`", "Sets the accent colour for controls inside."]
      ]
    },
    { t: "warn", title: "Do not hard-code white and black", text: "`.background(.white)` and `.foregroundStyle(.black)` look right in light mode and wrong in dark mode: you get black text on a black screen, or a bright white box. Use `.background(.background)`, `.foregroundStyle(.primary)` and `.secondary`, or asset colours with a dark version. Then switch your preview to dark mode to check." },

    {
      t: "exercise",
      title: "A coupon badge",
      prompt: "Make a `CouponBadge` view that shows the text **SAVE20**. Use the headline font with the monospaced design (`.fontDesign(.monospaced)`) and orange text. Add 12 points of horizontal padding and 8 points of vertical padding. Behind it, draw orange at 12% opacity in a rounded rectangle with a radius of 10. On top, draw a dashed orange border, 2 points wide, with dashes of 6 points and gaps of 4 points.",
      hint: "The background goes **after** the padding. For the border, use `.overlay { RoundedRectangle(cornerRadius: 10).strokeBorder(.orange, style: StrokeStyle(lineWidth: 2, dash: [6, 4])) }`.",
      solution: `struct CouponBadge: View {
    var body: some View {
        Text("SAVE20")
            .font(.headline)
            .fontDesign(.monospaced)
            .foregroundStyle(.orange)
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
            .background(.orange.opacity(0.12), in: .rect(cornerRadius: 10))
            .overlay {
                RoundedRectangle(cornerRadius: 10)
                    .strokeBorder(.orange, style: StrokeStyle(lineWidth: 2, dash: [6, 4]))
            }
    }
}

#Preview {
    CouponBadge()
}`,
      check: "ios",
      explain: "`dash: [6, 4]` means 6 points of line, then 4 points of gap, again and again. This is `borderStyle: \"dashed\"` with control over the size of the dashes."
    },
    {
      t: "exercise",
      title: "Your own pill style",
      prompt: "Turn the status chip from the top of this page into a reusable style. Write a `ViewModifier` called `PillStyle` with a `color: Color` property, and an extension so you can write `.pill(.green)`. Then make an `OrderStatuses` view with an `HStack` of two pills: **Shipped** in green and **Late** in red.",
      hint: "Inside `body(content:)`, use `color` for the text and `color.opacity(0.15)` for the capsule. The extension is `func pill(_ color: Color) -> some View { modifier(PillStyle(color: color)) }`.",
      solution: `struct PillStyle: ViewModifier {
    let color: Color

    func body(content: Content) -> some View {
        content
            .font(.footnote.weight(.semibold))
            .foregroundStyle(color)
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(color.opacity(0.15), in: .capsule)
    }
}

extension View {
    func pill(_ color: Color) -> some View {
        modifier(PillStyle(color: color))
    }
}

struct OrderStatuses: View {
    var body: some View {
        HStack {
            Text("Shipped").pill(.green)
            Text("Late").pill(.red)
        }
    }
}

#Preview {
    OrderStatuses()
}`,
      check: "ios",
      explain: "A view modifier can have properties, like a component has props. This is the SwiftUI version of a style function such as `pill(color)` that returns a style object."
    },
    {
      t: "quiz",
      q: "What does `Text(\"Hi\").background(.yellow).padding(20)` draw?",
      options: [
        "Yellow only behind the word, with 20 points of empty space around it",
        "A yellow box 20 points bigger than the word on each side",
        "The same as `.padding(20).background(.yellow)`",
        "Nothing yellow, because the padding covers it"
      ],
      answer: 0,
      why: "The background is added first, so it covers only the text. The padding then wraps everything, outside the yellow. It works like `margin: 20`."
    },
    {
      t: "quiz",
      q: "You need a 1-point grey border on a card with 12-point round corners. Which code is right?",
      options: [
        "`.border(.gray, width: 1)` and then `.clipShape(.rect(cornerRadius: 12))`",
        "`.overlay { RoundedRectangle(cornerRadius: 12).strokeBorder(.gray, lineWidth: 1) }`",
        "`.borderRadius(12).borderWidth(1)`",
        "`.shadow(color: .gray, radius: 1)`"
      ],
      answer: 1,
      why: "A rounded border is a rounded shape drawn on top of the view. `.border` draws square corners, and clipping it afterwards cuts the corners of the line. SwiftUI has no `borderRadius` modifier."
    }
  ]
});

GUIDE.add({
  id: "images",
  section: "basics",
  order: 4,
  title: "Images & icons",
  navTitle: "Images & icons",
  rn: ["Image", "require", "resizeMode", "expo-image", "ImageBackground", "@expo/vector-icons", "accessibilityLabel"],
  swift: ["Image", "resizable", "scaledToFit", "scaledToFill", "clipped", "AsyncImage", "SF Symbols", "symbolRenderingMode", "symbolEffect"],
  summary: "Local images move from `require()` to the Xcode asset catalog, remote images use `AsyncImage`, and icon fonts are replaced by SF Symbols. This page also shows how to fill a box with a photo without breaking the layout, and how to make images work with VoiceOver.",
  minutes: 22,
  blocks: [
    { t: "h", text: "Images from the asset catalog" },
    { t: "p", text: "In React Native you load a local image with `require(\"./logo.png\")`, and you add `@2x` and `@3x` files for sharp screens.\n\nIn an iOS app, local images live in the **asset catalog**, the `Assets.xcassets` folder in Xcode. Drag a PNG, JPEG, PDF or SVG file into it. Xcode makes an *Image Set* with slots for 1x, 2x and 3x, which replace the `@2x` and `@3x` file names. For a PDF or SVG, choose *Single Scale* in the inspector, and one file works for every screen. Then you load the image by its name, with no file extension: `Image(\"logo\")`." },
    {
      t: "compare",
      title: "A logo and an illustration",
      rnFile: "WelcomeHeader.tsx",
      swiftFile: "WelcomeHeader.swift",
      rn: `import { Image, View } from "react-native";

export function WelcomeHeader() {
  return (
    <View style={{ alignItems: "center", gap: 24 }}>
      {/* natural size */}
      <Image source={require("../assets/logo.png")} />

      {/* a fixed box, the image fits inside it */}
      <Image
        source={require("../assets/welcome-illustration.png")}
        style={{ width: 240, height: 180 }}
        resizeMode="contain"
      />
    </View>
  );
}`,
      swift: `import SwiftUI

struct WelcomeHeader: View {
    var body: some View {
        VStack(spacing: 24) {
            // natural size: the image's own size in points
            Image("logo")

            // a fixed box, the image fits inside it
            Image("welcome-illustration")
                .resizable()
                .scaledToFit()
                .frame(width: 240, height: 180)
        }
    }
}

#Preview {
    WelcomeHeader()
}`,
      check: "ios",
      note: "Xcode also makes a typed name for each image, so `Image(.logo)` works too. With the typed name, a typo is a compiler error instead of an empty space at run time."
    },
    { t: "rn", title: "Nothing happens without .resizable()", text: "An `Image` in SwiftUI always draws at its natural size, unless you call `.resizable()` first. `Image(\"photo\").frame(width: 100, height: 100)` does **not** shrink the photo. The frame only reserves 100 by 100 points, and the full-size photo draws over everything around it.\n\n`.resizable()` is a method of `Image` only. It returns an `Image`, while most modifiers return a general view. So it must come **first** in the chain, right after `Image(...)`." },

    { t: "h", text: "resizeMode → fit, fill and clipped" },
    { t: "p", text: "React Native's `resizeMode` (or `contentFit` in expo-image) becomes a **content mode**:" },
    {
      t: "list",
      items: [
        "`resizeMode=\"contain\"` is `.scaledToFit()`. The whole image is visible, and there may be empty space at two sides.",
        "`resizeMode=\"cover\"` is `.scaledToFill()`. The image covers the box and keeps its shape, so some of it is outside the box. Add `.clipped()` or `.clipShape(...)` to cut that part away. React Native clips for you; SwiftUI does not.",
        "`resizeMode=\"stretch\"` is `.resizable()` alone. The image takes the exact size of the box and can look squashed.",
        "`resizeMode=\"center\"` is an image without `.resizable()`. It keeps its natural size.",
        "`resizeMode=\"repeat\"` is `.resizable(resizingMode: .tile)`."
      ]
    },
    {
      t: "compare",
      title: "contain, cover and stretch",
      rnFile: "ContentModes.tsx",
      swiftFile: "ContentModes.swift",
      rn: `<View style={{ flexDirection: "row", gap: 24 }}>
  <Image source={beach} style={styles.box} resizeMode="contain" />
  <Image source={beach} style={styles.box} resizeMode="cover" />
  <Image source={beach} style={styles.box} resizeMode="stretch" />
</View>

// box: { width: 80, height: 80 }`,
      swift: `        HStack(spacing: 24) {
            // contain
            Image("beach")
                .resizable()
                .scaledToFit()
                .frame(width: 80, height: 80)

            // cover
            Image("beach")
                .resizable()
                .scaledToFill()
                .frame(width: 80, height: 80)
                .clipped()

            // stretch
            Image("beach")
                .resizable()
                .frame(width: 80, height: 80)
        }`,
      check: "view"
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="hstack" style="--gap:24px;justify-content:center">
  <div class="frame-dbg" style="width:80px;height:80px;display:grid;place-items:center;flex:none"><div class="ios-img img-sky mountains wide r0" style="width:80px;min-height:0"></div></div>
  <div class="frame-dbg" style="width:80px;height:80px;display:grid;place-items:center;overflow:hidden;flex:none"><div class="ios-img img-sky mountains r0" style="width:142px;height:80px"></div></div>
  <div class="frame-dbg" style="width:80px;height:80px;flex:none"><div class="ios-img img-sky mountains r0" style="width:80px;height:80px"></div></div>
</div>`,
      caption: "A wide beach photo in three 80 by 80 boxes (the red dashed lines). From left: fit, fill with `.clipped()`, and stretch. The stretched mountains look taller and thinner."
    },
    { t: "p", text: "The most common need is a photo that fills a full-width box, like a card cover. Build the **box** first, then draw the image in an overlay of the box:" },
    {
      t: "code",
      file: "Hero.swift",
      check: "ios",
      code: `import SwiftUI

struct Hero: View {
    var body: some View {
        Color.clear
            .frame(height: 200)            // the box: full width, 200 high
            .overlay {
                Image("mountains")
                    .resizable()
                    .scaledToFill()        // cover the box, keep the shape
            }
            .clipShape(.rect(cornerRadius: 16))
            .padding()
    }
}

#Preview {
    Hero()
}`,
      note: "`Color.clear` is an invisible view that takes all the width it is offered. For a box with a fixed shape instead of a fixed height, use `Color.clear.aspectRatio(16 / 9, contentMode: .fit)`."
    },
    { t: "warn", title: "scaledToFill can make the layout too wide", text: "This code looks right, but it has a problem: `Image(\"panorama\").resizable().scaledToFill().frame(height: 200).clipped()`.\n\nSay the screen offers 358 points of width, and the photo is three times wider than it is high. To fill 200 points of height, `.scaledToFill()` makes the image 600 points wide. The frame only sets the height, so it takes the 600-point width of the image. `.clipped()` hides the extra pixels, but the layout still uses 600 points, and your screen is suddenly wider than the phone. With the box first, as above, the layout uses the size of the box, and the image cannot change it." },

    { t: "h", text: "Images from the internet: AsyncImage" },
    { t: "p", text: "In React Native you pass `source={{ uri }}` to `Image`, or you use expo-image for placeholders, transitions and caching. SwiftUI has `AsyncImage`. It downloads the image and gives you a **phase**: the state of the download. You decide what to draw for each phase." },
    {
      t: "compare",
      title: "expo-image → AsyncImage",
      rnFile: "Cover.tsx",
      swiftFile: "Cover.swift",
      rn: `import { Image } from "expo-image";

export function Cover({ url, blurhash }: { url: string; blurhash: string }) {
  return (
    <Image
      source={{ uri: url }}
      placeholder={{ blurhash }}
      contentFit="cover"
      transition={200}
      onError={() => console.log("Could not load", url)}
      style={{ width: "100%", height: 200, borderRadius: 16 }}
    />
  );
}`,
      swift: `import SwiftUI

struct Cover: View {
    let url: URL?

    var body: some View {
        Color.gray.opacity(0.15)
            .frame(height: 200)
            .overlay {
                AsyncImage(url: url, transaction: Transaction(animation: .easeIn(duration: 0.2))) { phase in
                    switch phase {
                    case .empty:
                        ProgressView()
                    case .success(let image):
                        image
                            .resizable()
                            .scaledToFill()
                    case .failure:
                        Image(systemName: "photo")
                            .font(.largeTitle)
                            .foregroundStyle(.secondary)
                    @unknown default:
                        EmptyView()
                    }
                }
            }
            .clipShape(.rect(cornerRadius: 16))
    }
}

#Preview {
    Cover(url: URL(string: "https://example.com/cover.jpg"))
}`,
      check: "ios",
      note: "`.empty` means \"still loading\". `.failure` is like `onError`. `@unknown default` handles phases that a future iOS version may add. The `transaction` fades the image in, like `transition={200}`."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack stretch" style="--gap:16px">
  <div class="ios-seg" data-bind="phase"><button aria-pressed="true">Loading</button><button>Loaded</button><button>Failed</button></div>
  <div data-case="phase:Loading"><div class="zstack bg-fill" style="height:200px;border-radius:16px"><span class="ios-progress"></span></div></div>
  <div data-case="phase:Loaded" hidden><div class="ios-img img-ocean mountains" style="height:200px;border-radius:16px"></div></div>
  <div data-case="phase:Failed" hidden><div class="zstack bg-fill" style="height:200px;border-radius:16px"><i class="sym secondary" data-s="photo" style="font-size:34px"></i></div></div>
</div>`,
      caption: "The segmented control is only on this page, not in the code. Tap it to see what each `case` of the `switch` draws."
    },
    { t: "p", text: "When you only need a placeholder, there is a shorter form: `AsyncImage(url: url) { image in image.resizable().scaledToFill() } placeholder: { ProgressView() }`. The placeholder shows while the image loads, and also when it fails." },
    { t: "tip", title: "About caching", text: "`AsyncImage` has no image cache of its own. It downloads with the system's shared URL session, so only normal HTTP caching applies, and the default cache is small. In a long list, an image can download again when it scrolls back into view. For a feed full of photos, use an image library from Swift Package Manager. Choose one with its own memory and disk cache, the same way you use expo-image in React Native." },

    { t: "h", text: "SF Symbols instead of icon fonts" },
    { t: "p", text: "Expo apps often use `@expo/vector-icons`, which draws icons from fonts like Ionicons. iOS has its own icon set, **SF Symbols**: thousands of icons made to match the system font. You show one with `Image(systemName:)`. To browse them and copy their names, download the free SF Symbols app from Apple's developer website." },
    {
      t: "compare",
      title: "Ionicons → SF Symbols",
      rnFile: "Icons.tsx",
      swiftFile: "Icons.swift",
      rn: `import { Ionicons } from "@expo/vector-icons";

<View style={{ flexDirection: "row", gap: 20 }}>
  <Ionicons name="heart" size={28} color="#FF2D55" />
  <Ionicons name="star" size={28} color="#FFCC00" />
  <Ionicons name="cloud-outline" size={28} color="#007AFF" />
  <Ionicons name="checkmark-circle" size={28} color="#34C759" />
</View>`,
      swift: `        HStack(spacing: 20) {
            Image(systemName: "heart.fill")
                .foregroundStyle(.pink)
            Image(systemName: "star.fill")
                .foregroundStyle(.yellow)
            Image(systemName: "cloud")
                .foregroundStyle(.blue)
            Image(systemName: "checkmark.circle.fill")
                .foregroundStyle(.green)
        }
        .font(.title)`,
      check: "view",
      note: "A symbol is sized by the **font**, not by a `size` prop. `.font(.title)` on the `HStack` sizes all four icons, and they grow with Dynamic Type like text."
    },
    {
      t: "list",
      items: [
        "**Size**: `.font(.title2)` sets the size. `.imageScale(.large)` makes a symbol a little bigger than the text next to it, and `.small` a little smaller.",
        "**Weight**: `.fontWeight(.semibold)` makes the lines thicker, to match bold text next to it.",
        "**Variants**: many symbols come in versions like `heart.fill`, `bell.slash` or `plus.circle`. `.symbolVariant(.fill)` picks the filled version of every symbol inside a view. Tab bars do this for you.",
        "**Variable value**: `Image(systemName: \"wifi\", variableValue: 0.5)` fills part of some symbols, like a signal meter."
      ]
    },
    { t: "p", text: "Many symbols have several layers, like the cloud, the sun and the rain in `cloud.sun.rain.fill`. The **rendering mode** decides how the layers are coloured:" },
    {
      t: "code",
      file: "RenderingModes.swift",
      check: "view",
      code: `        HStack(spacing: 24) {
            // monochrome (the default): every layer in one colour
            Image(systemName: "cloud.sun.rain.fill")

            // hierarchical: one colour, with lighter layers behind
            Image(systemName: "cloud.sun.rain.fill")
                .symbolRenderingMode(.hierarchical)
                .foregroundStyle(.blue)

            // palette: you choose a colour for each layer
            Image(systemName: "cloud.sun.rain.fill")
                .symbolRenderingMode(.palette)
                .foregroundStyle(.gray, .yellow, .blue)

            // multicolor: the symbol's own colours
            Image(systemName: "cloud.sun.rain.fill")
                .symbolRenderingMode(.multicolor)
        }
        .font(.largeTitle)`
    },
    { t: "p", text: "Since iOS 17, symbols can also **animate** with `.symbolEffect`. In React Native you would need Lottie or Reanimated for this. `.symbolEffect(.bounce, value: count)` plays a bounce once every time `count` changes:" },
    {
      t: "code",
      file: "InboxBell.swift",
      check: "ios",
      code: `import SwiftUI

struct InboxBell: View {
    @State private var count = 3

    var body: some View {
        VStack(spacing: 24) {
            Image(systemName: "bell.fill")
                .font(.largeTitle)
                .foregroundStyle(.orange)
                .symbolEffect(.bounce, value: count)
                .overlay(alignment: .topTrailing) {
                    Text("\\(count)")
                        .font(.caption.bold())
                        .foregroundStyle(.white)
                        .frame(minWidth: 20, minHeight: 20)
                        .background(.red, in: .capsule)
                        .offset(x: 8, y: -6)
                }

            Button("New message") {
                count += 1
            }
            .buttonStyle(.borderedProminent)
        }
    }
}

#Preview {
    InboxBell()
}`,
      note: "Other effects: `.symbolEffect(.pulse)` repeats while the view is on screen, and `.wiggle` (iOS 18) shakes the symbol. To animate from one symbol to another, like `heart` to `heart.fill`, add `.contentTransition(.symbolEffect(.replace))`."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack" style="--gap:24px">
  <div class="zstack" style="--zalign:start end"><i class="sym c-orange" data-s="bell.fill" style="font-size:34px"></i><span class="ios-badge" data-out="bell" style="transform:translate(8px,-6px)">3</span></div>
  <button class="ios-btn prominent" data-inc="bell">New message</button>
</div>`,
      caption: "Tap **New message** to add one to the count. In the app, the bell also bounces each time."
    },

    { t: "h", text: "Avatars and background images" },
    { t: "p", text: "A round avatar is a fill image in a square frame, clipped to a circle. The white ring is a circle drawn in an overlay. A background image is an image in `.background { }`, which never changes the size of the view it is behind. This replaces `ImageBackground`." },
    {
      t: "compare",
      title: "A profile header",
      rnFile: "ProfileHeader.tsx",
      swiftFile: "ProfileHeader.swift",
      rn: `import { LinearGradient } from "expo-linear-gradient";
import { Image, ImageBackground, StyleSheet, Text, View } from "react-native";

export function ProfileHeader() {
  return (
    <ImageBackground
      source={require("../assets/cover.jpg")}
      resizeMode="cover"
      style={{ height: 220, justifyContent: "flex-end" }}
    >
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.6)"]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={{ padding: 16, gap: 4 }}>
        <Image source={require("../assets/maya.jpg")} style={styles.avatar} />
        <Text style={styles.name}>Maya Chen</Text>
        <Text style={styles.place}>Lisbon, Portugal</Text>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 3, borderColor: "white" },
  name: { color: "white", fontSize: 22, fontWeight: "700" },
  place: { color: "white", fontSize: 15 },
});`,
      swift: `import SwiftUI

struct Avatar: View {
    let imageName: String
    var size: CGFloat = 72

    var body: some View {
        Image(imageName)
            .resizable()
            .scaledToFill()
            .frame(width: size, height: size)
            .clipShape(.circle)
            .overlay {
                Circle().stroke(.white, lineWidth: 3)
            }
    }
}

struct ProfileHeader: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Avatar(imageName: "maya")
            Text("Maya Chen")
                .font(.title2.bold())
            Text("Lisbon, Portugal")
                .font(.subheadline)
        }
        .foregroundStyle(.white)
        .padding()
        .frame(maxWidth: .infinity, minHeight: 220, alignment: .bottomLeading)
        // a dark fade, so the white text stands out
        .background {
            LinearGradient(colors: [.clear, .black.opacity(0.6)], startPoint: .center, endPoint: .bottom)
        }
        // the photo, behind the fade
        .background {
            Image("cover")
                .resizable()
                .scaledToFill()
        }
        .clipped()
    }
}

#Preview {
    ProfileHeader()
}`,
      check: "ios",
      note: "Two `.background` modifiers stack: the second one goes **behind** the first. The avatar's frame is fixed at 72 by 72, so its fill image cannot change the layout. `var size: CGFloat = 72` gives the property a default value, like a default prop."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="ios-img img-sunset mountains r0" style="height:220px;place-items:stretch;color:#fff">
  <div style="grid-area:1/1;position:relative;z-index:1;background:linear-gradient(to bottom, transparent 50%, rgba(0,0,0,.6))"></div>
  <div class="vstack leading" style="grid-area:1/1;align-self:end;position:relative;z-index:2;padding:16px;--gap:4px">
    <span class="ios-img round img-sand" style="width:72px;height:72px;min-height:0;border:3px solid #fff;flex:none"></span>
    <span class="t-title2 bold">Maya Chen</span>
    <span class="t-subheadline">Lisbon, Portugal</span>
  </div>
</div>`,
      caption: "The cover photo fills the header behind a dark fade. The avatar is clipped to a circle with a white ring."
    },

    { t: "h", text: "Images and VoiceOver" },
    { t: "p", text: "VoiceOver is the iOS screen reader. It reads every image unless you tell it not to. Be careful: `Image(\"IMG_2041\")` uses its **name** as the label, so VoiceOver may read \"IMG 2041\" aloud. Choose one of these for every image:" },
    {
      t: "list",
      items: [
        "A **decorative** image, like a background or a divider: `Image(decorative: \"wave\")`. VoiceOver skips it. This is `accessible={false}`.",
        "An image with **meaning**, like a product photo: add `.accessibilityLabel(\"A bowl of ramen with a soft-boiled egg\")`.",
        "An **icon button**: give the button a text title and show only the icon. VoiceOver reads the title. Many SF Symbols have a built-in label, but it may not match what the icon does in your app.",
        "`.accessibilityHidden(true)` hides any view from VoiceOver, for example an icon next to text that already says the same thing."
      ]
    },
    {
      t: "compare",
      title: "Labels for images",
      rnFile: "Accessible.tsx",
      swiftFile: "Accessible.swift",
      rn: `<View style={{ gap: 16 }}>
  {/* decorative: hidden from the screen reader */}
  <Image source={require("./wave.png")} accessible={false} />

  {/* a photo with a description */}
  <Image
    source={require("./ramen.jpg")}
    style={{ width: "100%", height: 200 }}
    accessibilityLabel="A bowl of ramen with a soft-boiled egg"
  />

  {/* an icon button */}
  <Pressable onPress={toggleFavourite} accessibilityLabel="Add to favourites">
    <Ionicons name="heart-outline" size={24} color="#007AFF" />
  </Pressable>
</View>`,
      swift: `        VStack(spacing: 16) {
            // decorative: VoiceOver skips it
            Image(decorative: "wave")

            // a photo with a description
            Color.clear
                .frame(height: 200)
                .overlay {
                    Image("ramen")
                        .resizable()
                        .scaledToFill()
                        .accessibilityLabel("A bowl of ramen with a soft-boiled egg")
                }
                .clipped()

            // an icon button: VoiceOver reads the title
            Button("Add to favourites", systemImage: "heart") { }
                .labelStyle(.iconOnly)
        }`,
      check: "view",
      note: "The label goes on the `Image` itself, and VoiceOver reads it instead of the file name. `.labelStyle(.iconOnly)` hides the title on screen, but VoiceOver still reads it. See [Pressable → Button](#buttons)."
    },

    { t: "h", text: "Images prop by prop" },
    {
      t: "map",
      rows: [
        ["`source={require(\"./logo.png\")}`", "`Image(\"logo\")`", "From `Assets.xcassets`, no file extension. Or the typed name `Image(.logo)`."],
        ["`logo@2x.png`, `logo@3x.png`", "the 2x and 3x slots of the Image Set", "Or one PDF or SVG set to Single Scale."],
        ["`style={{ width, height }}`", "`.resizable()` then `.frame(width:height:)`", "Without `.resizable()` the frame does not resize the image."],
        ["`resizeMode=\"contain\"`", "`.scaledToFit()`", ""],
        ["`resizeMode=\"cover\"`", "`.scaledToFill()` plus `.clipped()`", "Best inside a fixed box: `Color.clear.frame(...).overlay { image }`."],
        ["`resizeMode=\"stretch\"`", "`.resizable()` alone", ""],
        ["`resizeMode=\"center\"`", "no `.resizable()`", "The natural size."],
        ["`resizeMode=\"repeat\"`", "`.resizable(resizingMode: .tile)`", ""],
        ["`aspectRatio: 16 / 9` on a box", "`Color.clear.aspectRatio(16 / 9, contentMode: .fit)`", "On an image, a ratio that differs from the photo squashes it."],
        ["`borderRadius` on an image", "`.clipShape(.rect(cornerRadius: 12))`", ""],
        ["round avatar", "`.frame(width: 72, height: 72).clipShape(.circle)`", "Add a ring with `.overlay { Circle().stroke(...) }`."],
        ["`tintColor` on an image", "`.renderingMode(.template)` plus `.foregroundStyle(.blue)`", "For one-colour images from the asset catalog."],
        ["`blurRadius`", "`.blur(radius: 10)`", ""],
        ["`source={{ uri }}`", "`AsyncImage(url:)`", "Draws nothing until it loads, unless you add a placeholder."],
        ["expo-image `placeholder`", "the `.empty` phase, or `placeholder: { }`", ""],
        ["expo-image `transition`", "`transaction: Transaction(animation: .easeIn)`", ""],
        ["`onError`", "the `.failure` phase", ""],
        ["expo-image caching", "none in `AsyncImage`", "Use an image library for photo-heavy lists."],
        ["`ImageBackground`", "`.background { Image(...).resizable().scaledToFill() }`", "Plus `.clipped()`."],
        ["`@expo/vector-icons`", "`Image(systemName: \"heart.fill\")`", "SF Symbols, built in."],
        ["icon `size`", "`.font(.title2)` or `.imageScale(.large)`", "Grows with Dynamic Type."],
        ["icon `color`", "`.foregroundStyle(.pink)`", "Several colours with `.symbolRenderingMode(.palette)`."],
        ["`heart` / `heart-outline` names", "`heart.fill` / `heart`, or `.symbolVariant(.fill)`", ""],
        ["animated icons (Lottie)", "`.symbolEffect(.bounce, value:)`", "iOS 17 and later."],
        ["`accessibilityLabel`", "`.accessibilityLabel(\"...\")`", ""],
        ["`accessible={false}`", "`Image(decorative:)` or `.accessibilityHidden(true)`", ""]
      ]
    },
    { t: "warn", title: "A wrong image name fails quietly", text: "If `Image(\"mountain\")` has a typo, or the image is not in the asset catalog, the app still builds. At run time the image is empty, and Xcode prints a warning in the console. Use the typed names like `Image(.mountains)` to catch this when you build." },

    {
      t: "exercise",
      title: "A recipe card",
      prompt: "Make a `RecipeCard` view. At the top, show the asset image `pancakes` filling a full-width box with a 16:9 shape and corners with a radius of 16. Under it, show **Fluffy pancakes** in the headline style, and a `Label` with the `clock` symbol and the text **20 min** in the subheadline style and the secondary colour. Add padding around the card.",
      hint: "Use `Color.clear.aspectRatio(16 / 9, contentMode: .fit)` for the box, and put the image in `.overlay { }` with `.resizable()` and `.scaledToFill()`. Clip the box with `.clipShape(.rect(cornerRadius: 16))`.",
      solution: `struct RecipeCard: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Color.clear
                .aspectRatio(16 / 9, contentMode: .fit)
                .overlay {
                    Image("pancakes")
                        .resizable()
                        .scaledToFill()
                }
                .clipShape(.rect(cornerRadius: 16))

            Text("Fluffy pancakes")
                .font(.headline)

            Label("20 min", systemImage: "clock")
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
        .padding()
    }
}

#Preview {
    RecipeCard()
}`,
      check: "ios",
      explain: "The invisible box decides the size, so the photo can never make the card wider than the screen. `Label` draws an SF Symbol next to the text with the right spacing."
    },
    {
      t: "exercise",
      title: "An avatar from the internet",
      prompt: "Make a `RemoteAvatar` view with two properties: `url: URL?` and `initials: String`. Load the image with `AsyncImage`. While it loads, and if it fails, show the initials in white on an indigo background. Clip everything to a 56-point circle.",
      hint: "An `AsyncImagePhase` has an `image` property that is `nil` until the image has loaded. Use `if let image = phase.image { ... } else { ... }` inside the closure. Put the frame and the clip on the `AsyncImage`.",
      solution: `struct RemoteAvatar: View {
    let url: URL?
    let initials: String

    var body: some View {
        AsyncImage(url: url) { phase in
            if let image = phase.image {
                image
                    .resizable()
                    .scaledToFill()
            } else {
                Text(initials)
                    .font(.headline)
                    .foregroundStyle(.white)
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(.indigo)
            }
        }
        .frame(width: 56, height: 56)
        .clipShape(.circle)
    }
}

#Preview {
    RemoteAvatar(url: URL(string: "https://example.com/maya.jpg"), initials: "MC")
}`,
      check: "ios",
      explain: "`phase.image` is a shortcut when you treat loading and failure the same way. The fixed 56 by 56 frame keeps the layout stable while the image loads."
    },
    {
      t: "quiz",
      q: "You write `Image(\"photo\").frame(width: 100, height: 100)`. The photo is large. What do you see?",
      options: [
        "The photo at its natural size, drawn over the views around the 100-point frame",
        "The photo shrunk to fit 100 by 100 points",
        "The photo cropped to 100 by 100 points",
        "A compiler error"
      ],
      answer: 0,
      why: "An image only changes size after `.resizable()`. Without it, the frame reserves 100 by 100 points in the layout, but the image still draws at its full size."
    },
    {
      t: "quiz",
      q: "Which code matches `resizeMode=\"cover\"` in a 100 by 100 box?",
      options: [
        "`.resizable().scaledToFit().frame(width: 100, height: 100)`",
        "`.resizable().frame(width: 100, height: 100)`",
        "`.resizable().scaledToFill().frame(width: 100, height: 100).clipped()`",
        "`.scaledToFill().resizable().frame(width: 100, height: 100)`"
      ],
      answer: 2,
      why: "Fill covers the box and keeps the shape of the photo, and `.clipped()` cuts what is outside the box. The last option does not compile, because `.resizable()` must come right after `Image(...)`."
    }
  ]
});

GUIDE.add({
  id: "buttons",
  section: "basics",
  order: 5,
  title: "Pressable → Button",
  navTitle: "Pressable → Button",
  rn: ["Pressable", "TouchableOpacity", "Button", "onPress", "onLongPress", "disabled", "ActivityIndicator", "expo-haptics", "ActionSheetIOS"],
  swift: ["Button", "ButtonStyle", "buttonStyle", "controlSize", "ButtonRole", "contextMenu", "Menu", "sensoryFeedback"],
  summary: "React Native has `Button`, `Pressable` and `TouchableOpacity`. SwiftUI has one `Button`: an action plus a label. This page covers the built-in styles, roles, full-width buttons, your own `ButtonStyle`, long press menus, haptics, loading buttons and menus.",
  minutes: 22,
  blocks: [
    { t: "h", text: "Pressable becomes Button" },
    { t: "p", text: "React Native gives you several tappable components. `Button` is simple but hard to style, so most apps use `Pressable` or `TouchableOpacity` and build the look by hand.\n\nSwiftUI has one `Button`. It has two parts: an **action** (the code to run) and a **label** (what to show). The label can be a title, a title with an icon, or any view you like. With no styling, a button is blue text that dims while you press it." },
    {
      t: "compare",
      title: "Three kinds of label",
      rnFile: "Actions.tsx",
      swiftFile: "Actions.swift",
      rn: `import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

export function Actions() {
  return (
    <View style={{ gap: 20, alignItems: "center" }}>
      {/* text only */}
      <Pressable onPress={() => console.log("Saved")}>
        {({ pressed }) => (
          <Text style={{ color: "#007AFF", fontSize: 17, opacity: pressed ? 0.3 : 1 }}>
            Save
          </Text>
        )}
      </Pressable>

      {/* icon and text */}
      <Pressable onPress={share} style={{ flexDirection: "row", gap: 6 }}>
        <Ionicons name="share-outline" size={20} color="#007AFF" />
        <Text style={{ color: "#007AFF", fontSize: 17 }}>Share</Text>
      </Pressable>

      {/* any view as the label */}
      <Pressable onPress={openMap} style={styles.directions}>
        <View style={styles.pin}>
          <Ionicons name="location" size={20} color="white" />
        </View>
        <View>
          <Text style={styles.title}>Get directions</Text>
          <Text style={styles.subtitle}>12 min by car</Text>
        </View>
      </Pressable>
    </View>
  );
}
// ...styles`,
      swift: `import SwiftUI

struct Actions: View {
    var body: some View {
        VStack(spacing: 20) {
            // text only
            Button("Save") {
                print("Saved")
            }

            // icon and text
            Button("Share", systemImage: "square.and.arrow.up") {
                share()
            }

            // any view as the label
            Button {
                openMap()
            } label: {
                HStack(spacing: 12) {
                    Image(systemName: "location.fill")
                        .foregroundStyle(.white)
                        .frame(width: 36, height: 36)
                        .background(.blue, in: .circle)
                    VStack(alignment: .leading) {
                        Text("Get directions")
                            .font(.headline)
                        Text("12 min by car")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .buttonStyle(.plain)
        }
    }

    func share() { print("Share") }
    func openMap() { print("Open the map") }
}

#Preview {
    Actions()
}`,
      check: "ios",
      note: "Without `.buttonStyle(.plain)`, the last button would colour all of its text blue. `.plain` keeps your own colours and only dims the label while it is pressed."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack" style="--gap:20px">
  <button class="ios-btn">Save</button>
  <button class="ios-btn"><i class="sym" data-s="square.and.arrow.up"></i>Share</button>
  <button class="ios-btn" style="gap:12px;color:var(--ios-label);text-align:left">
    <span class="bg-blue c-white" style="width:36px;height:36px;border-radius:18px;display:grid;place-items:center;flex:none"><i class="sym" data-s="location.fill"></i></span>
    <span class="vstack leading" style="--gap:0"><span class="t-headline">Get directions</span><span class="t-subheadline secondary">12 min by car</span></span>
  </button>
</div>`,
      caption: "Press and hold each button. All three dim while pressed, with no code for it."
    },
    { t: "rn", title: "The action is a closure", text: "There is no `onPress` prop. The action is a **closure**: a block of code that you pass as a value, like an arrow function in JavaScript. When the closure is the last argument, Swift lets you write it after the parentheses. That is why `Button(\"Save\") { print(\"Saved\") }` has the code in braces after the title.\n\nWhen a button has both an action and a custom label, you write two closures: the first is the action, and the second is marked `label:`." },

    { t: "h", text: "Built-in button styles" },
    { t: "p", text: "You do not need to draw backgrounds for normal buttons. `.buttonStyle()` picks a system look, and the look matches the rest of iOS, in light and dark mode. Like `.font`, a button style set on a stack applies to every button inside it." },
    {
      t: "code",
      file: "ButtonStyles.swift",
      check: "view",
      code: `        VStack(spacing: 14) {
            Button("Borderless") { }            // the default look
            Button("Bordered") { }
                .buttonStyle(.bordered)
            Button("Bordered Prominent") { }
                .buttonStyle(.borderedProminent)
            Button("Glass") { }                 // iOS 26 and later
                .buttonStyle(.glass)
            Button("Glass Prominent") { }       // iOS 26 and later
                .buttonStyle(.glassProminent)
            Button("Plain") { }
                .buttonStyle(.plain)

            // three sizes
            HStack(spacing: 12) {
                Button("Small") { }
                    .controlSize(.small)
                Button("Regular") { }
                Button("Large") { }
                    .controlSize(.large)
            }
            .buttonStyle(.bordered)

            // role, tint and disabled
            HStack(spacing: 12) {
                Button("Delete", role: .destructive) { }
                Button("Tinted") { }
                    .tint(.green)
                Button("Disabled") { }
                    .disabled(true)
            }
            .buttonStyle(.borderedProminent)
        }`
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="vstack" style="--gap:14px">
  <button class="ios-btn">Borderless</button>
  <button class="ios-btn bordered">Bordered</button>
  <button class="ios-btn prominent">Bordered Prominent</button>
  <button class="ios-btn glass">Glass</button>
  <button class="ios-btn glass" style="background:var(--ios-blue);color:#fff">Glass Prominent</button>
  <button class="ios-btn" style="color:var(--ios-label)">Plain</button>
  <div class="hstack" style="--gap:12px">
    <button class="ios-btn bordered small">Small</button>
    <button class="ios-btn bordered">Regular</button>
    <button class="ios-btn bordered large">Large</button>
  </div>
  <div class="hstack" style="--gap:12px">
    <button class="ios-btn prominent destructive">Delete</button>
    <button class="ios-btn prominent" style="background:var(--ios-green)">Tinted</button>
    <button class="ios-btn prominent" disabled>Disabled</button>
  </div>
</div>`,
      caption: "Every built-in style from the code. `.glass` and `.glassProminent` use Liquid Glass and need iOS 26 or later."
    },
    {
      t: "list",
      items: [
        "`.controlSize()` takes `.mini`, `.small`, `.regular` (the default), `.large` and `.extraLarge`. It changes the padding and the font, so all buttons of one size match.",
        "`.buttonBorderShape()` changes the shape of bordered and glass buttons: `.capsule`, `.circle` or `.roundedRectangle(radius: 8)`.",
        "`.tint(.green)` changes the accent colour of a button, like the `color` prop of React Native's `Button`. Set it on the root view of your app to change the accent colour everywhere."
      ]
    },

    { t: "h", text: "Roles, disabled and full width" },
    { t: "p", text: "A **role** tells iOS what a button means. `role: .destructive` makes it red, and in alerts, menus and swipe actions iOS also places it in the right spot. `role: .cancel` marks the button that closes without doing anything. iOS 26 adds `.confirm` and `.close` for the buttons of a sheet.\n\n`.disabled(true)` greys the button out and stops taps. VoiceOver also says \"dimmed\", with no extra code. It works on any view, so you can disable a whole form at once." },
    {
      t: "compare",
      title: "Checkout buttons",
      rnFile: "CheckoutButtons.tsx",
      swiftFile: "CheckoutButtons.swift",
      rn: `export function CheckoutButtons({ cartIsEmpty }: { cartIsEmpty: boolean }) {
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Pressable
        onPress={placeOrder}
        disabled={cartIsEmpty}
        style={({ pressed }) => [
          styles.primary,
          { opacity: cartIsEmpty ? 0.4 : pressed ? 0.7 : 1 },
        ]}
      >
        <Text style={styles.primaryText}>Place order</Text>
      </Pressable>

      <Pressable onPress={confirmDelete} style={styles.destructive}>
        <Text style={styles.destructiveText}>Delete account</Text>
      </Pressable>
    </View>
  );
}
// primary: height 50, borderRadius 25, blue, centred white text
// destructive: light red background, red text`,
      swift: `import SwiftUI

struct CheckoutButtons: View {
    let cartIsEmpty: Bool

    var body: some View {
        VStack(spacing: 12) {
            Button {
                placeOrder()
            } label: {
                Text("Place order")
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.borderedProminent)
            .controlSize(.large)
            .disabled(cartIsEmpty)

            Button(role: .destructive) {
                confirmDelete()
            } label: {
                Text("Delete account")
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.bordered)
            .controlSize(.large)
        }
        .padding()
    }

    func placeOrder() { print("Order placed") }
    func confirmDelete() { print("Ask before deleting") }
}

#Preview {
    CheckoutButtons(cartIsEmpty: false)
}`,
      check: "ios",
      note: "`.frame(maxWidth: .infinity)` is **inside** the label. The built-in styles draw their background around the label, so the label must be wide."
    },
    { t: "warn", title: "A frame outside the button does not widen it", text: "`Button(\"Pay\") { }.buttonStyle(.borderedProminent).frame(maxWidth: .infinity)` gives you a small button in the middle of a wide, empty frame. The button style draws the blue capsule around the label, and the label is still only as wide as the word \"Pay\". Put the frame on the label, as in the code above. On iOS 26 and later you can also write `.buttonSizing(.flexible)` on the button, so it grows to the space it is offered." },

    { t: "h", text: "Your own ButtonStyle" },
    { t: "p", text: "For a design of your own, React Native uses a style function: `style={({ pressed }) => ...}`. In SwiftUI you write a **ButtonStyle** once and apply it to any button. Its `makeBody(configuration:)` method gets the button's label and `isPressed`, and returns the view to draw. You can also read `@Environment(\\.isEnabled)` to draw a disabled state." },
    {
      t: "compare",
      title: "A press style function → ButtonStyle",
      rnFile: "PrimaryButton.tsx",
      swiftFile: "PrimaryButtonStyle.swift",
      rn: `type Props = { title: string; onPress: () => void; disabled?: boolean };

export function PrimaryButton({ title, onPress, disabled }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        pressed && { transform: [{ scale: 0.97 }], opacity: 0.8 },
        disabled && { backgroundColor: "#C7C7CC" },
      ]}
    >
      <Text style={styles.label}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52, borderRadius: 14, backgroundColor: "#5856D6",
    alignItems: "center", justifyContent: "center",
  },
  label: { color: "white", fontSize: 17, fontWeight: "600" },
});

// <PrimaryButton title="Join the waitlist" onPress={join} />
// <PrimaryButton title="Sold out" onPress={join} disabled />`,
      swift: `import SwiftUI

struct PrimaryButtonStyle: ButtonStyle {
    @Environment(\\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity, minHeight: 52)
            .background(isEnabled ? Color.indigo : Color.gray.opacity(0.4),
                        in: .rect(cornerRadius: 14))
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .opacity(configuration.isPressed ? 0.8 : 1)
            .animation(.easeOut(duration: 0.15), value: configuration.isPressed)
    }
}

// Lets you write .buttonStyle(.primary)
extension ButtonStyle where Self == PrimaryButtonStyle {
    static var primary: PrimaryButtonStyle { PrimaryButtonStyle() }
}

struct JoinView: View {
    var body: some View {
        VStack(spacing: 12) {
            Button("Join the waitlist") { print("Joined") }
                .buttonStyle(.primary)

            Button("Sold out") { }
                .buttonStyle(.primary)
                .disabled(true)
        }
        .padding()
    }
}

#Preview {
    JoinView()
}`,
      check: "ios",
      note: "`configuration.label` is whatever label the button has: a title, a `Label` or a custom view. The style does not need to know. `configuration.role` tells you if the button is destructive, so one style can draw red delete buttons too."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack stretch" style="--gap:12px">
  <button class="pressable bg-indigo c-white t-headline" style="height:52px;border-radius:14px;border:0;font-family:inherit">Join the waitlist</button>
  <button class="c-white t-headline" style="height:52px;border-radius:14px;border:0;font-family:inherit;background:color-mix(in srgb, var(--ios-gray) 40%, transparent)" disabled>Sold out</button>
</div>`,
      caption: "Press and hold the first button. It shrinks a little and fades, because of `configuration.isPressed`. The second one is disabled, so the style draws it grey."
    },
    { t: "tip", title: "The extension is optional", text: "Without the `extension ButtonStyle where Self == PrimaryButtonStyle`, you write `.buttonStyle(PrimaryButtonStyle())`. The extension only makes the short form `.buttonStyle(.primary)` work, like the built-in `.bordered`." },

    { t: "h", text: "Button, onTapGesture and long press" },
    { t: "p", text: "SwiftUI also has `.onTapGesture { }`, which runs code when any view is tapped. It looks like a shortcut, but use `Button` for anything that is an action. A button gives you all of this with no extra code. A tap gesture gives you none of it:" },
    {
      t: "list",
      items: [
        "VoiceOver says \"button\", so blind users know they can activate it.",
        "The label dims or changes while it is pressed, so the user sees that the tap worked.",
        "`.disabled()` works and VoiceOver says \"dimmed\".",
        "It works with a hardware keyboard, Full Keyboard Access, Switch Control and the pointer on iPad.",
        "In a `List` or `Form`, the whole row highlights when tapped."
      ]
    },
    {
      t: "compare",
      title: "A tappable card",
      rnFile: "OrderCard.tsx",
      swiftFile: "OrdersList.swift",
      rn: `<Pressable
  onPress={() => router.push(\`/orders/\${order.id}\`)}
  style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
>
  <Text style={styles.title}>Order #1042</Text>
  <Text style={styles.subtitle}>Arrives Friday</Text>
</Pressable>`,
      swift: `import SwiftUI

struct OrderCard: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Order #1042")
                .font(.headline)
            Text("Arrives Friday")
                .foregroundStyle(.secondary)
        }
        .padding()
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.gray.opacity(0.12), in: .rect(cornerRadius: 16))
    }
}

struct OrdersList: View {
    var body: some View {
        VStack(spacing: 12) {
            // Avoid: a finger can tap it, but VoiceOver does not know it is a button
            OrderCard()
                .onTapGesture { openOrder() }

            // Better: a real button that keeps the look of the card
            Button {
                openOrder()
            } label: {
                OrderCard()
            }
            .buttonStyle(.plain)
        }
        .padding()
    }

    func openOrder() { print("Open order 1042") }
}

#Preview {
    OrdersList()
}`,
      check: "ios",
      note: "`.onTapGesture` is fine for things that are not actions, like closing the keyboard when the user taps the background."
    },
    { t: "p", text: "On iOS, a **long press** usually opens a **context menu**: a list of actions over a blurred screen, with a preview of the item. In React Native you add `onLongPress` and show an action sheet. In SwiftUI you add `.contextMenu { }` with buttons inside." },
    {
      t: "compare",
      title: "onLongPress → contextMenu",
      rnFile: "PhotoThumb.tsx",
      swiftFile: "PhotoThumb.swift",
      rn: `import { ActionSheetIOS, Image, Pressable } from "react-native";

export function PhotoThumb({ url }: { url: string }) {
  return (
    <Pressable
      onPress={openPhoto}
      onLongPress={() =>
        ActionSheetIOS.showActionSheetWithOptions(
          {
            options: ["Cancel", "Share", "Delete"],
            cancelButtonIndex: 0,
            destructiveButtonIndex: 2,
          },
          (index) => {
            if (index === 1) share();
            if (index === 2) remove();
          }
        )
      }
    >
      <Image source={{ uri: url }} style={{ width: 120, height: 120, borderRadius: 12 }} />
    </Pressable>
  );
}`,
      swift: `import SwiftUI

struct PhotoThumb: View {
    var body: some View {
        Button {
            print("Open the photo")
        } label: {
            RoundedRectangle(cornerRadius: 12)
                .fill(.teal.gradient)
                .frame(width: 120, height: 120)
        }
        .contextMenu {
            Button("Share", systemImage: "square.and.arrow.up") {
                print("Share")
            }
            Button("Delete", systemImage: "trash", role: .destructive) {
                print("Delete")
            }
        }
    }
}

#Preview {
    PhotoThumb()
}`,
      check: "ios",
      note: "A tap still opens the photo. A long press shows the menu, with haptic feedback and the blurred background, all from iOS. For a custom long press with no menu, use `.onLongPressGesture(minimumDuration: 0.5) { }`."
    },

    { t: "h", text: "Haptics, loading buttons and menus" },
    { t: "p", text: "**Haptics** are the small vibrations you feel when you tap. In Expo you call `Haptics.impactAsync()` inside `onPress`. In SwiftUI you add `.sensoryFeedback(_:trigger:)` (iOS 17) to the view. It plays the feedback every time the `trigger` value changes, so you do not call anything in the action." },
    {
      t: "compare",
      title: "expo-haptics → sensoryFeedback",
      rnFile: "LikeButton.tsx",
      swiftFile: "LikeButton.swift",
      rn: `import * as Haptics from "expo-haptics";

export function LikeButton() {
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(41);

  function toggle() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLikes(likes + (liked ? -1 : 1));
    setLiked(!liked);
  }

  return (
    <Pressable
      onPress={toggle}
      accessibilityLabel={liked ? "Unlike" : "Like"}
      style={{ flexDirection: "row", gap: 6, alignItems: "center" }}
    >
      <Ionicons
        name={liked ? "heart" : "heart-outline"}
        size={22}
        color={liked ? "#FF2D55" : "#8E8E93"}
      />
      <Text>{likes}</Text>
    </Pressable>
  );
}`,
      swift: `import SwiftUI

struct LikeButton: View {
    @State private var liked = false
    @State private var likes = 41

    var body: some View {
        Button {
            likes += liked ? -1 : 1
            liked.toggle()
        } label: {
            Label("\\(likes)", systemImage: liked ? "heart.fill" : "heart")
                .foregroundStyle(liked ? Color.pink : Color.secondary)
                .contentTransition(.symbolEffect(.replace))
        }
        .buttonStyle(.plain)
        .sensoryFeedback(.impact(weight: .light), trigger: liked)
        .accessibilityLabel(liked ? "Unlike" : "Like")
        .accessibilityValue("\\(likes) likes")
    }
}

#Preview {
    LikeButton()
}`,
      check: "ios",
      note: "Other kinds of feedback: `.success`, `.warning`, `.error`, `.selection` (for pickers) and `.increase` / `.decrease` (for steppers). `.accessibilityValue` keeps the count for VoiceOver, because the custom label replaces the button's text."
    },
    { t: "p", text: "A **loading button** shows a spinner while it waits for a server. `ActivityIndicator` becomes `ProgressView()`. Put it in the label with an `if`, and disable the button while it loads, so a second tap cannot send a second payment." },
    {
      t: "compare",
      title: "A pay button with a spinner",
      rnFile: "PayButton.tsx",
      swiftFile: "PayButton.swift",
      rn: `export function PayButton({ onPay }: { onPay: () => Promise<void> }) {
  const [loading, setLoading] = useState(false);

  async function handlePress() {
    setLoading(true);
    try {
      await onPay();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Pressable onPress={handlePress} disabled={loading} style={styles.button}>
      {loading && <ActivityIndicator color="white" />}
      <Text style={styles.label}>{loading ? "Paying…" : "Pay $24.00"}</Text>
    </Pressable>
  );
}`,
      swift: `import SwiftUI

struct PayButton: View {
    @State private var isLoading = false

    var body: some View {
        Button {
            Task {
                isLoading = true
                await pay()
                isLoading = false
            }
        } label: {
            HStack(spacing: 8) {
                if isLoading {
                    ProgressView()
                }
                Text(isLoading ? "Paying…" : "Pay $24.00")
            }
            .frame(maxWidth: .infinity)
        }
        .buttonStyle(.borderedProminent)
        .controlSize(.large)
        .disabled(isLoading)
        .padding()
    }

    func pay() async {
        // pretend to talk to a server for one second
        try? await Task.sleep(for: .seconds(1))
    }
}

#Preview {
    PayButton()
}`,
      check: "ios",
      note: "A button action cannot wait, so `Task { }` starts the async work. `await` pauses the task until `pay()` is done, without freezing the screen. See [Errors & async/await](#swift-async)."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack stretch" style="--gap:20px">
  <div class="hstack" style="justify-content:center">
    <button class="hstack secondary" style="--gap:6px;border:0;background:none;font:inherit;padding:0;cursor:pointer" data-swap="41|42" data-swap-class="secondary|c-pink" aria-label="Like"><i class="sym" data-s="heart"></i><span data-swap-label>41</span></button>
  </div>
  <div class="divider"></div>
  <button class="ios-btn prominent large full">Pay $24.00</button>
  <button class="ios-btn prominent large full" style="background:var(--ios-fill);color:var(--ios-label3)"><span class="ios-progress" style="width:18px;height:18px;border-width:2px"></span>Paying…</button>
</div>`,
      caption: "Tap the heart to like and unlike (in the app it also fills in and you feel a light tap). Below: the pay button, and the same button while `isLoading` is true."
    },
    { t: "p", text: "A **menu** is a button that opens a list of actions. React Native has no built-in menu, so you use `ActionSheetIOS` or a library. SwiftUI has `Menu`. Its label looks like a button, and its content is a list of buttons:" },
    {
      t: "code",
      file: "SortMenu.swift",
      check: "ios",
      code: `import SwiftUI

struct SortMenu: View {
    @State private var sort = "Newest"

    var body: some View {
        Menu {
            Button("Newest") { sort = "Newest" }
            Button("Price: low to high") { sort = "Price: low to high" }
            Button("Price: high to low") { sort = "Price: high to low" }
            Divider()
            Button("Reset filters", role: .destructive) { sort = "Newest" }
        } label: {
            Label("Sort: \\(sort)", systemImage: "arrow.up.arrow.down")
        }
    }
}

#Preview {
    SortMenu()
}`,
      note: "`Menu(\"Sort\") { ... } primaryAction: { ... }` runs the primary action on a tap and opens the menu on a long press. To show a check mark next to the chosen option, put a `Picker` inside the menu. See [Pickers & dates](#pickers)."
    },

    { t: "h", text: "Pressable to Button, prop by prop" },
    {
      t: "map",
      rows: [
        ["`<Pressable>`, `<TouchableOpacity>`", "`Button { action } label: { view }`", "One component for every tappable thing."],
        ["`<Button title=\"Save\" onPress={save} />`", "`Button(\"Save\") { save() }`", ""],
        ["`onPress`", "the action closure", "Runs on the main thread. Use `Task { }` for async work."],
        ["icon + text children", "`Button(\"Share\", systemImage: \"square.and.arrow.up\") { }`", "`.labelStyle(.iconOnly)` shows only the icon."],
        ["`disabled`", "`.disabled(true)`", "Works on any view and everything inside it."],
        ["`style={({ pressed }) => ...}`", "a `ButtonStyle` with `configuration.isPressed`", ""],
        ["`activeOpacity`", "built in to every style", "In your own style: `.opacity(configuration.isPressed ? 0.6 : 1)`."],
        ["`onPressIn`, `onPressOut`", "`configuration.isPressed` in a `ButtonStyle`", ""],
        ["`color` (React Native `Button`)", "`.tint(.orange)`", ""],
        ["red text for delete", "`role: .destructive`", "iOS also places it right in alerts and menus."],
        ["full-width button", "`.frame(maxWidth: .infinity)` inside the label", "Or `.buttonSizing(.flexible)` on iOS 26."],
        ["`hitSlop`", "`.padding()` inside the label, then `.contentShape(.rect)`", "The tap area is the label's frame."],
        ["`onLongPress` with a menu", "`.contextMenu { Button(...) }`", ""],
        ["`onLongPress`, `delayLongPress`", "`.onLongPressGesture(minimumDuration: 0.8) { }`", ""],
        ["`android_ripple`", "none", "iOS buttons dim instead."],
        ["`accessibilityRole=\"button\"`", "automatic with `Button`", "Not with `.onTapGesture`."],
        ["`accessibilityLabel`", "the button's title", "Or `.accessibilityLabel(...)` for a custom label."],
        ["`<ActivityIndicator />` in a button", "`ProgressView()` in the label", "Disable the button while it loads."],
        ["`Haptics.impactAsync(Light)`", "`.sensoryFeedback(.impact(weight: .light), trigger: value)`", "iOS 17. Plays when `value` changes."],
        ["`Haptics.notificationAsync(Success)`", "`.sensoryFeedback(.success, trigger: value)`", ""],
        ["`Haptics.selectionAsync()`", "`.sensoryFeedback(.selection, trigger: value)`", ""],
        ["`ActionSheetIOS` as a menu", "`Menu { Button(...) } label: { }`", "For a question before a risky action, use `.confirmationDialog`. See [Modals, sheets & alerts](#modals)."]
      ]
    },
    { t: "warn", title: "Two buttons in one List row", text: "In a `List` or `Form`, a button with the default style makes the **whole row** tappable. If a row has two buttons, a tap anywhere in the row can run both actions. Give each button `.buttonStyle(.borderless)` (or another style). Then each button only reacts to taps on itself." },

    {
      t: "exercise",
      title: "A quantity picker",
      prompt: "Make a `QuantityPicker` view with `@State private var quantity = 1`. Show a round **minus** button, the number, and a round **plus** button in an `HStack`. The minus button must be disabled when the quantity is 0. Use the titles **Remove one** and **Add one** with the symbols `minus` and `plus`, but show only the icons. Make both buttons bordered circles.",
      hint: "`Button(\"Add one\", systemImage: \"plus\") { quantity += 1 }`. Set `.labelStyle(.iconOnly)`, `.buttonStyle(.bordered)` and `.buttonBorderShape(.circle)` once on the `HStack`. Use `.disabled(quantity == 0)` on the minus button.",
      solution: `struct QuantityPicker: View {
    @State private var quantity = 1

    var body: some View {
        HStack(spacing: 16) {
            Button("Remove one", systemImage: "minus") {
                quantity -= 1
            }
            .disabled(quantity == 0)

            Text("\\(quantity)")
                .font(.title2.monospacedDigit())
                .frame(minWidth: 32)

            Button("Add one", systemImage: "plus") {
                quantity += 1
            }
        }
        .labelStyle(.iconOnly)
        .buttonStyle(.bordered)
        .buttonBorderShape(.circle)
    }
}

#Preview {
    QuantityPicker()
}`,
      check: "ios",
      explain: "The titles are hidden on screen but VoiceOver still reads **Remove one** and **Add one**. `.monospacedDigit()` keeps the number the same width, so the buttons do not move when it changes from 9 to 10."
    },
    {
      t: "exercise",
      title: "An outline button style",
      prompt: "Write an `OutlineButtonStyle`. It draws the label in the headline font and the tint colour, with 20 points of horizontal and 10 points of vertical padding. Around it, it draws a 1.5-point capsule border in the tint colour. While it is pressed, fill the capsule with the tint colour at 15% opacity. Then show a **Follow** button with this style and a green tint.",
      hint: "Use `.foregroundStyle(.tint)`, `.background(.tint.opacity(configuration.isPressed ? 0.15 : 0), in: .capsule)` and `.overlay { Capsule().stroke(.tint, lineWidth: 1.5) }`.",
      solution: `struct OutlineButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .foregroundStyle(.tint)
            .padding(.horizontal, 20)
            .padding(.vertical, 10)
            .background(.tint.opacity(configuration.isPressed ? 0.15 : 0), in: .capsule)
            .overlay {
                Capsule().stroke(.tint, lineWidth: 1.5)
            }
    }
}

struct FollowButton: View {
    var body: some View {
        Button("Follow") {
            print("Following")
        }
        .buttonStyle(OutlineButtonStyle())
        .tint(.green)
    }
}

#Preview {
    FollowButton()
}`,
      check: "ios",
      explain: "`.tint` as a shape style means \"the current tint colour\". Your style uses whatever tint the button gets, so `.tint(.green)` or `.tint(.orange)` changes it without a new style."
    },
    {
      t: "quiz",
      q: "Why is `Button` better than `.onTapGesture` for an action?",
      options: [
        "It gives press feedback, VoiceOver support, keyboard support and `.disabled()` with no extra code",
        "`.onTapGesture` does not work on iPhone",
        "`Button` is faster to draw",
        "`.onTapGesture` cannot run a function"
      ],
      answer: 0,
      why: "A tap gesture only runs code when a finger taps. A button is a real control: it is announced as a button, it dims when pressed, and it works with every input method and with `.disabled()`."
    },
    {
      t: "quiz",
      q: "You want a full-width `.borderedProminent` button. Where does `.frame(maxWidth: .infinity)` go?",
      options: [
        "On the label inside the button",
        "After `.buttonStyle(.borderedProminent)`",
        "On the `VStack` around the button",
        "Nowhere: bordered buttons are always full width"
      ],
      answer: 0,
      why: "The built-in style draws its background around the label. When the label is wide, the background is wide. A frame outside the button only adds empty space around a small button."
    }
  ]
});
