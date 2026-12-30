/* Inputs & lists pages: slider, pickers, forms, scrollview, flatlist, sectionlist. */
(function () {

// December 2026 drawn as an iOS calendar. December 1, 2026 is a Tuesday; today is the 30th.
// solid: days drawn as a filled blue circle. soft: days drawn as a light blue circle.
function calendarHTML(solid, soft) {
  const day = (d) => {
    const base = "display:grid;place-items:center;width:40px;height:40px;margin:0 auto;border-radius:20px";
    if (solid.includes(d)) return `<span class="bg-blue c-white semibold" style="${base}">${d}</span>`;
    if (soft.includes(d)) return `<span class="c-blue semibold" style="${base};background:color-mix(in srgb, var(--ios-blue) 16%, transparent)">${d}</span>`;
    if (d === 30) return `<span class="c-blue semibold" style="${base}">${d}</span>`;
    return `<span style="${base}">${d}</span>`;
  };
  let cells = "<span></span><span></span>";
  for (let d = 1; d <= 31; d++) cells += day(d);
  const heads = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((h) => `<span>${h}</span>`).join("");
  return `<div class="vstack stretch" style="--gap:6px">
  <div class="hstack"><span class="semibold">December 2026 <i class="sym sm c-blue" data-s="chevron.right"></i></span><span class="spacer"></span><i class="sym c-blue" data-s="chevron.left"></i><i class="sym c-blue" data-s="chevron.right"></i></div>
  <div class="ios-grid t-caption2 semibold tertiary center" style="--cols:7;--gap:2px">${heads}</div>
  <div class="ios-grid t-title3 center" style="--cols:7;--gap:2px">${cells}</div>
</div>`;
}

// A simple iOS keyboard (letters only), drawn with kit classes and small inline sizes.
function keyboardHTML() {
  const key = (k, extra) => `<span class="bg-card center" style="flex:${extra || 1};height:42px;line-height:42px;border-radius:8px;font-size:20px">${k}</span>`;
  const row = (keys, pad) => `<div class="hstack" style="--gap:6px;padding:0 ${pad || 0}px">${keys.split("").map((k) => key(k)).join("")}</div>`;
  return `<div class="vstack stretch bg-fill" style="--gap:12px;padding:10px 4px 44px;border-radius:26px 26px 0 0">
  ${row("qwertyuiop")}
  ${row("asdfghjkl", 18)}
  <div class="hstack" style="--gap:6px">${key('<i class="sym" data-s="chevron.up"></i>', 1.4)}${"zxcvbnm".split("").map((k) => key(k)).join("")}${key('<i class="sym" data-s="chevron.left"></i>', 1.4)}</div>
  <div class="hstack" style="--gap:6px">${key("123", 2)}${key("@", 1)}${key("space", 5)}${key(".", 1)}${key("next", 2.4)}</div>
</div>`;
}

// ---------------------------------------------------------------------------
// Slider & Stepper
// ---------------------------------------------------------------------------
GUIDE.add({
  id: "slider",
  section: "inputs",
  order: 3,
  title: "Slider & Stepper",
  navTitle: "Slider & Stepper",
  rn: ["@react-native-community/slider", "onSlidingComplete", "minimumTrackTintColor"],
  swift: ["Slider", "Stepper", "Gauge", "onEditingChanged", "Binding(get:set:)"],
  summary: "The community `Slider` package becomes SwiftUI's built-in `Slider`. You also get `Stepper` for plus and minus buttons, and `Gauge` to show a value, with no extra packages.",
  minutes: 14,
  blocks: [
    { t: "h", text: "The basic slider" },
    { t: "p", text: "React Native has no slider in the core library. You install `@react-native-community/slider` and pass `value`, `minimumValue`, `maximumValue`, `step` and `onValueChange`.\n\nSwiftUI has `Slider` built in. You give it a **binding** to a number and a **range**. A binding is a two-way connection to a piece of state (you write it with `$`). A range is written `0...100`, which means \"from 0 to 100, both included\"." },
    {
      t: "compare",
      title: "A volume slider",
      rnFile: "VolumeRow.tsx",
      swiftFile: "VolumeRow.swift",
      rn: `import { useState } from "react";
import { Text, View } from "react-native";
import Slider from "@react-native-community/slider";

export default function VolumeRow() {
  const [volume, setVolume] = useState(40);

  return (
    <View style={{ padding: 16, gap: 8 }}>
      <Text style={{ fontSize: 17 }}>Volume: {Math.round(volume)}</Text>
      <Slider
        minimumValue={0}
        maximumValue={100}
        step={1}
        value={volume}
        onValueChange={setVolume}
      />
    </View>
  );
}`,
      swift: `import SwiftUI

struct VolumeRow: View {
    @State private var volume = 40.0

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Volume: \\(Int(volume))")
            Slider(value: $volume, in: 0...100, step: 1)
        }
        .padding()
    }
}

#Preview {
    VolumeRow()
}`,
      check: "ios",
      note: "`40.0` (with a decimal point) makes `volume` a `Double`. A slider only works with decimal number types, so `40` (an `Int`) would not compile."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="vstack stretch" style="--gap:8px">
  <span>Volume: <span data-out="vol">40</span></span>
  <input type="range" class="ios-slider" min="0" max="100" step="1" value="40" data-bind="vol" aria-label="Volume">
</div>`,
      caption: "Drag the thumb. The text above updates on every step, because `Text` reads the same `volume` state."
    },
    { t: "rn", title: "No onValueChange", text: "`$volume` is the value and the setter in one. While the user drags, SwiftUI writes each new value into `volume` and redraws every view that reads it. You do not write a callback to copy the value into state.\n\nThe range `0...100` replaces both `minimumValue` and `maximumValue`. If you leave out `in:`, the range is `0...1`." },

    { t: "h", text: "Labels at both ends and a formatted value" },
    { t: "p", text: "A slider can show a small view at each end: `minimumValueLabel` on the left and `maximumValueLabel` on the right. In React Native you would put icons in a row around the slider yourself.\n\nThe `label` closure is the slider's name. On iOS it is **not drawn on screen**. VoiceOver (the screen reader) reads it, so always give one.\n\nTo show the value, pass a **format** to `Text`. A format turns a number into text. `.percent` turns `0.6` into \"60%\", and `.precision(.fractionLength(0))` removes the decimals." },
    {
      t: "compare",
      title: "Brightness with sun icons",
      rnFile: "BrightnessRow.tsx",
      swiftFile: "BrightnessRow.swift",
      rn: `export default function BrightnessRow() {
  const [brightness, setBrightness] = useState(0.6);

  return (
    <View style={{ padding: 16, gap: 8 }}>
      <Text>Brightness {Math.round(brightness * 100)}%</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Ionicons name="sunny-outline" size={14} />
        <Slider
          style={{ flex: 1 }}
          value={brightness}
          onValueChange={setBrightness}
          accessibilityLabel="Brightness"
        />
        <Ionicons name="sunny" size={24} />
      </View>
    </View>
  );
}`,
      swift: `struct BrightnessRow: View {
    @State private var brightness = 0.6

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Brightness \\(brightness, format: .percent.precision(.fractionLength(0)))")
            Slider(value: $brightness, in: 0...1) {
                Text("Brightness")
            } minimumValueLabel: {
                Image(systemName: "sun.min")
            } maximumValueLabel: {
                Image(systemName: "sun.max")
            }
        }
        .padding()
    }
}

#Preview {
    BrightnessRow()
}`,
      check: "ios",
      note: "The community slider also defaults to a range of 0 to 1, so the two sides behave the same here."
    },
    { t: "tip", title: "Other formats", text: "`Text(price, format: .currency(code: \"EUR\"))` shows money. `Text(speed, format: .number.precision(.fractionLength(1)))` shows one decimal, like \"1.5\". The format follows the user's language and region, so a German phone shows \"1,5\"." },

    { t: "h", text: "When the drag starts and ends" },
    { t: "p", text: "React Native gives you `onSlidingStart` and `onSlidingComplete`. SwiftUI has one closure for both: `onEditingChanged`. It gets a `Bool`. The value is `true` when the finger touches the slider, and `false` when the finger lifts.\n\nThis is the right place for slow work, like saving to a server. The binding changes many times during one drag, but `onEditingChanged(false)` runs only once at the end." },
    {
      t: "compare",
      title: "A thermostat that saves when you let go",
      rnFile: "Thermostat.tsx",
      swiftFile: "ThermostatView.swift",
      rn: `export default function Thermostat() {
  const [temp, setTemp] = useState(21);
  const [isDragging, setIsDragging] = useState(false);

  return (
    <View style={{ padding: 16, gap: 12, alignItems: "center" }}>
      <Text style={[styles.big, isDragging && { color: "orange" }]}>
        {temp.toFixed(1)}
      </Text>
      <Slider
        style={{ alignSelf: "stretch" }}
        minimumValue={16}
        maximumValue={30}
        step={0.5}
        value={temp}
        onValueChange={setTemp}
        onSlidingStart={() => setIsDragging(true)}
        onSlidingComplete={(value) => {
          setIsDragging(false);
          saveTemperature(value);
        }}
      />
    </View>
  );
}`,
      swift: `struct ThermostatView: View {
    @State private var temperature = 21.0
    @State private var isDragging = false

    var body: some View {
        VStack(spacing: 12) {
            Text(temperature, format: .number.precision(.fractionLength(1)))
                .font(.system(size: 56, weight: .semibold, design: .rounded))
                .foregroundStyle(isDragging ? Color.orange : Color.primary)
            Slider(value: $temperature, in: 16...30, step: 0.5, onEditingChanged: { editing in
                isDragging = editing
                if !editing {
                    save(temperature)
                }
            })
        }
        .padding()
    }

    func save(_ value: Double) {
        print("Saved \\(value) degrees")
    }
}`,
      check: "ios",
      note: "Write `onEditingChanged:` with its label, as here. It makes the code clear and avoids confusion with the `label` closure."
    },
    { t: "warn", title: "Do not save inside .onChange for a slider", text: "`.onChange(of: temperature)` runs on every small step of the drag, maybe 30 times in one second. If it starts a network request each time, you send 30 requests. Use `onEditingChanged` and save when `editing` is `false`." },

    { t: "h", text: "Colour, disabled state and whole numbers" },
    { t: "p", text: "`minimumTrackTintColor` becomes `.tint()`. It colours the filled part of the track. There is no SwiftUI option for the empty part of the track or for the thumb. The thumb is always white on iOS.\n\n`.disabled(true)` greys the slider out and stops touches, the same as the `disabled` prop." },
    {
      t: "code",
      file: "SliderStyles.swift",
      check: "view",
      ctx: "    @State private var volume = 40.0",
      code: `        VStack(spacing: 24) {
            // Orange filled track instead of blue
            Slider(value: $volume, in: 0...100)
                .tint(.orange)

            // Grey and not touchable
            Slider(value: $volume, in: 0...100)
                .disabled(true)
        }
        .padding()`
    },
    { t: "p", text: "A slider needs a decimal number type such as `Double`. If your state is an `Int`, for example a star rating, the compiler stops you:" },
    {
      t: "code",
      label: "This does not compile",
      check: "error",
      expect: "conform to 'BinaryFloatingPoint'",
      code: `import SwiftUI

struct RatingView: View {
    @State private var rating = 3

    var body: some View {
        Slider(value: $rating, in: 1...5, step: 1)
    }
}`,
      note: "`BinaryFloatingPoint` is the protocol for decimal types like `Double`, `Float` and `CGFloat`. `Int` is not one of them."
    },
    { t: "p", text: "You have two fixes. Store a `Double` and convert it when you read it. Or make a **custom binding** with `Binding(get:set:)`. A custom binding is a binding where you write the read and write code yourself." },
    {
      t: "code",
      file: "RatingView.swift",
      check: "ios",
      code: `struct RatingView: View {
    @State private var rating = 3

    var body: some View {
        VStack(alignment: .leading) {
            Text("Rating: \\(rating) of 5")
            Slider(
                value: Binding(
                    get: { Double(rating) },
                    set: { rating = Int($0.rounded()) }
                ),
                in: 1...5,
                step: 1
            ) {
                Text("Rating")
            }
        }
        .padding()
    }
}

#Preview {
    RatingView()
}`,
      note: "`get` turns the `Int` into a `Double` for the slider. `set` turns the slider's `Double` back into an `Int`. `$0` is the new value."
    },
    { t: "tip", title: "Tick marks on iOS 26", text: "iOS 26 added a `ticks:` closure to `Slider`. You list `SliderTick(0.5)`, `SliderTick(1)` and so on, and the slider draws a small mark at each value. Use it only if your app's minimum version is iOS 26 or later." },

    { t: "h", text: "Stepper: plus and minus buttons" },
    { t: "p", text: "React Native has no stepper. You build one from two `Pressable` buttons, and you check the minimum and maximum yourself.\n\nSwiftUI has `Stepper`. You give it a title, a binding and a range. It draws the title on the left and a − / + control on the right. When the value reaches the end of the range, that button turns grey and stops working. `step:` changes how much one tap adds." },
    {
      t: "compare",
      title: "A booking form",
      rnFile: "BookingForm.tsx",
      swiftFile: "BookingForm.swift",
      rn: `function GuestsRow() {
  const [guests, setGuests] = useState(2);

  return (
    <View style={styles.row}>
      <Text style={styles.label}>Guests: {guests}</Text>
      <View style={styles.stepper}>
        <Pressable
          onPress={() => setGuests((g) => Math.max(1, g - 1))}
          disabled={guests <= 1}
          accessibilityLabel="Fewer guests"
        >
          <Text style={styles.sign}>−</Text>
        </Pressable>
        <Pressable
          onPress={() => setGuests((g) => Math.min(10, g + 1))}
          disabled={guests >= 10}
          accessibilityLabel="More guests"
        >
          <Text style={styles.sign}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}
// ...the same again for nights and tip, plus styles`,
      swift: `struct BookingForm: View {
    @State private var guests = 2
    @State private var nights = 1
    @State private var tip = 15

    var body: some View {
        Form {
            Stepper("Guests: \\(guests)", value: $guests, in: 1...10)
            Stepper("Nights: \\(nights)", value: $nights, in: 1...30)
            Stepper("Tip: \\(tip)%", value: $tip, in: 0...30, step: 5)
        }
    }
}

#Preview {
    BookingForm()
}`,
      check: "ios",
      note: "A stepper works with `Int`, unlike a slider. It also works with `Double`, for example `step: 0.5`."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-group r10">
  <div class="ios-row"><span class="label">Guests: <span data-out="guests" data-min="1" data-max="10">2</span></span><div class="ios-stepper"><button data-dec="guests" aria-label="Decrement guests"><i class="sym" data-s="minus"></i></button><button data-inc="guests" aria-label="Increment guests"><i class="sym" data-s="plus"></i></button></div></div>
  <div class="ios-row"><span class="label">Nights: <span data-out="nights" data-min="1" data-max="30">1</span></span><div class="ios-stepper"><button data-dec="nights" aria-label="Decrement nights"><i class="sym" data-s="minus"></i></button><button data-inc="nights" aria-label="Increment nights"><i class="sym" data-s="plus"></i></button></div></div>
  <div class="ios-row"><span class="label">Tip: <span data-out="tip" data-min="0" data-max="30">15</span>%</span><div class="ios-stepper"><button data-dec="tip" data-step="5" aria-label="Decrement tip"><i class="sym" data-s="minus"></i></button><button data-inc="tip" data-step="5" aria-label="Increment tip"><i class="sym" data-s="plus"></i></button></div></div>
</div>`,
      caption: "Tap − and +. Guests stops at 1 and 10. Tip moves in steps of 5."
    },
    { t: "p", text: "Sometimes the rule is more than a range. For example, the next value depends on stock in a shop. Then use `onIncrement` and `onDecrement`. You decide what each button does." },
    {
      t: "code",
      file: "QuantityStepper.swift",
      check: "ios",
      code: `struct QuantityStepper: View {
    @State private var quantity = 1
    let inStock = 4

    var body: some View {
        Stepper {
            Text("Quantity: \\(quantity)")
        } onIncrement: {
            if quantity < inStock { quantity += 1 }
        } onDecrement: {
            if quantity > 1 { quantity -= 1 }
        }
        .padding()
    }
}`,
      note: "With this form, SwiftUI does not know the limits, so both buttons always look active. Prefer `value:in:` when a range is enough."
    },

    { t: "h", text: "Gauge: showing a value" },
    { t: "p", text: "A slider lets the user **change** a value. A `Gauge` only **shows** a value inside a range, like a battery level or a fuel level. In React Native you usually draw this yourself with two `View`s and a percentage width.\n\nThe default gauge on iOS is a bar. `.gaugeStyle(.accessoryCircularCapacity)` makes a ring. These \"accessory\" styles were made for lock screen widgets, but they work in any view. For the progress of a task, like a download, use `ProgressView(value:)` instead." },
    {
      t: "compare",
      title: "A battery level",
      rnFile: "BatteryGauge.tsx",
      swiftFile: "BatteryGauge.swift",
      rn: `function BatteryGauge({ level }: { level: number }) {
  return (
    <View style={{ gap: 6 }}>
      <Text>Battery</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: \`\${level * 100}%\` }]} />
      </View>
      <Text>{Math.round(level * 100)}%</Text>
    </View>
  );
}
// ...a ring needs react-native-svg or a library`,
      swift: `struct BatteryGauge: View {
    var level = 0.72

    var body: some View {
        VStack(spacing: 32) {
            Gauge(value: level) {
                Text("Battery")
            } currentValueLabel: {
                Text(level, format: .percent)
            }
            .tint(.green)

            Gauge(value: level) {
                Text("Battery")
            } currentValueLabel: {
                Text(level * 100, format: .number.precision(.fractionLength(0)))
            }
            .gaugeStyle(.accessoryCircularCapacity)
            .tint(.green)
        }
        .padding()
    }
}

#Preview {
    BatteryGauge()
}`,
      check: "ios",
      note: "`Gauge(value:)` uses a range of `0...1` by default. For other numbers, pass `in:`, for example `Gauge(value: celsius, in: -10...40)`."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack stretch" style="--gap:6px">
  <span>Battery</span>
  <div class="ios-progress-bar" style="--p:72%;height:8px;border-radius:4px"><i class="bg-green"></i></div>
  <span class="t-subheadline secondary">72%</span>
</div>
<div class="hstack" style="justify-content:center"><div class="ios-gauge" style="--p:.72;--c:var(--ios-green)" data-label="72"></div></div>`,
      caption: "The default bar style, and `.accessoryCircularCapacity`. The ring shows the `currentValueLabel` in the middle and hides the `label`."
    },
    {
      t: "table",
      head: ["Style", "Looks like", "Shows"],
      rows: [
        ["`.automatic` / `.linearCapacity`", "A bar that fills from left to right", "Label above, value below, min and max labels at the ends"],
        ["`.accessoryLinearCapacity`", "A thinner bar", "Label above, value below in small grey text"],
        ["`.accessoryLinear`", "A thin track with a dot at the value", "Min and max labels"],
        ["`.accessoryCircularCapacity`", "A full ring that fills", "The value in the middle"],
        ["`.accessoryCircular`", "An open arc with a dot at the value", "The value in the middle, min and max under the arc"]
      ]
    },

    { t: "h", text: "A realistic screen: a coffee order" },
    { t: "p", text: "Here are all three controls in one `Form`. The slider picks a strength, the steppers pick numbers, and the gauge shows a value that is **computed** from the steppers. A computed property is a `var` with code instead of a stored value. SwiftUI runs it again each time `shots` or `cups` changes." },
    {
      t: "code",
      file: "CoffeeOrderView.swift",
      check: "ios",
      code: `struct CoffeeOrderView: View {
    @State private var strength = 0.5
    @State private var shots = 2
    @State private var cups = 1

    private var caffeine: Double {
        Double(shots * cups) * 64
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Strength") {
                    Slider(value: $strength) {
                        Text("Strength")
                    } minimumValueLabel: {
                        Text("Mild")
                    } maximumValueLabel: {
                        Text("Strong")
                    }
                }
                Section("Order") {
                    Stepper("Shots: \\(shots)", value: $shots, in: 1...4)
                    Stepper("Cups: \\(cups)", value: $cups, in: 1...6)
                }
                Section {
                    HStack {
                        Text("Caffeine (mg)")
                        Spacer()
                        Gauge(value: caffeine, in: 0...1536) {
                            Text("Caffeine")
                        } currentValueLabel: {
                            Text("\\(Int(caffeine))")
                        }
                        .gaugeStyle(.accessoryCircularCapacity)
                        .tint(caffeine > 400 ? Color.red : Color.green)
                    }
                } footer: {
                    Text("Each shot adds 64 mg.")
                }
            }
            .navigationTitle("Your coffee")
        }
    }
}

#Preview {
    CoffeeOrderView()
}`,
      note: "The gauge range ends at 1536, which is 4 shots × 6 cups × 64. The ring turns red above 400."
    },
    {
      t: "preview",
      height: 640,
      html: `<div class="ios-nav"><div class="large">Your coffee</div></div>
<div class="ios-list">
  <div class="ios-header">Strength</div>
  <div class="ios-group">
    <div class="ios-row"><span>Mild</span><input type="range" class="ios-slider" min="0" max="100" value="50" aria-label="Strength"><span>Strong</span></div>
  </div>
  <div class="ios-header">Order</div>
  <div class="ios-group">
    <div class="ios-row"><span class="label">Shots: <span data-out="shots" data-min="1" data-max="4">2</span></span><div class="ios-stepper"><button data-dec="shots" aria-label="Decrement shots"><i class="sym" data-s="minus"></i></button><button data-inc="shots" aria-label="Increment shots"><i class="sym" data-s="plus"></i></button></div></div>
    <div class="ios-row"><span class="label">Cups: <span data-out="cups" data-min="1" data-max="6">1</span></span><div class="ios-stepper"><button data-dec="cups" aria-label="Decrement cups"><i class="sym" data-s="minus"></i></button><button data-inc="cups" aria-label="Increment cups"><i class="sym" data-s="plus"></i></button></div></div>
  </div>
  <div class="ios-group" style="margin-top:24px">
    <div class="ios-row"><span class="label">Caffeine (mg)</span><div class="ios-gauge" style="--p:.083;--c:var(--ios-green)" data-label="128"></div></div>
  </div>
  <div class="ios-footer">Each shot adds 64 mg.</div>
</div>`,
      caption: "The slider and the steppers work here. In the real app the gauge also updates when you tap a stepper. This preview keeps the gauge at its starting value."
    },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`value` + `onValueChange`", "`value: $binding`", "One binding reads and writes. The state must be a `Double` (or `Float`)."],
        ["`minimumValue` / `maximumValue`", "`in: 0...100`", "One closed range. Without `in:` the range is `0...1`."],
        ["`step`", "`step: 1`", "Same idea. Without it the slider moves smoothly."],
        ["`onSlidingStart` / `onSlidingComplete`", "`onEditingChanged: { editing in }`", "`true` when the drag starts, `false` when it ends."],
        ["`minimumTrackTintColor`", "`.tint(.orange)`", "Colours the filled part of the track."],
        ["`maximumTrackTintColor`, `thumbTintColor`", "none", "The empty track is system grey and the thumb is white."],
        ["`disabled`", "`.disabled(true)`", "Works on any view, and on a whole `Form` or `Section`."],
        ["`accessibilityLabel`", "the `label` closure", "Not drawn on iOS, but read by VoiceOver."],
        ["icons in a row around the slider", "`minimumValueLabel:` / `maximumValueLabel:`", "Drawn at the two ends of the track."],
        ["two `Pressable`s with − and +", "`Stepper(\"Title\", value: $n, in: 1...10, step: 1)`", "Limits and grey buttons at the ends are built in."],
        ["a `View` with a percentage width", "`Gauge(value:in:)`", "Shows a value. Use `ProgressView(value:)` for task progress."]
      ]
    },
    { t: "warn", title: "A slider is not good for exact numbers", text: "It is hard to hit exactly 37 on a slider that goes from 0 to 100. If the exact number matters, like a quantity or an age, use a `Stepper` or a `TextField` with a number keyboard. A slider is good when \"about this much\" is enough, like volume or brightness." },

    {
      t: "exercise",
      title: "A text size setting",
      prompt: "Make a `TextSizeView` with a slider from 12 to 30 in steps of 1, starting at 17. Above the slider, show the text **Size: 17 pt** (the number follows the slider). Below the slider, show the sentence *The quick brown fox* in that font size.",
      hint: "Use `@State private var size = 17.0`. `Text(\"Size: \\(Int(size)) pt\")` shows the number. `.font(.system(size: size))` sets the font size from a `Double`.",
      solution: `struct TextSizeView: View {
    @State private var size = 17.0

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Size: \\(Int(size)) pt")
                .font(.headline)
            Slider(value: $size, in: 12...30, step: 1) {
                Text("Text size")
            }
            Text("The quick brown fox")
                .font(.system(size: size))
        }
        .padding()
    }
}

#Preview {
    TextSizeView()
}`,
      check: "ios",
      explain: "The same `size` state drives three things: the label, the slider and the font. You never copy the value between them."
    },
    {
      t: "exercise",
      title: "A quantity with a total price",
      prompt: "Make a `CartRow` with a `Stepper` for a quantity from 1 to 10. Each item costs 4.50 dollars. Under the stepper, show the total as money, for example **$9.00** for 2 items.",
      hint: "Keep `quantity` as an `Int`. Multiply `Double(quantity) * 4.5` and show it with `Text(total, format: .currency(code: \"USD\"))`.",
      solution: `struct CartRow: View {
    @State private var quantity = 1
    let price = 4.5

    private var total: Double {
        Double(quantity) * price
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Stepper("Quantity: \\(quantity)", value: $quantity, in: 1...10)
            Text(total, format: .currency(code: "USD"))
                .font(.title2.bold())
        }
        .padding()
    }
}

#Preview {
    CartRow()
}`,
      check: "ios",
      explain: "`total` is a computed property, so it is always correct. Never store a value that you can compute from other state."
    },
    {
      t: "quiz",
      q: "Your state is `@State private var age = 30`. Why does `Slider(value: $age, in: 18...99)` not compile?",
      options: ["`Slider` needs a decimal type like `Double`, and `age` is an `Int`", "A slider range must start at 0", "You must write `onValueChange:`", "`$age` must be written `age`"],
      answer: 0,
      why: "`Slider` only accepts `BinaryFloatingPoint` types. Use `30.0`, a custom `Binding(get:set:)`, or a `Stepper`, which accepts `Int`."
    },
    {
      t: "quiz",
      q: "You want to save the value to a server once, when the user lifts their finger. Where do you put the code?",
      options: ["In `.onChange(of: value)`", "In `onEditingChanged`, when the Bool is `false`", "In the `label` closure", "In `.task`"],
      answer: 1,
      why: "`onEditingChanged` gets `true` at the start of a drag and `false` at the end. `.onChange` runs on every small step."
    }
  ]
});

// ---------------------------------------------------------------------------
// Pickers & dates
// ---------------------------------------------------------------------------
GUIDE.add({
  id: "pickers",
  section: "inputs",
  order: 4,
  title: "Pickers & dates",
  navTitle: "Pickers & dates",
  rn: ["@react-native-picker/picker", "SegmentedControl", "ActionSheetIOS", "@react-native-community/datetimepicker"],
  swift: ["Picker", ".tag()", ".pickerStyle", "CaseIterable", "DatePicker", "ColorPicker", "MultiDatePicker"],
  summary: "One SwiftUI `Picker` replaces the picker package, segmented controls and action sheet menus. You change its look with one modifier. `DatePicker` replaces the date time picker package, and `ColorPicker` and `MultiDatePicker` are included.",
  minutes: 18,
  blocks: [
    { t: "h", text: "The basic picker" },
    { t: "p", text: "In React Native you install `@react-native-picker/picker`. You give it `selectedValue`, `onValueChange`, and one `Picker.Item` per option. Each item has a `label` (what the user sees) and a `value` (what you store).\n\nSwiftUI's `Picker` has the same two parts. The **label** is any view, usually a `Text`. The **value** is set with `.tag()`. A tag is a value that you attach to a view, so the picker knows which value each row stands for. The selection is a binding, like every SwiftUI input." },
    {
      t: "compare",
      title: "Choosing a size",
      rnFile: "SizePicker.tsx",
      swiftFile: "SizePicker.swift",
      rn: `import { useState } from "react";
import { Picker } from "@react-native-picker/picker";

export default function SizePicker() {
  const [size, setSize] = useState("medium");

  return (
    <Picker
      selectedValue={size}
      onValueChange={(value) => setSize(value)}
    >
      <Picker.Item label="Small" value="small" />
      <Picker.Item label="Medium" value="medium" />
      <Picker.Item label="Large" value="large" />
    </Picker>
  );
}`,
      swift: `import SwiftUI

struct SizePicker: View {
    @State private var size = "medium"

    var body: some View {
        Form {
            Picker("Size", selection: $size) {
                Text("Small").tag("small")
                Text("Medium").tag("medium")
                Text("Large").tag("large")
            }
        }
    }
}

#Preview {
    SizePicker()
}`,
      check: "ios",
      note: "The first argument, `\"Size\"`, is the picker's title. In a `Form` it is drawn on the left of the row. VoiceOver reads it too."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-group r10">
  <div class="ios-row"><span class="label">Size</span><span class="ios-menu-picker">Medium <i class="sym" data-s="chevron.down"></i></span></div>
</div>
<div class="hstack" style="justify-content:flex-end">
  <div class="ios-card p0" style="width:230px;border-radius:18px">
    <div class="ios-row"><i class="sym" data-s="checkmark" style="visibility:hidden"></i><span class="label">Small</span></div>
    <div class="ios-row"><i class="sym" data-s="checkmark"></i><span class="label">Medium</span></div>
    <div class="ios-row"><i class="sym" data-s="checkmark" style="visibility:hidden"></i><span class="label">Large</span></div>
  </div>
</div>`,
      caption: "Top: the picker row in the form. Below: the menu that opens when the user taps the row. The checkmark shows the current value."
    },
    { t: "rn", title: "It is not a wheel by default", text: "On iOS, the React Native picker draws a spinning wheel. SwiftUI's default is a **menu**: a row that shows the current value and opens a small menu when tapped. This is what most iOS apps use today. If you want the wheel, add `.pickerStyle(.wheel)`. You will see all the styles below." },

    { t: "h3", text: "Tags and the selection type" },
    { t: "p", text: "The rule is short: **the tag type must be exactly the selection type**. If `size` is a `String`, every tag must be a `String`. If the types do not match, no row is ever selected, and tapping a row does nothing.\n\nWhen you build rows with `ForEach`, you do not need `.tag()`. `ForEach` tags each row with its `id` for you. With `ForEach(sizes, id: \\.self)`, the id is the string itself, so it matches a `String` selection." },
    {
      t: "code",
      file: "ReminderPicker.swift",
      check: "ios",
      code: `struct ReminderPicker: View {
    // nil means "no reminder"
    @State private var minutes: Int? = nil

    var body: some View {
        Form {
            Picker("Remind me", selection: $minutes) {
                Text("Never").tag(Int?.none)
                Text("5 minutes before").tag(5)
                Text("15 minutes before").tag(15)
                Text("1 hour before").tag(60)
            }
        }
    }
}`,
      note: "The selection is an optional `Int?`. The \"Never\" row needs a tag of `nil` with the same type, written `Int?.none`. Since Xcode 16, `.tag(5)` also matches an `Int?` selection, so you no longer write `.tag(Optional(5))` like old tutorials do."
    },
    { t: "warn", title: "ForEach tags with the id, not the item", text: "Say you write `ForEach(people) { person in Text(person.name) }` and your state is `@State var chosen: Person?`. The rows are tagged with `person.id` (for example a `UUID`), not with the `Person`. The types do not match, so nothing is ever selected. Either store the id (`@State var chosenID: Person.ID?`) or add `.tag(person)` to each row. Xcode prints a warning in the console when the selection has no matching tag, so check the console when a picker does not react." },

    { t: "h", text: "Segmented controls" },
    { t: "p", text: "In React Native, a segmented control comes from another package, `@react-native-segmented-control/segmented-control`. It works with an **index** (0, 1, 2).\n\nIn SwiftUI it is the same `Picker` with `.pickerStyle(.segmented)`. It works with the **value** itself, so you do not convert an index back to a value." },
    {
      t: "compare",
      title: "Day, week or month",
      rnFile: "StepsRange.tsx",
      swiftFile: "StepsRange.swift",
      rn: `import SegmentedControl from "@react-native-segmented-control/segmented-control";

const RANGES = ["Day", "Week", "Month"];

export default function StepsRange() {
  const [index, setIndex] = useState(0);

  return (
    <View style={{ padding: 16, gap: 16, alignItems: "center" }}>
      <SegmentedControl
        style={{ alignSelf: "stretch" }}
        values={RANGES}
        selectedIndex={index}
        onChange={(e) => setIndex(e.nativeEvent.selectedSegmentIndex)}
      />
      <Text>Steps for one {RANGES[index].toLowerCase()}</Text>
    </View>
  );
}`,
      swift: `struct StepsRange: View {
    @State private var range = "Day"
    let ranges = ["Day", "Week", "Month"]

    var body: some View {
        VStack(spacing: 16) {
            Picker("Range", selection: $range) {
                ForEach(ranges, id: \\.self) { range in
                    Text(range)
                }
            }
            .pickerStyle(.segmented)

            Text("Steps for one \\(range.lowercased())")
        }
        .padding()
    }
}

#Preview {
    StepsRange()
}`,
      check: "ios",
      note: "A segmented picker hides its title. Keep the title anyway, because VoiceOver reads it."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="vstack stretch" style="--gap:16px">
  <div class="ios-seg" data-bind="range"><button aria-pressed="true">Day</button><button>Week</button><button>Month</button></div>
  <div class="center" data-case="range:Day">Steps for one day</div>
  <div class="center" data-case="range:Week" hidden>Steps for one week</div>
  <div class="center" data-case="range:Month" hidden>Steps for one month</div>
</div>`,
      caption: "Tap a segment. The text below reads the same `range` state."
    },
    { t: "tip", title: "Two to five short words", text: "A segmented control has no scrolling, so every option must fit on one line. Use it for two to five short options. For more options, use the menu style." },

    { t: "h", text: "A picker driven by an enum" },
    { t: "p", text: "In TypeScript you might keep the options in an object and use `Object.entries` to make the items. In Swift the best tool is an **enum**. An enum is a type with a fixed list of cases.\n\nAdd two protocols to the enum. `CaseIterable` gives you `allCases`, an array of every case. `Identifiable` with `var id: Self { self }` makes each case its own id. Then `ForEach(SortOrder.allCases)` tags each row with the case, which matches the selection type exactly." },
    {
      t: "compare",
      title: "Sort order as an enum",
      rnFile: "SortPicker.tsx",
      swiftFile: "SortPicker.swift",
      rn: `const SORTS = {
  newest: "Newest first",
  price: "Lowest price",
  rating: "Best rating",
} as const;
type Sort = keyof typeof SORTS;

export default function SortPicker() {
  const [sort, setSort] = useState<Sort>("newest");

  return (
    <Picker selectedValue={sort} onValueChange={(v: Sort) => setSort(v)}>
      {Object.entries(SORTS).map(([value, label]) => (
        <Picker.Item key={value} label={label} value={value} />
      ))}
    </Picker>
  );
}`,
      swift: `enum SortOrder: String, CaseIterable, Identifiable {
    case newest, price, rating

    var id: Self { self }

    var title: String {
        switch self {
        case .newest: "Newest first"
        case .price: "Lowest price"
        case .rating: "Best rating"
        }
    }
}

struct SortPicker: View {
    @State private var sort = SortOrder.newest

    var body: some View {
        Form {
            Picker("Sort by", selection: $sort) {
                ForEach(SortOrder.allCases) { order in
                    Text(order.title)
                }
            }
            Text("Saved value: \\(sort.rawValue)")
        }
    }
}`,
      check: "ios",
      note: "`String` after the enum name gives each case a **raw value**, here `\"newest\"`, `\"price\"` and `\"rating\"`. It is useful when you save the choice or send it to a server."
    },
    { t: "p", text: "On iOS, React Native apps often show a list of choices with `ActionSheetIOS`. In SwiftUI, put a `Picker` inside a `Menu`. The menu shows every option with a checkmark next to the current one, and you write no index code." },
    {
      t: "compare",
      title: "Action sheet → Menu with a Picker",
      rnFile: "SortButton.tsx",
      swiftFile: "ProductList.swift",
      rn: `const KEYS: Sort[] = ["newest", "price", "rating"];

function SortButton({ setSort }: { setSort: (s: Sort) => void }) {
  return (
    <Button
      title="Sort"
      onPress={() =>
        ActionSheetIOS.showActionSheetWithOptions(
          {
            options: ["Newest first", "Lowest price", "Best rating", "Cancel"],
            cancelButtonIndex: 3,
          },
          (index) => {
            if (index !== 3) setSort(KEYS[index]);
          }
        )
      }
    />
  );
}`,
      swift: `enum SortOrder: String, CaseIterable, Identifiable {
    case newest = "Newest first"
    case price = "Lowest price"
    case rating = "Best rating"

    var id: Self { self }
}

struct ProductList: View {
    @State private var sort = SortOrder.newest

    var body: some View {
        NavigationStack {
            List {
                Text("Sorted by \\(sort.rawValue)")
            }
            .navigationTitle("Products")
            .toolbar {
                Menu("Sort") {
                    Picker("Sort by", selection: $sort) {
                        ForEach(SortOrder.allCases) { order in
                            Text(order.rawValue)
                        }
                    }
                }
            }
        }
    }
}`,
      check: "ios",
      note: "Here the raw values are the titles, which saves the `title` property. This is fine for a small app. If you translate the app, keep a separate `title`."
    },

    { t: "h", text: "Picker styles" },
    { t: "p", text: "The same `Picker` can look very different. You choose the look with `.pickerStyle()`, and the rest of the code stays the same.\n\n`.menu` is the default in a `Form` and in a toolbar. `.segmented` is the bar you saw above. `.wheel` is the spinning wheel. `.inline` shows every option as a row in the list, with a checkmark next to the selected one. `.navigationLink` shows one row that pushes a new screen with the options. It needs a `NavigationStack` around it." },
    {
      t: "code",
      file: "PickerStylesView.swift",
      check: "ios",
      code: `struct PickerStylesView: View {
    @State private var size = "Medium"
    @State private var country = "Canada"
    let sizes = ["Small", "Medium", "Large"]
    let countries = ["Canada", "France", "Japan", "Kenya", "Mexico"]

    var body: some View {
        NavigationStack {
            Form {
                Section("Wheel") {
                    Picker("Size", selection: $size) {
                        ForEach(sizes, id: \\.self) { Text($0) }
                    }
                    .pickerStyle(.wheel)
                }
                Section("Inline") {
                    Picker("Size", selection: $size) {
                        ForEach(sizes, id: \\.self) { Text($0) }
                    }
                    .pickerStyle(.inline)
                    .labelsHidden()
                }
                Section("Navigation link") {
                    Picker("Country", selection: $country) {
                        ForEach(countries, id: \\.self) { Text($0) }
                    }
                    .pickerStyle(.navigationLink)
                }
            }
            .navigationTitle("Picker styles")
        }
    }
}

#Preview {
    PickerStylesView()
}`,
      note: "`{ Text($0) }` is a short closure. `$0` is the first argument, here each string. It is the same as `{ size in Text(size) }`."
    },
    {
      t: "preview",
      height: 780,
      html: `<div class="ios-screen" data-screen="styles">
  <div class="ios-nav"><div class="large">Picker styles</div></div>
  <div class="ios-list">
    <div class="ios-header">Wheel</div>
    <div class="ios-group">
      <div class="ios-wheel"><div>Small</div><div class="sel">Medium</div><div>Large</div></div>
    </div>
    <div class="ios-header">Inline</div>
    <div class="ios-group">
      <div class="ios-row"><span class="label">Small</span></div>
      <div class="ios-row"><span class="label">Medium</span><i class="sym c-blue" data-s="checkmark"></i></div>
      <div class="ios-row"><span class="label">Large</span></div>
    </div>
    <div class="ios-header">Navigation link</div>
    <div class="ios-group">
      <button class="ios-row" data-go="countries"><span class="label">Country</span><span class="value">Canada</span><i class="sym chev" data-s="chevron.right"></i></button>
    </div>
  </div>
</div>
<div class="ios-screen" data-screen="countries">
  <div class="ios-nav"><div class="bar"><div class="lead"><button class="navbtn" data-go="back"><i class="sym" data-s="chevron.left"></i>Picker styles</button></div><div class="title">Country</div><div class="trail"></div></div></div>
  <div class="ios-list">
    <div class="ios-group">
      <div class="ios-row"><span class="label">Canada</span><i class="sym c-blue" data-s="checkmark"></i></div>
      <div class="ios-row"><span class="label">France</span></div>
      <div class="ios-row"><span class="label">Japan</span></div>
      <div class="ios-row"><span class="label">Kenya</span></div>
      <div class="ios-row"><span class="label">Mexico</span></div>
    </div>
  </div>
</div>`,
      caption: "Tap **Country** to push the list of options, then tap the back button. In the real app, tapping a country selects it and goes back."
    },
    {
      t: "table",
      head: ["Style", "Use it for"],
      rows: [
        ["`.menu` (default)", "Most pickers. Compact, and works with long lists."],
        ["`.segmented`", "Two to five short options that change what the screen shows."],
        ["`.wheel`", "Values in a natural order, like hours or sizes. Takes a lot of space."],
        ["`.inline`", "A short list where the user should see every option at once, like a settings choice."],
        ["`.navigationLink`", "A long list, like countries. The options get a full screen."],
        ["`.palette`", "A row of icons or colours inside a `Menu` (iOS 17+)."]
      ]
    },

    { t: "h", text: "DatePicker" },
    { t: "p", text: "In React Native you use `@react-native-community/datetimepicker`. Its `onChange` gives you an event and an optional date, and you set the state yourself.\n\nSwiftUI's `DatePicker` takes a title and a binding to a `Date`. A `Date` is one moment in time, like JavaScript's `Date`. Two more options matter:\n\n`displayedComponents` chooses what the user can edit: `.date`, `.hourAndMinute`, or both. It replaces `mode`.\n\n`in:` is the allowed range. It replaces `minimumDate` and `maximumDate`." },
    {
      t: "compare",
      title: "A delivery time, from now on",
      rnFile: "DeliveryTime.tsx",
      swiftFile: "DeliveryTime.swift",
      rn: `import DateTimePicker from "@react-native-community/datetimepicker";

export default function DeliveryTime() {
  const [date, setDate] = useState(new Date());

  return (
    <View style={styles.row}>
      <Text style={styles.label}>Delivery</Text>
      <DateTimePicker
        value={date}
        mode="datetime"
        display="compact"
        minimumDate={new Date()}
        onChange={(event, selected) => {
          if (selected) setDate(selected);
        }}
      />
    </View>
  );
}`,
      swift: `struct DeliveryTime: View {
    @State private var date = Date.now

    var body: some View {
        Form {
            DatePicker(
                "Delivery",
                selection: $date,
                in: Date.now...,
                displayedComponents: [.date, .hourAndMinute]
            )
        }
    }
}

#Preview {
    DeliveryTime()
}`,
      check: "ios",
      note: "`Date.now...` is a range with a start and no end: \"from now on\". Leave out `displayedComponents` and you get the date and the time, the same as here."
    },
    { t: "p", text: "Change the look with `.datePickerStyle()`. `.compact` (the default) shows small grey buttons that open a pop-up. `.graphical` shows a full calendar. `.wheel` shows spinning wheels." },
    {
      t: "code",
      file: "DateStyles.swift",
      check: "view",
      ctx: "    @State private var start = Date.now",
      code: `        Form {
            // Small buttons that open a pop-up (the default)
            DatePicker("Start", selection: $start)
                .datePickerStyle(.compact)

            // A full month calendar
            DatePicker("Start", selection: $start, displayedComponents: .date)
                .datePickerStyle(.graphical)

            // Wheels, like a clock
            DatePicker("Start", selection: $start, displayedComponents: .hourAndMinute)
                .datePickerStyle(.wheel)
                .labelsHidden()
        }`
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-seg" data-bind="dstyle"><button aria-pressed="true">Compact</button><button>Graphical</button><button>Wheel</button></div>
<div data-case="dstyle:Compact">
  <div class="ios-group r10"><div class="ios-row"><span class="label">Start</span><span class="ios-date"><span>Dec 30, 2026</span><span>9:41 AM</span></span></div></div>
</div>
<div data-case="dstyle:Graphical" hidden>
  <div class="ios-group r10 pad">${calendarHTML([30], [])}</div>
</div>
<div data-case="dstyle:Wheel" hidden>
  <div class="ios-group r10"><div class="hstack" style="--gap:0">
    <div class="ios-wheel grow"><div>7</div><div>8</div><div class="sel">9</div><div>10</div><div>11</div></div>
    <div class="ios-wheel grow"><div>39</div><div>40</div><div class="sel">41</div><div>42</div><div>43</div></div>
    <div class="ios-wheel grow"><div class="sel">AM</div><div>PM</div><div>&nbsp;</div></div>
  </div></div>
</div>`,
      caption: "Use the segmented control to switch between the three styles. Today, 30 December, is selected in the calendar."
    },
    { t: "rn", title: "The display prop, mapped", text: "`display=\"compact\"` becomes `.compact`. `display=\"inline\"` becomes `.graphical`. `display=\"spinner\"` becomes `.wheel`. There is no separate Android look to think about." },

    { t: "h", text: "Date ranges and showing dates" },
    { t: "p", text: "There are three kinds of range. `Date.now...` means from now on (a booking). `...Date.now` means up to now (a birthday). `start...end` means between two dates.\n\nThe range can come from other state. In this example the check-out date must be at least one day after check-in. When check-in moves, `.onChange` moves check-out too, so the two dates always make sense." },
    {
      t: "compare",
      title: "Check-in and check-out",
      rnFile: "TripDates.tsx",
      swiftFile: "TripDates.swift",
      rn: `import { addDays } from "date-fns";

export default function TripDates() {
  const [checkIn, setCheckIn] = useState(new Date());
  const [checkOut, setCheckOut] = useState(addDays(new Date(), 1));

  return (
    <View style={styles.form}>
      <DateTimePicker
        value={checkIn}
        mode="date"
        minimumDate={new Date()}
        onChange={(_, d) => {
          if (!d) return;
          setCheckIn(d);
          if (checkOut < addDays(d, 1)) setCheckOut(addDays(d, 1));
        }}
      />
      <DateTimePicker
        value={checkOut}
        mode="date"
        minimumDate={addDays(checkIn, 1)}
        onChange={(_, d) => d && setCheckOut(d)}
      />
      <Text>{checkIn.toLocaleDateString()} to {checkOut.toLocaleDateString()}</Text>
    </View>
  );
}`,
      swift: `struct TripDates: View {
    @State private var checkIn = Date.now
    @State private var checkOut = Date.now.addingTimeInterval(24 * 60 * 60)

    private var earliestCheckOut: Date {
        Calendar.current.date(byAdding: .day, value: 1, to: checkIn) ?? checkIn
    }

    var body: some View {
        Form {
            DatePicker("Check-in", selection: $checkIn,
                       in: Date.now..., displayedComponents: .date)
            DatePicker("Check-out", selection: $checkOut,
                       in: earliestCheckOut..., displayedComponents: .date)
            Text("\\(checkIn.formatted(date: .abbreviated, time: .omitted)) to \\(checkOut.formatted(date: .abbreviated, time: .omitted))")
                .foregroundStyle(.secondary)
        }
        .onChange(of: checkIn) { _, _ in
            if checkOut < earliestCheckOut {
                checkOut = earliestCheckOut
            }
        }
    }
}`,
      check: "ios",
      note: "`Calendar.current.date(byAdding:value:to:)` adds one calendar day. It is safer than adding 24 hours, because some days have 23 or 25 hours when the clocks change."
    },
    { t: "p", text: "To show a date, use `.formatted()` or `Text(date, format:)`. The result follows the user's language and region. These are the results on a phone set to US English, for 30 December 2026 at 9:41 in the morning:" },
    {
      t: "table",
      head: ["Code", "Result"],
      rows: [
        ["`date.formatted(date: .long, time: .omitted)`", "December 30, 2026"],
        ["`date.formatted(date: .abbreviated, time: .omitted)`", "Dec 30, 2026"],
        ["`date.formatted(date: .numeric, time: .omitted)`", "12/30/2026"],
        ["`date.formatted(date: .omitted, time: .shortened)`", "9:41 AM"],
        ["`date.formatted(date: .abbreviated, time: .shortened)`", "Dec 30, 2026 at 9:41 AM"],
        ["`date.formatted(.dateTime.weekday(.wide).day().month(.wide))`", "Wednesday, December 30"],
        ["`tomorrow.formatted(.relative(presentation: .named))`", "tomorrow"]
      ]
    },
    { t: "tip", title: "No date library needed", text: "In React Native you often add `date-fns` or `dayjs`. In Swift, `Calendar` does date maths (add days, compare days) and `.formatted()` does display. A German phone shows the first row as \"30. Dezember 2026\" with no extra code." },
    { t: "warn", title: "A Date always has a time", text: "With `displayedComponents: .date`, the user only sees the day, but the `Date` still stores a time. Two dates on the same day are not equal with `==`. To compare days, use `Calendar.current.isDate(a, inSameDayAs: b)`. To get the start of the day, use `Calendar.current.startOfDay(for: date)`." },

    { t: "h", text: "ColorPicker, MultiDatePicker and photos" },
    { t: "p", text: "React Native has no colour picker. You add a library and build the sheet yourself. SwiftUI has `ColorPicker`. It draws a row with a colour circle. Tapping the circle opens the system colour sheet, with a grid, a spectrum and sliders.\n\n`MultiDatePicker` (iOS 16+) is a calendar where the user can pick **many** days. The selection is a `Set<DateComponents>`. A `Set` is a collection with no order and no duplicates. `DateComponents` holds the parts of a date, like year, month and day, without a time." },
    {
      t: "code",
      file: "ThemeSettings.swift",
      check: "ios",
      code: `struct ThemeSettings: View {
    @State private var accent = Color.blue
    @State private var daysOff: Set<DateComponents> = []

    var body: some View {
        Form {
            Section("Theme") {
                ColorPicker("Accent colour", selection: $accent, supportsOpacity: false)
            }
            Section("Days off") {
                MultiDatePicker("Days off", selection: $daysOff, in: Date.now...)
                Text("\\(daysOff.count) days selected")
            }
        }
        .tint(accent)
    }
}

#Preview {
    ThemeSettings()
}`,
      note: "`.tint(accent)` on the whole form colours the calendar and every other control with the colour the user picked."
    },
    { t: "tip", title: "Picking photos", text: "Choosing a photo from the library is not a `Picker`. SwiftUI uses `PhotosPicker` for that, which replaces `expo-image-picker`. It is on the [Camera, photos, location & haptics](#device-apis) page." },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`selectedValue` + `onValueChange`", "`Picker(\"Title\", selection: $value)`", "One binding. The title is used by the form row and by VoiceOver."],
        ["`<Picker.Item label value />`", "`Text(\"Label\").tag(value)`", "The tag type must match the selection type."],
        ["`items.map(...)`", "`ForEach(items, id: \\.self) { Text($0) }`", "`ForEach` tags each row with its id."],
        ["the iOS wheel look", "`.pickerStyle(.wheel)`", "The SwiftUI default is `.menu`."],
        ["`SegmentedControl` `values` / `selectedIndex`", "`.pickerStyle(.segmented)`", "Stores the value, not an index."],
        ["`ActionSheetIOS.showActionSheetWithOptions`", "`Menu { Picker { } }`", "Shows a checkmark next to the current value."],
        ["`<DateTimePicker value onChange />`", "`DatePicker(\"Title\", selection: $date)`", "The binding replaces the event handler."],
        ["`mode=\"date\"` / `\"time\"` / `\"datetime\"`", "`displayedComponents: .date` / `.hourAndMinute` / both", "Both is the default."],
        ["`display=\"compact\"` / `\"inline\"` / `\"spinner\"`", "`.datePickerStyle(.compact)` / `.graphical` / `.wheel`", "`.compact` is the default."],
        ["`minimumDate` / `maximumDate`", "`in: start...` / `in: ...end` / `in: start...end`", "Ranges of `Date`."],
        ["a colour picker library", "`ColorPicker(\"Title\", selection: $color)`", "`supportsOpacity: false` hides the opacity slider."],
        ["several date pickers, or a calendar library", "`MultiDatePicker(\"Title\", selection: $days)`", "The selection is a `Set<DateComponents>`."],
        ["`expo-image-picker`", "`PhotosPicker`", "See [the device APIs page](#device-apis)."]
      ]
    },

    {
      t: "exercise",
      title: "A pizza order",
      prompt: "Make a `PizzaOrder` view with a `Form`. Add an enum `Crust` with the cases `thin`, `classic` and `deep`, and show it as a **segmented** picker. Below it, add a `DatePicker` called **Ready at** that shows only the time and does not allow times in the past.",
      hint: "Give the enum `String, CaseIterable, Identifiable` and `var id: Self { self }`. For the time, use `displayedComponents: .hourAndMinute` and `in: Date.now...`.",
      solution: `enum Crust: String, CaseIterable, Identifiable {
    case thin, classic, deep
    var id: Self { self }
}

struct PizzaOrder: View {
    @State private var crust = Crust.classic
    @State private var readyAt = Date.now

    var body: some View {
        Form {
            Picker("Crust", selection: $crust) {
                ForEach(Crust.allCases) { crust in
                    Text(crust.rawValue.capitalized)
                }
            }
            .pickerStyle(.segmented)

            DatePicker("Ready at", selection: $readyAt,
                       in: Date.now..., displayedComponents: .hourAndMinute)
        }
    }
}

#Preview {
    PizzaOrder()
}`,
      check: "ios",
      explain: "`rawValue.capitalized` turns `\"thin\"` into `\"Thin\"`. The rows are tagged with the `Crust` cases, because the enum is `Identifiable` with itself as the id."
    },
    {
      t: "quiz",
      q: "You put a `Picker` in a `Form` and add no style. What does the user see on iOS?",
      options: ["A spinning wheel, like React Native", "A row with the current value that opens a menu", "A segmented control", "A new screen with the options"],
      answer: 1,
      why: "The default style in a form is `.menu`. Add `.pickerStyle(.wheel)` for a wheel or `.pickerStyle(.segmented)` for a segmented control."
    },
    {
      t: "quiz",
      q: "Your selection is `@State private var plan = Plan.free`, where `Plan` is an enum. You write `Text(\"Pro\").tag(\"pro\")`. What happens when the user taps **Pro**?",
      options: ["`plan` becomes `.pro`", "The app crashes", "Nothing is selected, because the tag is a `String` and the selection is a `Plan`", "It does not compile"],
      answer: 2,
      why: "Tags are matched by type and value. A `String` tag can never match a `Plan` selection. Write `.tag(Plan.pro)`, or use `ForEach(Plan.allCases)` with an `Identifiable` enum."
    }
  ]
});

// ---------------------------------------------------------------------------
// Building a form
// ---------------------------------------------------------------------------
GUIDE.add({
  id: "forms",
  section: "inputs",
  order: 5,
  title: "Building a form",
  navTitle: "Building a form",
  rn: ["ScrollView form", "react-hook-form", "InputAccessoryView", "KeyboardAvoidingView", "ref.focus()"],
  swift: ["Form", "Section", "LabeledContent", "@FocusState", "ToolbarItemGroup(placement: .keyboard)", ".formStyle"],
  summary: "A full sign-up form, from rows to validation to submitting. `Form` and `Section` replace a `ScrollView` of hand-built rows. Computed properties replace react-hook-form, and `@FocusState` replaces input refs.",
  minutes: 20,
  blocks: [
    { t: "h", text: "From hand-built rows to Form" },
    { t: "p", text: "In React Native, a settings or sign-up screen is a `ScrollView` with many hand-built parts: a header `Text`, a white `View` with rounded corners, inputs, thin separator lines, and a footer `Text`. You style every part, and you add `KeyboardAvoidingView` so the keyboard does not cover the inputs.\n\nIn SwiftUI you write `Form` and put `Section`s inside it. `Form` draws the grey background, the rounded groups, the separators, the headers and the footers. It scrolls, and it moves the focused field above the keyboard. Each control inside it gets the standard iOS row look." },
    {
      t: "compare",
      title: "A small profile form",
      rnFile: "ProfileForm.tsx",
      swiftFile: "ProfileForm.swift",
      rn: `export default function ProfileForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [reminders, setReminders] = useState(true);

  return (
    <ScrollView style={styles.screen} keyboardShouldPersistTaps="handled">
      <Text style={styles.header}>PROFILE</Text>
      <View style={styles.group}>
        <TextInput style={styles.input} placeholder="Name"
          value={name} onChangeText={setName} />
        <View style={styles.separator} />
        <TextInput style={styles.input} placeholder="Email"
          value={email} onChangeText={setEmail}
          keyboardType="email-address" autoCapitalize="none" />
      </View>
      <View style={styles.group}>
        <View style={styles.row}>
          <Text style={styles.label}>Daily reminders</Text>
          <Switch value={reminders} onValueChange={setReminders} />
        </View>
      </View>
      <Text style={styles.footer}>We send one reminder at 9 AM.</Text>
    </ScrollView>
  );
}
// ...about 40 lines of styles`,
      swift: `struct ProfileForm: View {
    @State private var name = ""
    @State private var email = ""
    @State private var reminders = true

    var body: some View {
        NavigationStack {
            Form {
                Section("Profile") {
                    TextField("Name", text: $name)
                    TextField("Email", text: $email)
                        .keyboardType(.emailAddress)
                        .textInputAutocapitalization(.never)
                }
                Section {
                    Toggle("Daily reminders", isOn: $reminders)
                } footer: {
                    Text("We send one reminder at 9 AM.")
                }
            }
            .navigationTitle("Profile")
        }
    }
}

#Preview {
    ProfileForm()
}`,
      check: "ios",
      note: "`Section(\"Profile\")` makes a header. For a footer, or for a header that is more than a string, use the `Section { } header: { } footer: { }` form."
    },
    {
      t: "preview",
      height: 520,
      html: `<div class="ios-nav"><div class="large">Profile</div></div>
<div class="ios-list">
  <div class="ios-header">Profile</div>
  <div class="ios-group">
    <div class="ios-row"><input class="ios-field" placeholder="Name" aria-label="Name"></div>
    <div class="ios-row"><input class="ios-field" placeholder="Email" aria-label="Email" type="email"></div>
  </div>
  <div class="ios-group" style="margin-top:24px">
    <div class="ios-row"><span class="label">Daily reminders</span><button class="ios-toggle" role="switch" aria-checked="true" aria-label="Daily reminders"></button></div>
  </div>
  <div class="ios-footer">We send one reminder at 9 AM.</div>
</div>`,
      caption: "You can type in the fields and flip the switch. Every colour, corner and separator comes from `Form`."
    },
    { t: "rn", title: "Form is a List", text: "Inside, `Form` is a scrolling list with the grouped style. So everything you learn on the [FlatList → List](#flatlist) page also works in a form: sections, `ForEach`, swipe actions and row modifiers. You do not need a `ScrollView` or a `KeyboardAvoidingView` around it." },

    { t: "h", text: "A full sign-up form" },
    { t: "p", text: "Here is a real sign-up screen with every common control. Each one has its own page if you want the details: [TextField and SecureField](#text-input), [Toggle](#switch), [Stepper](#slider), and [Picker and DatePicker](#pickers).\n\nNotice the modifiers on the text fields. `.textContentType` tells iOS what the field holds, so it can offer AutoFill (saved names, emails and strong passwords). `.keyboardType` picks the keyboard. `.autocorrectionDisabled()` stops iOS from \"fixing\" an email address." },
    {
      t: "code",
      file: "SignUpForm.swift",
      check: "ios",
      code: `enum Units: String, CaseIterable, Identifiable {
    case metric = "Metric"
    case imperial = "Imperial"
    var id: Self { self }
}

struct SignUpForm: View {
    @State private var name = ""
    @State private var email = ""
    @State private var password = ""
    @State private var birthday = Calendar.current.date(byAdding: .year, value: -25, to: .now) ?? .now
    @State private var units = Units.metric
    @State private var weeklyGoal = 3
    @State private var newsletter = false

    var body: some View {
        NavigationStack {
            Form {
                Section("Account") {
                    TextField("Name", text: $name)
                        .textContentType(.name)
                    TextField("Email", text: $email)
                        .textContentType(.emailAddress)
                        .keyboardType(.emailAddress)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                    SecureField("Password", text: $password)
                        .textContentType(.newPassword)
                }
                Section("About you") {
                    DatePicker("Birthday", selection: $birthday,
                               in: ...Date.now, displayedComponents: .date)
                    Picker("Units", selection: $units) {
                        ForEach(Units.allCases) { Text($0.rawValue) }
                    }
                    Stepper("Workouts a week: \\(weeklyGoal)", value: $weeklyGoal, in: 1...7)
                }
                Section {
                    Toggle("Send me tips by email", isOn: $newsletter)
                } footer: {
                    Text("You can change this later in Settings.")
                }
                Section {
                    Button("Create account") {
                        print("Create account for \\(email)")
                    }
                }
            }
            .navigationTitle("Sign up")
        }
    }
}

#Preview {
    SignUpForm()
}`,
      note: "`.newPassword` tells iOS that this is a new password, so AutoFill can suggest a strong one. For a login screen, use `.password` instead."
    },
    {
      t: "preview",
      html: `<div class="ios-nav"><div class="large">Sign up</div></div>
<div class="ios-list">
  <div class="ios-header">Account</div>
  <div class="ios-group">
    <div class="ios-row"><input class="ios-field" placeholder="Name" aria-label="Name"></div>
    <div class="ios-row"><input class="ios-field" placeholder="Email" aria-label="Email" type="email"></div>
    <div class="ios-row"><input class="ios-field" placeholder="Password" aria-label="Password" type="password"></div>
  </div>
  <div class="ios-header">About you</div>
  <div class="ios-group">
    <div class="ios-row"><span class="label">Birthday</span><span class="ios-date"><span>Dec 30, 2001</span></span></div>
    <div class="ios-row"><span class="label">Units</span><span class="ios-menu-picker">Metric <i class="sym" data-s="chevron.down"></i></span></div>
    <div class="ios-row"><span class="label">Workouts a week: <span data-out="goal" data-min="1" data-max="7">3</span></span><div class="ios-stepper"><button data-dec="goal" aria-label="Decrement workouts"><i class="sym" data-s="minus"></i></button><button data-inc="goal" aria-label="Increment workouts"><i class="sym" data-s="plus"></i></button></div></div>
  </div>
  <div class="ios-group" style="margin-top:24px">
    <div class="ios-row"><span class="label">Send me tips by email</span><button class="ios-toggle" role="switch" aria-checked="false" aria-label="Send me tips by email"></button></div>
  </div>
  <div class="ios-footer">You can change this later in Settings.</div>
  <div class="ios-group" style="margin-top:24px">
    <button class="ios-row action">Create account</button>
  </div>
</div>`,
      caption: "The fields, the stepper and the switch work. A `Button` in a form is drawn as a blue row."
    },

    { t: "h", text: "Validation" },
    { t: "p", text: "In React Native you often use react-hook-form. You register each field with a `Controller`, write `rules`, and read `formState.errors` and `formState.isValid`.\n\nSwiftUI needs no library. Write each rule as a **computed property**: a `var` with code that SwiftUI runs again on every redraw. Every keystroke changes the state, the view redraws, and the error text appears or disappears. Then use `.disabled(!isValid)` on the button.\n\nOne detail makes the form friendlier: return no error while a field is still empty. The user should not see red text before they start typing." },
    {
      t: "compare",
      title: "react-hook-form → computed properties",
      rnFile: "SignUp.tsx",
      swiftFile: "SignUpValidation.swift",
      rn: `import { Controller, useForm } from "react-hook-form";

type Values = { email: string; password: string };

export default function SignUp() {
  const { control, handleSubmit, formState: { errors, isValid } } =
    useForm<Values>({ mode: "onChange", defaultValues: { email: "", password: "" } });

  return (
    <View style={styles.form}>
      <Controller
        control={control}
        name="email"
        rules={{ required: true, pattern: /\\S+@\\S+\\.\\S+/ }}
        render={({ field: { onChange, value } }) => (
          <TextInput value={value} onChangeText={onChange} placeholder="Email" />
        )}
      />
      {errors.email && <Text style={styles.error}>Enter a valid email.</Text>}
      <Controller
        control={control}
        name="password"
        rules={{ required: true, minLength: 8 }}
        render={({ field: { onChange, value } }) => (
          <TextInput value={value} onChangeText={onChange}
            secureTextEntry placeholder="Password" />
        )}
      />
      {errors.password && <Text style={styles.error}>Use at least 8 characters.</Text>}
      <Button title="Create account" disabled={!isValid}
        onPress={handleSubmit(onSubmit)} />
    </View>
  );
}`,
      swift: `struct SignUpValidation: View {
    @State private var email = ""
    @State private var password = ""

    private var emailError: String? {
        if email.isEmpty { return nil }
        let looksValid = email.contains("@") && email.contains(".")
        return looksValid ? nil : "Enter a valid email."
    }

    private var passwordError: String? {
        if password.isEmpty { return nil }
        return password.count >= 8 ? nil : "Use at least 8 characters."
    }

    private var isValid: Bool {
        !email.isEmpty && !password.isEmpty
            && emailError == nil && passwordError == nil
    }

    var body: some View {
        Form {
            Section {
                VStack(alignment: .leading, spacing: 4) {
                    TextField("Email", text: $email)
                        .keyboardType(.emailAddress)
                        .textInputAutocapitalization(.never)
                    if let emailError {
                        Text(emailError)
                            .font(.footnote)
                            .foregroundStyle(.red)
                    }
                }
                VStack(alignment: .leading, spacing: 4) {
                    SecureField("Password", text: $password)
                    if let passwordError {
                        Text(passwordError)
                            .font(.footnote)
                            .foregroundStyle(.red)
                    }
                }
            }
            Section {
                Button("Create account") {
                    print("Submit \\(email)")
                }
                .disabled(!isValid)
            }
        }
    }
}`,
      check: "ios",
      note: "`if let emailError { }` runs only when `emailError` is not `nil`, and gives you the `String` inside. It is like `{errors.email && ...}` in JSX."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-group r10">
  <div class="ios-row"><div class="vstack leading" style="--gap:4px"><span>ada@example</span><span class="t-footnote c-red">Enter a valid email.</span></div></div>
  <div class="ios-row"><div class="vstack leading" style="--gap:4px"><span>•••••</span><span class="t-footnote c-red">Use at least 8 characters.</span></div></div>
</div>
<div class="ios-group r10">
  <button class="ios-row action" disabled style="opacity:.35">Create account</button>
</div>`,
      caption: "An email without a dot and a 5-letter password. Both errors show, and the disabled button is grey."
    },
    { t: "tip", title: "Keep rules out of the view", text: "When a form grows, move the fields and the rules into an `@Observable` model class (see [Context & stores → @Observable](#shared-state)). The view reads `model.emailError` and `model.isValid`. You can then test the rules without any UI." },

    { t: "h", text: "Submitting with async work" },
    { t: "p", text: "A `Button` action is not `async`, so you cannot `await` inside it. Start a `Task` instead. A `Task` is a piece of async work, like calling an `async` function from an event handler in JavaScript.\n\nKeep an `isSubmitting` state. While it is `true`, show a `ProgressView` (the spinner, like `ActivityIndicator`) and disable the button, so the user cannot send the form twice. `defer` runs its code when the function ends, whether it succeeds or throws. It does the job of `finally`." },
    {
      t: "compare",
      title: "handleSubmit → Task + ProgressView",
      rnFile: "SubmitButton.tsx",
      swiftFile: "SubmitForm.swift",
      rn: `const [isSubmitting, setIsSubmitting] = useState(false);

const onSubmit = async (values: Values) => {
  setIsSubmitting(true);
  try {
    await createAccount(values);
    router.replace("/welcome");
  } catch {
    Alert.alert("Sign up failed", "Please try again.");
  } finally {
    setIsSubmitting(false);
  }
};

return (
  <Pressable
    style={styles.button}
    disabled={!isValid || isSubmitting}
    onPress={handleSubmit(onSubmit)}
  >
    {isSubmitting
      ? <ActivityIndicator color="white" />
      : <Text style={styles.buttonText}>Create account</Text>}
  </Pressable>
);`,
      swift: `struct SubmitForm: View {
    @State private var email = ""
    @State private var isSubmitting = false
    @State private var showError = false

    private var isValid: Bool { email.contains("@") }

    var body: some View {
        Form {
            TextField("Email", text: $email)
            Button {
                Task { await submit() }
            } label: {
                if isSubmitting {
                    ProgressView()
                        .frame(maxWidth: .infinity)
                } else {
                    Text("Create account")
                        .frame(maxWidth: .infinity)
                }
            }
            .disabled(!isValid || isSubmitting)
        }
        .alert("Sign up failed", isPresented: $showError) {
            Button("OK", role: .cancel) { }
        } message: {
            Text("Please try again.")
        }
    }

    func submit() async {
        isSubmitting = true
        defer { isSubmitting = false }
        do {
            try await createAccount(email: email)
        } catch {
            showError = true
        }
    }

    // Stands in for a real network call.
    func createAccount(email: String) async throws {
        try await Task.sleep(for: .seconds(2))
    }
}`,
      check: "ios",
      note: "In a new Xcode project, views run on the main actor (the main thread). So setting `isSubmitting` after an `await` is safe, and you never need a \"run on main thread\" call."
    },
    { t: "warn", title: "Two buttons in one row both fire", text: "Inside a `Form` or `List`, a whole row acts as one tap target. If you put two `Button`s in the same row (for example in an `HStack`), one tap runs **both** actions. Give each button `.buttonStyle(.borderless)` and they work on their own again." },

    { t: "h", text: "Read-only rows with LabeledContent" },
    { t: "p", text: "A profile or order screen often has rows like \"Plan: Pro\". In React Native that is a row `View` with two `Text`s and `justifyContent: \"space-between\"`.\n\nSwiftUI has `LabeledContent`. It puts the title on the left and the value on the right in grey, the same look as the Settings app. It can format the value for you. It can also give a visible title to a control that has none, like a `Slider`." },
    {
      t: "compare",
      title: "Account details",
      rnFile: "AccountInfo.tsx",
      swiftFile: "AccountInfo.swift",
      rn: `function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

<InfoRow label="Plan" value="Pro" />
<InfoRow label="Member since" value={String(memberSince.getFullYear())} />
<InfoRow label="Storage used" value={\`\${Math.round(storage * 100)}%\`} />
// styles.row: flexDirection "row", justifyContent "space-between"
// styles.value: color "#8e8e93"`,
      swift: `struct AccountInfo: View {
    let memberSince = Date.now
    let storageUsed = 0.42
    @State private var volume = 0.5

    var body: some View {
        Form {
            Section("Account") {
                LabeledContent("Plan", value: "Pro")
                LabeledContent("Member since", value: memberSince, format: .dateTime.year())
                LabeledContent("Storage used", value: storageUsed, format: .percent)
                LabeledContent("Email") {
                    Text("ada@example.com")
                        .textSelection(.enabled)
                }
            }
            Section("Sound") {
                LabeledContent("Volume") {
                    Slider(value: $volume)
                }
            }
        }
    }
}`,
      check: "ios",
      note: "`.textSelection(.enabled)` lets the user long-press the email to copy it."
    },

    { t: "h", text: "Focus order and a keyboard toolbar" },
    { t: "p", text: "In React Native you move focus with refs: `passwordRef.current?.focus()`. You set `returnKeyType=\"next\"` and handle `onSubmitEditing`. For buttons above the keyboard you use `InputAccessoryView`.\n\nIn SwiftUI, focus is **state**. Make an enum with one case per field, and a `@FocusState` variable of that enum, optional. `.focused($focus, equals: .email)` connects a field to a case. Set `focus = .password` to move the cursor, and `focus = nil` to hide the keyboard.\n\n`.submitLabel(.next)` changes the return key text. `.onSubmit { }` runs when the user taps it. `.toolbar { ToolbarItemGroup(placement: .keyboard) { } }` adds buttons above the keyboard." },
    {
      t: "compare",
      title: "Refs → @FocusState",
      rnFile: "LoginForm.tsx",
      swiftFile: "LoginForm.swift",
      rn: `export default function LoginForm() {
  const passwordRef = useRef<TextInput>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <View style={styles.form}>
      <TextInput
        value={email} onChangeText={setEmail} placeholder="Email"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
        inputAccessoryViewID="formToolbar"
      />
      <TextInput
        ref={passwordRef}
        value={password} onChangeText={setPassword} placeholder="Password"
        secureTextEntry
        returnKeyType="go"
        onSubmitEditing={signIn}
        inputAccessoryViewID="formToolbar"
      />
      <InputAccessoryView nativeID="formToolbar">
        <View style={styles.toolbar}>
          <Button title="Done" onPress={() => Keyboard.dismiss()} />
        </View>
      </InputAccessoryView>
    </View>
  );
}`,
      swift: `struct LoginForm: View {
    enum Field: Hashable {
        case email, password
    }

    @State private var email = ""
    @State private var password = ""
    @FocusState private var focus: Field?

    var body: some View {
        NavigationStack {
            Form {
                TextField("Email", text: $email)
                    .focused($focus, equals: .email)
                    .submitLabel(.next)
                    .onSubmit { focus = .password }
                SecureField("Password", text: $password)
                    .focused($focus, equals: .password)
                    .submitLabel(.go)
                    .onSubmit(signIn)
            }
            .navigationTitle("Sign in")
            .toolbar {
                ToolbarItemGroup(placement: .keyboard) {
                    Button("Previous", systemImage: "chevron.up") { focus = .email }
                        .disabled(focus == .email)
                    Button("Next", systemImage: "chevron.down") { focus = .password }
                        .disabled(focus == .password)
                    Spacer()
                    Button("Done") { focus = nil }
                }
            }
        }
    }

    func signIn() {
        focus = nil
        print("Signing in as \\(email)")
    }
}`,
      check: "ios",
      note: "`Hashable` lets SwiftUI compare the enum cases. The `?` makes `focus` optional: `nil` means no field has focus."
    },
    {
      t: "preview",
      html: `<div class="ios-nav"><div class="large">Sign in</div></div>
<div class="ios-list">
  <div class="ios-group">
    <div class="ios-row"><span>ada@example.com<span class="c-blue">|</span></span></div>
    <div class="ios-row"><span class="tertiary">Password</span></div>
  </div>
</div>
<div class="vstack stretch" style="position:absolute;left:0;right:0;bottom:0;--gap:8px">
  <div class="hstack pad-h" style="--gap:12px">
    <span class="glass-btn"><i class="sym tertiary" data-s="chevron.up"></i></span>
    <span class="glass-btn"><i class="sym" data-s="chevron.down"></i></span>
    <span class="spacer"></span>
    <span class="ios-btn glass">Done</span>
  </div>
  ${keyboardHTML()}
</div>`,
      caption: "The email field has focus. The up arrow is grey because of `.disabled(focus == .email)`. The return key says \"next\" because of `.submitLabel(.next)`."
    },
    { t: "tip", title: "Close the keyboard by scrolling", text: "Inside a scrolling form, add `.scrollDismissesKeyboard(.interactively)` to the `Form`. The keyboard then follows the finger down when the user scrolls, like `keyboardDismissMode=\"interactive\"`. More on this on the [ScrollView](#scrollview) page." },

    { t: "h", text: "Form styles and layout" },
    { t: "p", text: "`.formStyle(.grouped)` gives the rounded, grouped look. On iOS it is already the default. You write it when the same code also runs on a Mac, where the default looks different.\n\n`.disabled()` works on a whole `Section`, so you can lock a group of fields with one modifier. `.scrollContentBackground(.hidden)` removes the grey background, so you can put your own colour behind the form." },
    {
      t: "code",
      file: "EditProfile.swift",
      check: "ios",
      code: `struct EditProfile: View {
    @State private var name = "Ada"
    @State private var bio = ""
    @State private var isEditing = false

    var body: some View {
        Form {
            Section {
                Toggle("Edit profile", isOn: $isEditing)
            }
            Section("Public info") {
                TextField("Display name", text: $name)
                TextField("Bio", text: $bio, axis: .vertical)
                    .lineLimit(3...6)
            }
            .disabled(!isEditing)
        }
        .formStyle(.grouped)
        .scrollContentBackground(.hidden)
        .background(Color.indigo.opacity(0.08))
    }
}

#Preview {
    EditProfile()
}`,
      note: "`TextField(axis: .vertical)` grows as the user types. `.lineLimit(3...6)` keeps it between 3 and 6 lines tall, like a `multiline` `TextInput` with a min and max height."
    },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`ScrollView` + styled `View` groups", "`Form { Section { } }`", "Background, corners, separators and scrolling are built in."],
        ["a header `Text` above a group", "`Section(\"Title\")` or `header: { }`", "Drawn in small grey capitals."],
        ["a footer `Text` below a group", "`Section { } footer: { }`", "Small grey text under the group."],
        ["`KeyboardAvoidingView`", "nothing", "`Form` keeps the focused field above the keyboard."],
        ["`TextInput`, `secureTextEntry`", "`TextField`, `SecureField`", "See [TextInput → TextField](#text-input)."],
        ["`autoComplete` / `textContentType`", "`.textContentType(.emailAddress)`", "Turns on AutoFill and password suggestions."],
        ["react-hook-form `rules` and `errors`", "computed properties like `var emailError: String?`", "Run again on every keystroke."],
        ["`formState.isValid`", "`var isValid: Bool` + `.disabled(!isValid)`", "No library needed."],
        ["`handleSubmit(async fn)`", "`Button { Task { await submit() } }`", "Keep an `isSubmitting` state."],
        ["`ActivityIndicator`", "`ProgressView()`", "Put it in the button label while submitting."],
        ["`try / catch / finally`", "`do / catch` + `defer`", "`defer` runs when the function ends."],
        ["a label + value row", "`LabeledContent(\"Plan\", value: \"Pro\")`", "Can format dates, numbers and percents."],
        ["`useRef` + `ref.current.focus()`", "`@FocusState` + `.focused($focus, equals:)`", "Set the state to move focus."],
        ["`returnKeyType=\"next\"`", "`.submitLabel(.next)`", "Changes the return key text."],
        ["`onSubmitEditing`", "`.onSubmit { }`", "Runs when the return key is tapped."],
        ["`InputAccessoryView`", "`ToolbarItemGroup(placement: .keyboard)`", "Buttons above the keyboard."],
        ["`Keyboard.dismiss()`", "`focus = nil`", "Removes focus and hides the keyboard."]
      ]
    },
    { t: "warn", title: "Keep the keyboard toolbar in one place", text: "Put `.toolbar { ToolbarItemGroup(placement: .keyboard) }` once, on the `Form`. If you add it to every field, iOS shows the buttons more than once." },

    {
      t: "exercise",
      title: "Confirm the password",
      prompt: "Make a `PasswordForm` with two `SecureField`s: **Password** and **Confirm password**. Under the second field, show the red text *Passwords do not match* when the second field is not empty and the two values are different. Add a **Save** button that is disabled until the password has at least 8 characters and both fields match.",
      hint: "Write `var mismatch: Bool { !confirm.isEmpty && confirm != password }` and `var isValid: Bool { password.count >= 8 && confirm == password }`.",
      solution: `struct PasswordForm: View {
    @State private var password = ""
    @State private var confirm = ""

    private var mismatch: Bool {
        !confirm.isEmpty && confirm != password
    }

    private var isValid: Bool {
        password.count >= 8 && confirm == password
    }

    var body: some View {
        Form {
            Section {
                SecureField("Password", text: $password)
                VStack(alignment: .leading, spacing: 4) {
                    SecureField("Confirm password", text: $confirm)
                    if mismatch {
                        Text("Passwords do not match")
                            .font(.footnote)
                            .foregroundStyle(.red)
                    }
                }
            }
            Section {
                Button("Save") {
                    print("Saved")
                }
                .disabled(!isValid)
            }
        }
    }
}

#Preview {
    PasswordForm()
}`,
      check: "ios",
      explain: "Both rules are computed from the two strings. There is no `errors` object to keep in sync."
    },
    {
      t: "exercise",
      title: "Three fields in order",
      prompt: "Make a `ContactForm` with three fields: **Name**, **Email** and **Phone**. The return key on the first two should say *next* and move to the following field. On the last field it should say *done* and hide the keyboard.",
      hint: "Use `enum Field { case name, email, phone }` and `@FocusState private var focus: Field?`. Use `.submitLabel(.next)` and `.submitLabel(.done)`.",
      solution: `struct ContactForm: View {
    enum Field: Hashable {
        case name, email, phone
    }

    @State private var name = ""
    @State private var email = ""
    @State private var phone = ""
    @FocusState private var focus: Field?

    var body: some View {
        Form {
            TextField("Name", text: $name)
                .focused($focus, equals: .name)
                .submitLabel(.next)
                .onSubmit { focus = .email }
            TextField("Email", text: $email)
                .focused($focus, equals: .email)
                .keyboardType(.emailAddress)
                .submitLabel(.next)
                .onSubmit { focus = .phone }
            TextField("Phone", text: $phone)
                .focused($focus, equals: .phone)
                .submitLabel(.done)
                .onSubmit { focus = nil }
        }
    }
}

#Preview {
    ContactForm()
}`,
      check: "ios",
      explain: "In a real app you would add `.keyboardType(.phonePad)` to the phone field. That keyboard has no return key, so you would also add a keyboard toolbar with a Done button. That is a good next step to try."
    },
    {
      t: "quiz",
      q: "What replaces `passwordRef.current?.focus()` in SwiftUI?",
      options: ["`password.focus()`", "Setting a `@FocusState` variable: `focus = .password`", "`.onSubmit(.password)`", "`UIResponder.becomeFirstResponder()`"],
      answer: 1,
      why: "Focus is state in SwiftUI. Each field is connected to a case with `.focused($focus, equals:)`, and setting the state moves the cursor."
    },
    {
      t: "quiz",
      q: "Where should validation rules live in a small SwiftUI form?",
      options: ["In a library like react-hook-form", "In computed properties that read the form's state", "In `.onAppear`", "In the `Section` footer"],
      answer: 1,
      why: "A computed property like `var isValid: Bool` runs again on every redraw, so it is always up to date. For bigger forms, move these properties into an `@Observable` model."
    }
  ]
});

// ---------------------------------------------------------------------------
// ScrollView
// ---------------------------------------------------------------------------
GUIDE.add({
  id: "scrollview",
  section: "lists",
  order: 1,
  title: "ScrollView",
  navTitle: "ScrollView",
  rn: ["ScrollView", "contentContainerStyle", "pagingEnabled", "snapToInterval", "RefreshControl", "stickyHeaderIndices", "keyboardDismissMode"],
  swift: ["ScrollView", "LazyVStack", "ScrollViewReader", ".scrollTargetBehavior", ".refreshable", ".contentMargins", ".scrollPosition"],
  summary: "React Native's `ScrollView` and SwiftUI's `ScrollView` do the same job. The props become modifiers: paging, snapping, pull to refresh, sticky headers and scrolling to a position are all built in.",
  minutes: 16,
  blocks: [
    { t: "h", text: "Vertical and horizontal" },
    { t: "p", text: "In React Native, `ScrollView` scrolls down by default, and `horizontal` makes it scroll sideways. SwiftUI is the same: `ScrollView { }` scrolls down, and `ScrollView(.horizontal) { }` scrolls sideways.\n\nThe big difference is the **content**. In React Native, the children of a `ScrollView` are laid out in a column, like any `View`. In SwiftUI, you put a stack inside: a `VStack` for vertical content and an `HStack` for horizontal content. The stack controls the spacing and the alignment." },
    {
      t: "compare",
      title: "An explore screen",
      rnFile: "Explore.tsx",
      swiftFile: "ExploreView.swift",
      rn: `import { ScrollView, Text, View } from "react-native";

const CITIES = ["Lisbon", "Oslo", "Kyoto", "Lima", "Cairo"];

export default function Explore() {
  return (
    <ScrollView contentContainerStyle={{ gap: 16 }}>
      <Text style={styles.title}>Explore</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}
      >
        {CITIES.map((city) => (
          <View key={city} style={styles.chip}>
            <Text>{city}</Text>
          </View>
        ))}
      </ScrollView>
      {Array.from({ length: 10 }, (_, i) => (
        <View key={i} style={styles.card}>
          <Text>Trip idea {i + 1}</Text>
        </View>
      ))}
    </ScrollView>
  );
}`,
      swift: `struct ExploreView: View {
    let cities = ["Lisbon", "Oslo", "Kyoto", "Lima", "Cairo"]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text("Explore")
                    .font(.largeTitle.bold())
                    .padding(.horizontal)

                ScrollView(.horizontal) {
                    HStack(spacing: 12) {
                        ForEach(cities, id: \\.self) { city in
                            Text(city)
                                .padding(.horizontal, 16)
                                .padding(.vertical, 8)
                                .background(.fill.tertiary, in: .capsule)
                        }
                    }
                    .padding(.horizontal)
                }
                .scrollIndicators(.hidden)

                ForEach(1...10, id: \\.self) { number in
                    Text("Trip idea \\(number)")
                        .frame(maxWidth: .infinity, minHeight: 80, alignment: .leading)
                        .padding(.horizontal)
                        .background(.fill.quaternary, in: .rect(cornerRadius: 16))
                        .padding(.horizontal)
                }
            }
        }
    }
}

#Preview {
    ExploreView()
}`,
      check: "ios",
      note: "`ForEach(1...10, id: \\.self)` repeats a view for each number, like `Array.from({ length: 10 })` with `.map` in JSX."
    },
    {
      t: "preview",
      plain: true,
      html: `<div class="vstack stretch" style="--gap:16px;padding-bottom:24px">
  <div class="t-large-title pad-h">Explore</div>
  <div class="ios-hscroll">
    <span class="ios-pill" style="height:36px;padding:0 16px;font-size:17px;font-weight:400">Lisbon</span>
    <span class="ios-pill" style="height:36px;padding:0 16px;font-size:17px;font-weight:400">Oslo</span>
    <span class="ios-pill" style="height:36px;padding:0 16px;font-size:17px;font-weight:400">Kyoto</span>
    <span class="ios-pill" style="height:36px;padding:0 16px;font-size:17px;font-weight:400">Lima</span>
    <span class="ios-pill" style="height:36px;padding:0 16px;font-size:17px;font-weight:400">Cairo</span>
  </div>
  <div class="hstack bg-fill" style="margin:0 16px;min-height:80px;border-radius:16px;padding:0 16px">Trip idea 1</div>
  <div class="hstack bg-fill" style="margin:0 16px;min-height:80px;border-radius:16px;padding:0 16px">Trip idea 2</div>
  <div class="hstack bg-fill" style="margin:0 16px;min-height:80px;border-radius:16px;padding:0 16px">Trip idea 3</div>
  <div class="hstack bg-fill" style="margin:0 16px;min-height:80px;border-radius:16px;padding:0 16px">Trip idea 4</div>
  <div class="hstack bg-fill" style="margin:0 16px;min-height:80px;border-radius:16px;padding:0 16px">Trip idea 5</div>
  <div class="hstack bg-fill" style="margin:0 16px;min-height:80px;border-radius:16px;padding:0 16px">Trip idea 6</div>
  <div class="hstack bg-fill" style="margin:0 16px;min-height:80px;border-radius:16px;padding:0 16px">Trip idea 7</div>
  <div class="hstack bg-fill" style="margin:0 16px;min-height:80px;border-radius:16px;padding:0 16px">Trip idea 8</div>
  <div class="hstack bg-fill" style="margin:0 16px;min-height:80px;border-radius:16px;padding:0 16px">Trip idea 9</div>
  <div class="hstack bg-fill" style="margin:0 16px;min-height:80px;border-radius:16px;padding:0 16px">Trip idea 10</div>
</div>`,
      caption: "Scroll the page up and down, and drag the row of cities sideways."
    },
    { t: "rn", title: "A ScrollView takes all the space", text: "A SwiftUI `ScrollView` grows to fill the space its parent offers, like a React Native `ScrollView` with `flex: 1`. The content inside does the opposite: it is only as big as it needs to be. That is why the cards use `.frame(maxWidth: .infinity)`. Without it, each card would be as narrow as its text." },
    { t: "warn", title: "Content is centred by default", text: "A `VStack` inside a vertical `ScrollView` is centred horizontally. If your rows look narrow and centred, add `.frame(maxWidth: .infinity, alignment: .leading)` to the rows or to the stack." },

    { t: "h", text: "Scroll bars and padding inside" },
    { t: "p", text: "`showsVerticalScrollIndicator={false}` becomes `.scrollIndicators(.hidden)`. The same modifier hides the horizontal bar too.\n\n`contentContainerStyle` styles the content, not the scroll view. In SwiftUI you style the stack inside instead: `.padding()` on the stack is like `padding` in `contentContainerStyle`, and `VStack(spacing: 12)` is like `gap: 12`." },
    {
      t: "compare",
      title: "Padding and gap on the content",
      rnFile: "Notes.tsx",
      swiftFile: "NotesView.swift",
      rn: `export default function Notes() {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ padding: 16, gap: 12 }}
    >
      {NOTES.map((note) => (
        <Text key={note} style={styles.note}>{note}</Text>
      ))}
    </ScrollView>
  );
}
// styles.note: padding 16, borderRadius 12, a pale yellow background`,
      swift: `struct NotesView: View {
    let notes = ["Buy milk", "Call the bank", "Book a table", "Water the plants"]

    var body: some View {
        ScrollView {
            VStack(spacing: 12) {
                ForEach(notes, id: \\.self) { note in
                    Text(note)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding()
                        .background(.yellow.opacity(0.2), in: .rect(cornerRadius: 12))
                }
            }
            .padding()
        }
        .scrollIndicators(.hidden)
    }
}`,
      check: "ios"
    },
    { t: "p", text: "Padding on the stack is part of the content. iOS 17 added two modifiers that add the space at the level of the scroll view instead. You see the difference in snapping carousels (below): cards stop at the margin you set with these modifiers, while padding inside the stack only moves the first card." },
    {
      t: "table",
      head: ["Modifier", "What it does", "Use it for"],
      rows: [
        ["`.padding()` on the inner stack", "Space that is part of the content", "Most screens. It is the same as `contentContainerStyle` padding."],
        ["`.contentMargins(16, for: .scrollContent)`", "Insets the content inside the scroll view. With `for: .scrollIndicators` it moves only the scroll bar.", "Snapping carousels. Every card stops 16 points from the edge, not only the first one."],
        ["`.safeAreaPadding(.horizontal, 16)`", "Makes the safe area bigger. Works on any view, not only scroll views.", "The same carousels, or extra space above a floating bar."]
      ]
    },

    { t: "h", text: "Scrolling to a position" },
    { t: "p", text: "In React Native you keep a `ref` to the `ScrollView` and call `ref.current?.scrollTo({ y: 0 })`. To know where the user is, you read `contentOffset` in `onScroll`.\n\nSwiftUI has no ref. Instead you give a view an **id** with `.id(\"top\")`. Wrap the scroll view in a `ScrollViewReader`. It gives you a `proxy`, and `proxy.scrollTo(\"top\")` scrolls until that view is visible. To react to the scroll offset, use `.onScrollGeometryChange` (iOS 18+). It turns the scroll position into a value you choose, here a `Bool`, and calls you only when that value changes." },
    {
      t: "compare",
      title: "A Back to top button",
      rnFile: "Article.tsx",
      swiftFile: "ArticleView.swift",
      rn: `export default function Article() {
  const scrollRef = useRef<ScrollView>(null);
  const [showTop, setShowTop] = useState(false);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        ref={scrollRef}
        scrollEventThrottle={16}
        onScroll={(e) => setShowTop(e.nativeEvent.contentOffset.y > 300)}
      >
        <Text style={styles.title}>Top</Text>
        {PARAGRAPHS.map((p) => <Text key={p} style={styles.p}>{p}</Text>)}
      </ScrollView>
      {showTop && (
        <Pressable
          style={styles.fab}
          onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
        >
          <Text style={styles.fabText}>Back to top</Text>
        </Pressable>
      )}
    </View>
  );
}`,
      swift: `struct ArticleView: View {
    @State private var showTopButton = false
    let paragraphs = (1...40).map { "Paragraph \\($0)" }

    var body: some View {
        ScrollViewReader { proxy in
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 16) {
                    Text("Top")
                        .font(.largeTitle.bold())
                        .id("top")
                    ForEach(paragraphs, id: \\.self) { paragraph in
                        Text(paragraph)
                    }
                }
                .padding()
            }
            .onScrollGeometryChange(for: Bool.self) { geometry in
                geometry.contentOffset.y > 300
            } action: { _, isFarDown in
                showTopButton = isFarDown
            }
            .overlay(alignment: .bottomTrailing) {
                if showTopButton {
                    Button("Back to top", systemImage: "arrow.up") {
                        withAnimation {
                            proxy.scrollTo("top", anchor: .top)
                        }
                    }
                    .buttonStyle(.borderedProminent)
                    .padding()
                }
            }
        }
    }
}`,
      check: "ios",
      note: "`withAnimation { }` makes the jump smooth, like `animated: true`. `anchor: .top` puts the target at the top of the screen."
    },
    { t: "p", text: "iOS 17 added an even shorter way. `.scrollPosition(id:)` connects the scroll view to a state variable. Reading the state tells you which item is at the top. Setting the state scrolls to that item. Mark the stack with `.scrollTargetLayout()` so SwiftUI knows which views are the items." },
    {
      t: "code",
      file: "ChapterList.swift",
      check: "ios",
      code: `struct ChapterList: View {
    @State private var chapter: Int? = 1

    var body: some View {
        VStack {
            Text("Reading chapter \\(chapter ?? 1)")
                .font(.headline)
            ScrollView {
                LazyVStack(spacing: 12) {
                    ForEach(1...20, id: \\.self) { number in
                        Text("Chapter \\(number)")
                            .frame(maxWidth: .infinity, minHeight: 200)
                            .background(.blue.opacity(0.1), in: .rect(cornerRadius: 12))
                    }
                }
                .scrollTargetLayout()
                .padding()
            }
            .scrollPosition(id: $chapter)

            Button("Go to chapter 10") {
                withAnimation { chapter = 10 }
            }
        }
    }
}`,
      note: "The ids come from `ForEach(1...20, id: \\.self)`, so they are `Int`s. The state must be the same type, made optional: `Int?`."
    },

    { t: "h", text: "Paging and snapping carousels" },
    { t: "p", text: "`pagingEnabled` becomes `.scrollTargetBehavior(.paging)`. Each page should be as wide as the scroll view. In React Native you read the width with `useWindowDimensions`. In SwiftUI, `.containerRelativeFrame(.horizontal)` makes a view exactly as wide as the scroll view around it." },
    {
      t: "compare",
      title: "Welcome slides",
      rnFile: "WelcomeSlides.tsx",
      swiftFile: "WelcomeSlides.swift",
      rn: `const SLIDES = ["Track your runs", "Plan your week", "Share with friends"];

export default function WelcomeSlides() {
  const { width } = useWindowDimensions();

  return (
    <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
      {SLIDES.map((title) => (
        <View key={title} style={[styles.slide, { width, height: 220 }]}>
          <Text style={styles.slideTitle}>{title}</Text>
        </View>
      ))}
    </ScrollView>
  );
}`,
      swift: `struct WelcomeSlides: View {
    let slides = ["Track your runs", "Plan your week", "Share with friends"]

    var body: some View {
        ScrollView(.horizontal) {
            HStack(spacing: 0) {
                ForEach(slides, id: \\.self) { title in
                    Text(title)
                        .font(.title2.bold())
                        .foregroundStyle(.white)
                        .containerRelativeFrame(.horizontal)
                        .frame(height: 220)
                        .background(.indigo.gradient)
                }
            }
        }
        .scrollTargetBehavior(.paging)
        .scrollIndicators(.hidden)
    }
}`,
      check: "ios",
      note: "A paging `ScrollView` has no page dots. If you want dots, use `TabView` with `.tabViewStyle(.page)` instead."
    },
    { t: "p", text: "A carousel where the next card peeks in from the side is different. Each **card** is a stopping point, not each screen width. In React Native you calculate `snapToInterval` from the card width plus the gap, and set `decelerationRate=\"fast\"`.\n\nIn SwiftUI you mark the stack with `.scrollTargetLayout()`. That makes every child a stopping point. Then use `.scrollTargetBehavior(.viewAligned)`. Scrolling always stops with a card lined up with the leading edge. No maths, and cards can even have different widths." },
    {
      t: "compare",
      title: "A snapping deals carousel",
      rnFile: "DealsCarousel.tsx",
      swiftFile: "DealsCarousel.swift",
      rn: `const CARD = 280;
const GAP = 12;

export default function DealsCarousel() {
  return (
    <ScrollView
      horizontal
      snapToInterval={CARD + GAP}
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: GAP }}
    >
      {DEALS.map((deal) => (
        <View key={deal} style={[styles.card, { width: CARD }]}>
          <Text style={styles.cardTitle}>{deal}</Text>
        </View>
      ))}
    </ScrollView>
  );
}`,
      swift: `struct DealsCarousel: View {
    let deals = ["2 for 1 pizza", "Free delivery", "20% off salads", "Dessert on us"]

    var body: some View {
        ScrollView(.horizontal) {
            LazyHStack(spacing: 12) {
                ForEach(deals, id: \\.self) { deal in
                    Text(deal)
                        .font(.headline)
                        .frame(width: 280, height: 160)
                        .background(.orange.opacity(0.2), in: .rect(cornerRadius: 20))
                }
            }
            .scrollTargetLayout()
        }
        .contentMargins(.horizontal, 16, for: .scrollContent)
        .scrollTargetBehavior(.viewAligned)
        .scrollIndicators(.hidden)
    }
}`,
      check: "ios",
      note: "`.contentMargins(.horizontal, 16)` is also where the cards stop. Each card lines up 16 points from the edge, like the first one."
    },
    {
      t: "preview",
      plain: true,
      height: 560,
      html: `<div class="t-headline pad-h" style="padding-top:8px;padding-bottom:8px">Paging</div>
<div class="ios-hscroll" style="padding:0;gap:0">
  <div class="zstack bg-indigo c-white t-title2 bold" style="width:390px;height:220px">Track your runs</div>
  <div class="zstack bg-purple c-white t-title2 bold" style="width:390px;height:220px">Plan your week</div>
  <div class="zstack bg-teal c-white t-title2 bold" style="width:390px;height:220px">Share with friends</div>
</div>
<div class="t-headline pad-h" style="padding-top:24px;padding-bottom:8px">View aligned</div>
<div class="ios-hscroll" style="scroll-padding:0 16px">
  <div class="zstack t-headline" style="width:280px;height:160px;border-radius:20px;background:color-mix(in srgb, var(--ios-orange) 20%, transparent)">2 for 1 pizza</div>
  <div class="zstack t-headline" style="width:280px;height:160px;border-radius:20px;background:color-mix(in srgb, var(--ios-orange) 20%, transparent)">Free delivery</div>
  <div class="zstack t-headline" style="width:280px;height:160px;border-radius:20px;background:color-mix(in srgb, var(--ios-orange) 20%, transparent)">20% off salads</div>
  <div class="zstack t-headline" style="width:280px;height:160px;border-radius:20px;background:color-mix(in srgb, var(--ios-orange) 20%, transparent)">Dessert on us</div>
</div>`,
      caption: "Swipe both rows sideways. The top row stops on full pages. The bottom row stops with a card 16 points from the left edge. (The real code uses one colour for all slides; the colours here help you see the pages.)"
    },
    { t: "tip", title: "Shadows cut off at the edges?", text: "A scroll view clips its content to its own frame, so card shadows get cut off at the top and bottom. Add `.scrollClipDisabled()` to the `ScrollView` to let them show, like `overflow: \"visible\"` in React Native." },

    { t: "h", text: "Pull to refresh and the keyboard" },
    { t: "p", text: "In React Native you pass a `RefreshControl` with a `refreshing` state and an `onRefresh` function, and you set `refreshing` back to `false` yourself.\n\nIn SwiftUI you add `.refreshable { }` with **async** code inside. SwiftUI shows the spinner while your code runs, and hides it when your code returns. There is no `refreshing` state to manage.\n\n`keyboardDismissMode` becomes `.scrollDismissesKeyboard()`. Use `.immediately` for `\"on-drag\"` and `.interactively` for `\"interactive\"`." },
    {
      t: "compare",
      title: "Messages with pull to refresh",
      rnFile: "Messages.tsx",
      swiftFile: "MessagesView.swift",
      rn: `export default function Messages() {
  const [messages, setMessages] = useState(["Lunch at 1?", "See you soon"]);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    const fresh = await loadMessages();
    setMessages(fresh);
    setRefreshing(false);
  };

  return (
    <ScrollView
      keyboardDismissMode="on-drag"
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <TextInput placeholder="Search messages" style={styles.search} />
      {messages.map((m) => <Text key={m} style={styles.row}>{m}</Text>)}
    </ScrollView>
  );
}`,
      swift: `struct MessagesView: View {
    @State private var messages = ["Lunch at 1?", "See you soon"]
    @State private var search = ""

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                TextField("Search messages", text: $search)
                    .textFieldStyle(.roundedBorder)
                ForEach(messages, id: \\.self) { message in
                    Text(message)
                }
            }
            .padding()
        }
        .scrollDismissesKeyboard(.immediately)
        .refreshable {
            await loadMessages()
        }
    }

    func loadMessages() async {
        // Stands in for a network call.
        try? await Task.sleep(for: .seconds(1))
        messages.insert("New message", at: 0)
    }
}`,
      check: "ios",
      note: "`try?` ignores the error if the sleep is cancelled. In a real app you would catch network errors and show them."
    },

    { t: "h", text: "VStack or LazyVStack, and sticky headers" },
    { t: "p", text: "A `VStack` creates **all** its children right away, even the ones far below the screen. That is like a React Native `ScrollView`, which renders every child. It is fine for a screen of 20 or 30 views.\n\nA `LazyVStack` creates each child only when it is about to appear on screen. Use it for long or growing content, like a feed. The code is the same, you only add `Lazy`. For a long list of rows with separators, swipe actions and selection, use `List` (see [FlatList → List](#flatlist))." },
    {
      t: "code",
      file: "LazyFeed.swift",
      check: "ios",
      code: `struct LazyFeed: View {
    var body: some View {
        ScrollView {
            LazyVStack(spacing: 8) {
                ForEach(1...1000, id: \\.self) { number in
                    Text("Post \\(number)")
                        .frame(maxWidth: .infinity, minHeight: 60)
                        .background(.gray.opacity(0.1), in: .rect(cornerRadius: 8))
                        .onAppear { print("Created post \\(number)") }
                }
            }
            .padding()
        }
    }
}`,
      note: "Run this and watch the Xcode console. At the start, only the posts that fit on the screen (and a few more) print a line. More print as you scroll. Change `LazyVStack` to `VStack` and all 1000 print at once."
    },
    {
      t: "table",
      head: ["", "VStack in ScrollView", "LazyVStack in ScrollView", "List"],
      rows: [
        ["Creates rows", "All at once", "When they are about to appear", "When they are about to appear"],
        ["React Native match", "`ScrollView` with children", "close to `FlatList`", "`FlatList` with the iOS list look"],
        ["Look", "Yours", "Yours", "System rows and separators"],
        ["Swipe actions, edit mode", "No", "No", "Yes"],
        ["Good for", "Short, fixed content", "Long feeds with your own design", "Long lists of data"]
      ]
    },
    { t: "p", text: "React Native's `stickyHeaderIndices` keeps chosen children at the top while you scroll. In SwiftUI, group the rows in `Section`s with a `header`, and create the stack with `LazyVStack(pinnedViews: [.sectionHeaders])`. Each header stays at the top until the next section pushes it away. Give the header a background, or the rows will show through it." },
    {
      t: "compare",
      title: "Sticky day headers",
      rnFile: "TaskTimeline.tsx",
      swiftFile: "TaskTimeline.swift",
      rn: `export default function TaskTimeline() {
  return (
    // indexes of the header children: 0 and 1 + today.length
    <ScrollView stickyHeaderIndices={[0, 1 + TODAY.length]}>
      <Text style={styles.header}>Today</Text>
      {TODAY.map((t) => <Text key={t} style={styles.row}>{t}</Text>)}
      <Text style={styles.header}>Tomorrow</Text>
      {TOMORROW.map((t) => <Text key={t} style={styles.row}>{t}</Text>)}
    </ScrollView>
  );
}`,
      swift: `struct DayPlan: Identifiable {
    let id: String      // the day, for example "Today"
    let tasks: [String]
}

struct TaskTimeline: View {
    let days = [
        DayPlan(id: "Today", tasks: ["Stand-up", "Lunch with Sam", "Gym", "Pay rent",
                                     "Read", "Laundry", "Plan trip", "Cook dinner"]),
        DayPlan(id: "Tomorrow", tasks: ["Dentist", "Groceries", "Call Mum", "Write report",
                                        "Cinema", "Run", "Fix bike", "Water plants"])
    ]

    var body: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 0, pinnedViews: [.sectionHeaders]) {
                ForEach(days) { day in
                    Section {
                        ForEach(day.tasks, id: \\.self) { task in
                            Text(task)
                                .frame(maxWidth: .infinity, minHeight: 52, alignment: .leading)
                                .padding(.horizontal)
                        }
                    } header: {
                        Text(day.id)
                            .font(.headline)
                            .frame(maxWidth: .infinity, minHeight: 40, alignment: .leading)
                            .padding(.horizontal)
                            .background(.bar)
                    }
                }
            }
        }
    }
}`,
      check: "ios",
      note: "`.background(.bar)` is the blurred material that iOS uses for bars. The rows blur behind the header as they scroll under it."
    },
    {
      t: "preview",
      plain: true,
      height: 560,
      html: `<div>
  <div class="t-headline pad-h hstack" style="position:sticky;top:0;z-index:2;min-height:40px;background:var(--ios-glass);backdrop-filter:blur(20px)">Today</div>
  <div class="hstack pad-h" style="min-height:52px">Stand-up</div>
  <div class="hstack pad-h" style="min-height:52px">Lunch with Sam</div>
  <div class="hstack pad-h" style="min-height:52px">Gym</div>
  <div class="hstack pad-h" style="min-height:52px">Pay rent</div>
  <div class="hstack pad-h" style="min-height:52px">Read</div>
  <div class="hstack pad-h" style="min-height:52px">Laundry</div>
  <div class="hstack pad-h" style="min-height:52px">Plan trip</div>
  <div class="hstack pad-h" style="min-height:52px">Cook dinner</div>
</div>
<div>
  <div class="t-headline pad-h hstack" style="position:sticky;top:0;z-index:2;min-height:40px;background:var(--ios-glass);backdrop-filter:blur(20px)">Tomorrow</div>
  <div class="hstack pad-h" style="min-height:52px">Dentist</div>
  <div class="hstack pad-h" style="min-height:52px">Groceries</div>
  <div class="hstack pad-h" style="min-height:52px">Call Mum</div>
  <div class="hstack pad-h" style="min-height:52px">Write report</div>
  <div class="hstack pad-h" style="min-height:52px">Cinema</div>
  <div class="hstack pad-h" style="min-height:52px">Run</div>
  <div class="hstack pad-h" style="min-height:52px">Fix bike</div>
  <div class="hstack pad-h" style="min-height:52px">Water plants</div>
</div>`,
      caption: "Scroll down. **Today** stays at the top until **Tomorrow** pushes it away."
    },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`<ScrollView>`", "`ScrollView { VStack { } }`", "Put a stack inside to control spacing and alignment."],
        ["`horizontal`", "`ScrollView(.horizontal) { HStack { } }`", "The axis is the first argument."],
        ["`showsVerticalScrollIndicator={false}`", "`.scrollIndicators(.hidden)`", "Hides both scroll bars."],
        ["`contentContainerStyle={{ padding, gap }}`", "`.padding()` and `VStack(spacing:)` on the inner stack", "Style the content, not the scroll view."],
        ["`contentInset`", "`.contentMargins(16, for: .scrollContent)` or `.safeAreaPadding()`", "iOS 17+. Content still scrolls to the screen edge."],
        ["`ref.current.scrollTo({ y })`", "`ScrollViewReader` + `proxy.scrollTo(id)`", "Scroll to a view with an `.id()`, not to a pixel offset."],
        ["`scrollToEnd()`", "`proxy.scrollTo(lastID, anchor: .bottom)`", "Or `.defaultScrollAnchor(.bottom)` to start at the bottom (iOS 17+)."],
        ["`onScroll` + `contentOffset`", "`.onScrollGeometryChange(for:of:action:)`", "iOS 18+. Calls you only when your value changes."],
        ["track the visible item", "`.scrollPosition(id: $id)` + `.scrollTargetLayout()`", "iOS 17+. Two-way: read it or set it."],
        ["`pagingEnabled`", "`.scrollTargetBehavior(.paging)`", "Use `.containerRelativeFrame(.horizontal)` for full-width pages."],
        ["`snapToInterval` + `decelerationRate=\"fast\"`", "`.scrollTargetBehavior(.viewAligned)` + `.scrollTargetLayout()`", "Snaps to each child. No maths."],
        ["`refreshControl={<RefreshControl />}`", "`.refreshable { await load() }`", "The spinner follows your async code."],
        ["`keyboardDismissMode=\"on-drag\"` / `\"interactive\"`", "`.scrollDismissesKeyboard(.immediately)` / `.interactively`", "Set it on the scroll view."],
        ["`stickyHeaderIndices`", "`LazyVStack(pinnedViews: [.sectionHeaders])`", "Headers come from `Section { } header: { }`."],
        ["`scrollEnabled={false}`", "`.scrollDisabled(true)`", "The content stays where it is."],
        ["`bounces` / `alwaysBounceVertical`", "`.scrollBounceBehavior(.basedOnSize)`", "Bounces only when the content is bigger than the screen."],
        ["`overflow: \"visible\"` for shadows", "`.scrollClipDisabled()`", "iOS 17+."]
      ]
    },
    { t: "warn", title: "Do not put a List inside a ScrollView", text: "React Native warns you not to nest a `FlatList` inside a `ScrollView`. SwiftUI has the same rule. A `List` scrolls by itself, and inside a `ScrollView` it often gets a height of zero, so you see nothing. Use one `List` for the whole screen, or use `LazyVStack` inside the `ScrollView`." },

    {
      t: "exercise",
      title: "Category chips that snap",
      prompt: "Make a `CategoryChips` view: a horizontal scroll view with the chips *All*, *Coffee*, *Tea*, *Juice*, *Smoothies*, *Snacks* and *Desserts*. Hide the scroll bar. Each chip is a capsule with padding. When the user lets go, the row should stop with a chip lined up 16 points from the left edge.",
      hint: "Use `ScrollView(.horizontal)` with an `HStack` marked `.scrollTargetLayout()`. Add `.contentMargins(.horizontal, 16, for: .scrollContent)`, `.scrollTargetBehavior(.viewAligned)` and `.scrollIndicators(.hidden)`.",
      solution: `struct CategoryChips: View {
    let categories = ["All", "Coffee", "Tea", "Juice", "Smoothies", "Snacks", "Desserts"]

    var body: some View {
        ScrollView(.horizontal) {
            HStack(spacing: 8) {
                ForEach(categories, id: \\.self) { category in
                    Text(category)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 8)
                        .background(.blue.opacity(0.12), in: .capsule)
                }
            }
            .scrollTargetLayout()
        }
        .contentMargins(.horizontal, 16, for: .scrollContent)
        .scrollTargetBehavior(.viewAligned)
        .scrollIndicators(.hidden)
    }
}

#Preview {
    CategoryChips()
}`,
      check: "ios",
      explain: "The chips have different widths, and `.viewAligned` still works. With `snapToInterval` in React Native, chips of different widths are hard to snap."
    },
    {
      t: "exercise",
      title: "Jump to the newest message",
      prompt: "Make a `ChatView` with 50 messages (\"Message 1\" to \"Message 50\") in a `ScrollView`. Add a button below the scroll view called **Newest**. Tapping it scrolls smoothly to Message 50.",
      hint: "Wrap everything in `ScrollViewReader { proxy in ... }`. With `ForEach(1...50, id: \\.self)`, each message already has its number as its id, so `proxy.scrollTo(50)` works.",
      solution: `struct ChatView: View {
    var body: some View {
        ScrollViewReader { proxy in
            VStack {
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: 12) {
                        ForEach(1...50, id: \\.self) { number in
                            Text("Message \\(number)")
                        }
                    }
                    .padding()
                }
                Button("Newest") {
                    withAnimation {
                        proxy.scrollTo(50, anchor: .bottom)
                    }
                }
                .padding()
            }
        }
    }
}

#Preview {
    ChatView()
}`,
      check: "ios",
      explain: "`ForEach` gives every row an id, so you do not need `.id()` here. `.id()` is for views that are not built by `ForEach`, like the title in the article example."
    },
    {
      t: "quiz",
      q: "What replaces `pagingEnabled` on a horizontal `ScrollView`?",
      options: ["`.scrollTargetBehavior(.paging)`", "`.tabViewStyle(.page)`", "`ScrollView(.paging)`", "`.scrollPosition(.paging)`"],
      answer: 0,
      why: "`.scrollTargetBehavior(.paging)` stops on full pages. Make each page as wide as the scroll view with `.containerRelativeFrame(.horizontal)`. `.tabViewStyle(.page)` is a different control, a `TabView` with page dots."
    },
    {
      t: "quiz",
      q: "You show 2,000 posts in a `ScrollView` with a `VStack`, and the screen takes seconds to open. What is the smallest fix?",
      options: ["Add `.scrollIndicators(.hidden)`", "Change `VStack` to `LazyVStack`", "Add `.id()` to every post", "Wrap the `VStack` in a `ScrollViewReader`"],
      answer: 1,
      why: "A `VStack` creates all 2,000 posts at once. A `LazyVStack` creates them only when they are about to appear."
    }
  ]
});

// ---------------------------------------------------------------------------
// FlatList → List
// ---------------------------------------------------------------------------
GUIDE.add({
  id: "flatlist",
  section: "lists",
  order: 2,
  title: "FlatList → List",
  navTitle: "FlatList → List",
  rn: ["FlatList", "keyExtractor", "renderItem", "ListEmptyComponent", "onEndReached", "Swipeable", "FlashList"],
  swift: ["List", "ForEach", "Identifiable", ".swipeActions", ".onDelete", ".onMove", "EditButton", ".searchable", "ContentUnavailableView"],
  summary: "`FlatList` becomes `List`. Identifiable data replaces `keyExtractor`, the row closure replaces `renderItem`, and separators, swipe actions, edit mode, search and pull to refresh are built in.",
  minutes: 20,
  blocks: [
    { t: "h", text: "The basic list" },
    { t: "p", text: "A React Native `FlatList` needs three things: `data` (the array), `renderItem` (a function that draws one row) and `keyExtractor` (a function that returns a unique key for each item).\n\nSwiftUI's `List` takes the array and a closure that draws one row. There is no `keyExtractor`. Instead, the item type follows the `Identifiable` protocol. A protocol is a list of rules a type promises to follow. `Identifiable` has one rule: the type must have a property called `id` that is unique." },
    {
      t: "compare",
      title: "A contact list",
      rnFile: "Contacts.tsx",
      swiftFile: "ContactsView.swift",
      rn: `type Contact = { id: string; name: string; phone: string };

const CONTACTS: Contact[] = [
  { id: "1", name: "Ada Park", phone: "555-0101" },
  { id: "2", name: "Ben Okafor", phone: "555-0102" },
  { id: "3", name: "Chen Wei", phone: "555-0103" },
  { id: "4", name: "Dana Silva", phone: "555-0104" },
];

export default function Contacts() {
  return (
    <FlatList
      data={CONTACTS}
      keyExtractor={(contact) => contact.id}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.phone}>{item.phone}</Text>
        </View>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}`,
      swift: `struct Contact: Identifiable {
    let id = UUID()
    let name: String
    let phone: String
}

struct ContactsView: View {
    let contacts = [
        Contact(name: "Ada Park", phone: "555-0101"),
        Contact(name: "Ben Okafor", phone: "555-0102"),
        Contact(name: "Chen Wei", phone: "555-0103"),
        Contact(name: "Dana Silva", phone: "555-0104"),
    ]

    var body: some View {
        NavigationStack {
            List(contacts) { contact in
                VStack(alignment: .leading) {
                    Text(contact.name)
                    Text(contact.phone)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }
            }
            .navigationTitle("Contacts")
        }
    }
}

#Preview {
    ContactsView()
}`,
      check: "ios",
      note: "`let id = UUID()` gives each contact a new random unique id when it is created. If your data comes from a server, use the server's id instead: `let id: Int`."
    },
    {
      t: "preview",
      height: 560,
      html: `<div class="ios-nav"><div class="large">Contacts</div></div>
<div class="ios-list">
  <div class="ios-group">
    <div class="ios-row"><span class="label">Ada Park<span class="sub">555-0101</span></span></div>
    <div class="ios-row"><span class="label">Ben Okafor<span class="sub">555-0102</span></span></div>
    <div class="ios-row"><span class="label">Chen Wei<span class="sub">555-0103</span></span></div>
    <div class="ios-row"><span class="label">Dana Silva<span class="sub">555-0104</span></span></div>
  </div>
</div>`,
      caption: "The default list style on iOS: rounded groups on a grey background, with separators between rows. You wrote no styles."
    },
    { t: "rn", title: "renderItem is a trailing closure", text: "`{ contact in ... }` is the same idea as `renderItem={({ item }) => ...}`. SwiftUI calls it for each row and passes the item. The separators, the row height and the tap highlight are built in, so `ItemSeparatorComponent` is not needed.\n\n`List` is also **lazy**, like `FlatList`. It only creates the rows that are on screen, so 10,000 items are fine." },
    { t: "p", text: "For simple values like strings, you do not need a struct. Write `id: \\.self`. It means \"each value is its own id\", like `keyExtractor={(item) => item}`." },
    {
      t: "code",
      file: "FruitList.swift",
      check: "ios",
      code: `struct FruitList: View {
    let fruits = ["Apple", "Banana", "Cherry", "Mango"]

    var body: some View {
        List(fruits, id: \\.self) { fruit in
            Text(fruit)
        }
    }
}`,
      note: "`\\.self` is a key path. A key path points to a property. `\\.self` points to the value itself, and `\\.name` would point to a `name` property."
    },
    { t: "warn", title: "Ids must be unique and stable", text: "With `id: \\.self`, two equal strings get the same id. SwiftUI then mixes up the rows, the same bug as duplicate keys in React. Also never create the id inside a computed property, like `var id: UUID { UUID() }`. That makes a new id on every redraw, so SwiftUI thinks every row is new. Store the id with `let`." },

    { t: "h", text: "Headers, footers, separators and the empty state" },
    { t: "p", text: "Inside a `List`, you can mix fixed rows and rows from data. `ForEach` repeats a row for each item, like `.map()` in JSX. `Section` groups rows and gives them a `header` and a `footer`. This replaces `ListHeaderComponent` and `ListFooterComponent`.\n\n`ListEmptyComponent` becomes an `.overlay` with `ContentUnavailableView` (iOS 17+). That view draws the standard iOS empty state: a large icon, a title and a description." },
    {
      t: "compare",
      title: "A shopping cart",
      rnFile: "Cart.tsx",
      swiftFile: "CartView.swift",
      rn: `export default function Cart() {
  const [items, setItems] = useState(INITIAL_ITEMS);

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <Text style={styles.row}>{item.name}</Text>}
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={
        items.length > 0 ? <Text style={styles.header}>{items.length} items</Text> : null
      }
      ListFooterComponent={<Text style={styles.footer}>Free delivery over $30.</Text>}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Ionicons name="cart-outline" size={48} />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text>Add something from the shop.</Text>
        </View>
      }
    />
  );
}`,
      swift: `struct CartItem: Identifiable {
    let id = UUID()
    let name: String
}

struct CartView: View {
    @State private var items = [
        CartItem(name: "Oat milk"),
        CartItem(name: "Bananas"),
        CartItem(name: "Coffee beans"),
    ]

    var body: some View {
        NavigationStack {
            List {
                if !items.isEmpty {
                    Section {
                        ForEach(items) { item in
                            Text(item.name)
                        }
                    } header: {
                        Text("\\(items.count) items")
                    } footer: {
                        Text("Free delivery over $30.")
                    }
                }
            }
            .overlay {
                if items.isEmpty {
                    ContentUnavailableView(
                        "Your cart is empty",
                        systemImage: "cart",
                        description: Text("Add something from the shop.")
                    )
                }
            }
            .navigationTitle("Cart")
        }
    }
}`,
      check: "ios",
      note: "`.overlay { }` draws a view on top of the list, in the centre. When `items` is empty, the list has no rows, so only the empty state is visible."
    },
    {
      t: "preview",
      height: 520,
      html: `<div class="ios-nav"><div class="large">Cart</div></div>
<div class="ios-empty" style="padding-top:110px"><i class="sym" data-s="cart"></i><b>Your cart is empty</b><span>Add something from the shop.</span></div>`,
      caption: "The same screen with an empty `items` array. `ContentUnavailableView` draws the icon, title and description."
    },
    { t: "p", text: "Separators are built in. To change them, use modifiers on a row: `.listRowSeparator(.hidden)` hides the line under that row, and `.listRowSeparatorTint(.orange)` colours it." },
    {
      t: "code",
      file: "Separators.swift",
      check: "view",
      code: `        List {
            Text("A normal row")
            Text("No line under this row")
                .listRowSeparator(.hidden)
            Text("An orange line under this row")
                .listRowSeparatorTint(.orange)
            Text("The last row")
        }`
    },

    { t: "h", text: "Pull to refresh and loading more" },
    { t: "p", text: "`FlatList` has `refreshing` and `onRefresh` for pull to refresh. `List` has `.refreshable { }` with async code inside. The spinner shows while your code runs.\n\nFor infinite scroll, `FlatList` calls `onEndReached` near the bottom. In SwiftUI, put a `ProgressView` row at the end of the list and give it `.task(id:)`. A `.task` runs async code when its view appears on screen. So when the user scrolls to the spinner, the next page loads. The `id:` part restarts the task when the number of posts changes. That loads another page if the spinner is still visible after the first one." },
    {
      t: "compare",
      title: "An endless feed",
      rnFile: "Feed.tsx",
      swiftFile: "FeedView.swift",
      rn: `export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadMore = async () => {
    if (!hasMore) return;
    const page = await fetchPage(posts.length);
    setPosts((old) => [...old, ...page]);
    setHasMore(posts.length + page.length < 100);
  };

  const reload = async () => {
    setRefreshing(true);
    setPosts(await fetchPage(0));
    setHasMore(true);
    setRefreshing(false);
  };

  return (
    <FlatList
      data={posts}
      keyExtractor={(post) => String(post.id)}
      renderItem={({ item }) => <Text style={styles.row}>{item.title}</Text>}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      ListFooterComponent={hasMore ? <ActivityIndicator /> : null}
      refreshing={refreshing}
      onRefresh={reload}
    />
  );
}`,
      swift: `struct Post: Identifiable {
    let id: Int
    var title: String { "Post \\(id)" }
}

struct FeedView: View {
    @State private var posts: [Post] = []
    @State private var hasMore = true

    var body: some View {
        List {
            ForEach(posts) { post in
                Text(post.title)
            }
            if hasMore {
                ProgressView()
                    .frame(maxWidth: .infinity)
                    .task(id: posts.count) {
                        await loadMore()
                    }
            }
        }
        .refreshable {
            await reload()
        }
    }

    func loadMore() async {
        let page = await fetchPage(after: posts.count)
        posts.append(contentsOf: page)
        hasMore = posts.count < 100
    }

    func reload() async {
        posts = await fetchPage(after: 0)
        hasMore = true
    }

    // Stands in for a network call that returns 20 posts.
    func fetchPage(after count: Int) async -> [Post] {
        try? await Task.sleep(for: .milliseconds(500))
        return (count + 1...count + 20).map { Post(id: $0) }
    }
}`,
      check: "ios",
      note: "The spinner row also loads the first page: when the list opens, `posts` is empty, so the spinner is on screen and its task runs at once. You do not need a separate `useEffect`."
    },
    { t: "tip", title: "Cancelled automatically", text: "If the user leaves the screen while a page is loading, SwiftUI cancels the `.task`. In React Native you would need an `AbortController` or an `isMounted` flag for this." },

    { t: "h", text: "Swipe actions, delete and move" },
    { t: "p", text: "In React Native, swipe actions come from `react-native-gesture-handler`: you wrap each row in `ReanimatedSwipeable` and draw the buttons in `renderRightActions`.\n\nIn SwiftUI, add `.swipeActions { }` to a row and put `Button`s inside. `edge: .trailing` is the right side (swipe left), and `edge: .leading` is the left side. The first button is the one at the outer edge, and a full swipe runs it. `role: .destructive` makes a button red." },
    {
      t: "compare",
      title: "Swipe to flag or delete",
      rnFile: "MailRow.tsx",
      swiftFile: "InboxView.swift",
      rn: `import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";

function MailRow({ mail, onFlag, onDelete }: Props) {
  return (
    <ReanimatedSwipeable
      renderRightActions={() => (
        <View style={styles.actions}>
          <Pressable style={styles.flag} onPress={onFlag}>
            <Text style={styles.actionText}>Flag</Text>
          </Pressable>
          <Pressable style={styles.delete} onPress={onDelete}>
            <Text style={styles.actionText}>Delete</Text>
          </Pressable>
        </View>
      )}
    >
      <Text style={styles.row}>{mail.subject}</Text>
    </ReanimatedSwipeable>
  );
}
// The app root also needs a GestureHandlerRootView.`,
      swift: `struct Mail: Identifiable {
    let id = UUID()
    let subject: String
    var isFlagged = false
}

struct InboxView: View {
    @State private var mails = [
        Mail(subject: "Lunch on Friday?"),
        Mail(subject: "Your order has shipped"),
        Mail(subject: "Team photos"),
    ]

    var body: some View {
        List {
            ForEach(mails) { mail in
                HStack {
                    Text(mail.subject)
                    Spacer()
                    if mail.isFlagged {
                        Image(systemName: "flag.fill")
                            .foregroundStyle(.orange)
                    }
                }
                .swipeActions(edge: .trailing) {
                    Button("Delete", systemImage: "trash", role: .destructive) {
                        mails.removeAll { $0.id == mail.id }
                    }
                    Button("Flag", systemImage: "flag") {
                        toggleFlag(mail)
                    }
                    .tint(.orange)
                }
            }
        }
    }

    func toggleFlag(_ mail: Mail) {
        if let index = mails.firstIndex(where: { $0.id == mail.id }) {
            mails[index].isFlagged.toggle()
        }
    }
}`,
      check: "ios",
      note: "`mail` inside the row is a copy, so you change the array itself. `firstIndex(where:)` finds the position of the item, like `findIndex` in JavaScript. `removeAll { }` is like `filter` but changes the array in place."
    },
    { t: "p", text: "For delete and reorder, SwiftUI has two modifiers that go on the `ForEach`, not on the `List`. `.onDelete` turns on swipe to delete. `.onMove` turns on drag handles. Add an `EditButton` to the toolbar, and in edit mode each row shows a red delete button and a handle. In React Native, reordering needs another package." },
    {
      t: "code",
      file: "ShoppingList.swift",
      check: "ios",
      code: `struct ShoppingList: View {
    @State private var items = ["Eggs", "Bread", "Apples", "Rice"]

    var body: some View {
        NavigationStack {
            List {
                ForEach(items, id: \\.self) { item in
                    Text(item)
                }
                .onDelete { offsets in
                    items.remove(atOffsets: offsets)
                }
                .onMove { source, destination in
                    items.move(fromOffsets: source, toOffset: destination)
                }
            }
            .navigationTitle("Shopping")
            .toolbar {
                EditButton()
            }
        }
    }
}

#Preview {
    ShoppingList()
}`,
      note: "`offsets` and `source` are `IndexSet`s: sets of row positions. `remove(atOffsets:)` and `move(fromOffsets:toOffset:)` are helpers that SwiftUI adds to arrays for exactly this job."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="t-footnote secondary">A row swiped to the left</div>
<div class="ios-group r10">
  <div class="ios-row"><span class="label">Lunch on Friday?</span></div>
  <div class="swipe-row"><div class="ios-row"><span class="label">Your order has shipped</span></div><div class="swipe-actions"><span class="bg-orange">Flag</span><span class="bg-red">Delete</span></div></div>
  <div class="ios-row"><span class="label">Team photos</span></div>
</div>
<div class="t-footnote secondary">Edit mode, after tapping Edit</div>
<div class="ios-group r10">
  <div class="ios-row"><span class="ios-icon bg-red" style="width:22px;height:22px;border-radius:11px"><i class="sym" data-s="minus"></i></span><span class="label">Eggs</span><i class="sym tertiary" data-s="line.3.horizontal"></i></div>
  <div class="ios-row"><span class="ios-icon bg-red" style="width:22px;height:22px;border-radius:11px"><i class="sym" data-s="minus"></i></span><span class="label">Bread</span><i class="sym tertiary" data-s="line.3.horizontal"></i></div>
  <div class="ios-row"><span class="ios-icon bg-red" style="width:22px;height:22px;border-radius:11px"><i class="sym" data-s="minus"></i></span><span class="label">Apples</span><i class="sym tertiary" data-s="line.3.horizontal"></i></div>
</div>`,
      caption: "Top: `.swipeActions` with Flag and Delete. Bottom: edit mode from `.onDelete`, `.onMove` and `EditButton`. The lines on the right are the drag handles."
    },

    { t: "h", text: "Selection, styles and row modifiers" },
    { t: "p", text: "To let the user pick rows, pass a binding to `List(selection:)`. For many rows, the binding is a `Set` of ids. On iPhone, the user picks rows in edit mode: tap **Edit**, then tap rows to tick them. In React Native you would keep an array of selected ids and draw the ticks yourself." },
    {
      t: "code",
      file: "TeamPicker.swift",
      check: "ios",
      code: `struct TeamPicker: View {
    let people = ["Ada", "Ben", "Chen", "Dana", "Eli"]
    @State private var selected = Set<String>()

    var body: some View {
        NavigationStack {
            List(people, id: \\.self, selection: $selected) { person in
                Text(person)
            }
            .navigationTitle("\\(selected.count) selected")
            .toolbar {
                EditButton()
            }
        }
    }
}`,
      note: "The set holds ids, so its type matches the ids of the rows: `String` here, because of `id: \\.self`."
    },
    { t: "p", text: "`.listStyle()` changes the whole look. On iPhone the default is `.insetGrouped`: rounded groups on a grey background. `.plain` is edge to edge on white, closer to a default `FlatList`. Row modifiers change one row: `.listRowBackground()` sets its colour, and `.listRowInsets()` sets its padding." },
    {
      t: "code",
      file: "ListStyles.swift",
      check: "view",
      code: `        List {
            Section("Today") {
                Text("Run 5 km")
                    .listRowBackground(Color.green.opacity(0.15))
                Text("Stretch")
                Text("Drink water")
                    .listRowInsets(EdgeInsets(top: 0, leading: 40, bottom: 0, trailing: 16))
            }
        }
        .listStyle(.plain)`
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="t-footnote secondary mono">.listStyle(.plain)</div>
<div class="ios-plain" style="border-radius:12px;overflow:hidden">
  <div class="ios-header">Today</div>
  <div class="ios-row" style="background:color-mix(in srgb, var(--ios-green) 15%, var(--ios-plain))"><span class="label">Run 5 km</span></div>
  <div class="ios-row"><span class="label">Stretch</span></div>
  <div class="ios-row" style="padding-left:40px"><span class="label">Drink water</span></div>
</div>
<div class="t-footnote secondary mono">.listStyle(.insetGrouped)</div>
<div class="ios-list" style="padding:0">
  <div class="ios-header">Today</div>
  <div class="ios-group">
    <div class="ios-row" style="background:color-mix(in srgb, var(--ios-green) 15%, var(--ios-bg2))"><span class="label">Run 5 km</span></div>
    <div class="ios-row"><span class="label">Stretch</span></div>
    <div class="ios-row" style="padding-left:40px"><span class="label">Drink water</span></div>
  </div>
</div>`,
      caption: "The same list with two styles. The green row uses `.listRowBackground`, and the last row uses `.listRowInsets` with 40 points on the left."
    },
    {
      t: "table",
      head: ["Style", "Looks like"],
      rows: [
        ["`.automatic` (default)", "`.insetGrouped` on iPhone"],
        ["`.insetGrouped`", "Rounded groups with space around them, like the Settings app"],
        ["`.plain`", "Edge-to-edge rows on a plain background. Section headers stick to the top."],
        ["`.grouped`", "Groups that go from edge to edge, with no rounded corners"],
        ["`.inset`", "Like `.plain`, with margins at the sides"],
        ["`.sidebar`", "For iPad sidebars. Sections can collapse."]
      ]
    },

    { t: "h", text: "Search" },
    { t: "p", text: "In React Native you put a `TextInput` in `ListHeaderComponent` and filter the data. In SwiftUI, add `.searchable(text:)` to the list inside a `NavigationStack`. iOS draws the standard search field and places it for you, with a clear button and a cancel button. You still filter the data yourself, with a computed property.\n\n`ContentUnavailableView.search(text:)` is a ready-made \"No results\" state." },
    {
      t: "compare",
      title: "Searching a list",
      rnFile: "CountryList.tsx",
      swiftFile: "CountryList.swift",
      rn: `export default function CountryList() {
  const [query, setQuery] = useState("");
  const filtered = COUNTRIES.filter((c) =>
    c.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <FlatList
      data={filtered}
      keyExtractor={(c) => c}
      renderItem={({ item }) => <Text style={styles.row}>{item}</Text>}
      keyboardDismissMode="on-drag"
      ListHeaderComponent={
        <TextInput
          placeholder="Search countries"
          value={query}
          onChangeText={setQuery}
          clearButtonMode="while-editing"
          style={styles.search}
        />
      }
      ListEmptyComponent={<Text>No results for "{query}"</Text>}
    />
  );
}`,
      swift: `struct CountryList: View {
    let countries = ["Argentina", "Brazil", "Canada", "Denmark",
                     "Egypt", "France", "Ghana", "India"]
    @State private var query = ""

    private var filtered: [String] {
        if query.isEmpty { return countries }
        return countries.filter { $0.localizedStandardContains(query) }
    }

    var body: some View {
        NavigationStack {
            List(filtered, id: \\.self) { country in
                Text(country)
            }
            .navigationTitle("Countries")
            .searchable(text: $query, prompt: "Search countries")
            .overlay {
                if filtered.isEmpty {
                    ContentUnavailableView.search(text: query)
                }
            }
        }
    }
}`,
      check: "ios",
      note: "`localizedStandardContains` ignores upper and lower case and accents, so \"egy\" finds \"Egypt\". This is how the system apps search."
    },

    { t: "h", text: "Performance: List, LazyVStack and FlashList" },
    { t: "p", text: "In React Native, long lists need care. You tune `FlatList` with `windowSize`, `initialNumToRender` and `getItemLayout`, or you switch to FlashList, which recycles row views.\n\nSwiftUI's `List` is built on the same system view that iOS uses for its own lists, and it reuses rows as you scroll. It has no tuning props, and you do not need them. Keep three habits: give items **stable ids**, keep row views small, and do not do slow work (like formatting thousands of dates or decoding images) inside `body`.\n\nUse `LazyVStack` in a `ScrollView` instead of `List` when you want your own design with no list look: cards with shadows, a custom gap between items, or a feed mixed with other content. You lose swipe actions, edit mode and selection." },
    {
      t: "code",
      file: "RecipeFeed.swift",
      check: "ios",
      code: `struct RecipeFeed: View {
    let recipes = ["Pancakes", "Tomato soup", "Green curry", "Banana bread"]

    var body: some View {
        ScrollView {
            LazyVStack(spacing: 16) {
                ForEach(recipes, id: \\.self) { recipe in
                    VStack(alignment: .leading, spacing: 8) {
                        RoundedRectangle(cornerRadius: 12)
                            .fill(.orange.gradient)
                            .frame(height: 160)
                        Text(recipe)
                            .font(.headline)
                    }
                    .padding()
                    .background(.background, in: .rect(cornerRadius: 20))
                    .shadow(color: .black.opacity(0.1), radius: 8, y: 4)
                }
            }
            .padding()
        }
        .background(.gray.opacity(0.1))
    }
}`,
      note: "A card feed is a good fit for `LazyVStack`. The cards have no separators, no row highlight, and their own spacing."
    },
    {
      t: "table",
      head: ["You need", "Use"],
      rows: [
        ["A list of data with the standard iOS look", "`List`"],
        ["Swipe actions, delete, reorder or multi-select", "`List`"],
        ["Your own card design, spacing and backgrounds", "`ScrollView` + `LazyVStack`"],
        ["A horizontal list", "`ScrollView(.horizontal)` + `LazyHStack` (`List` only scrolls down)"],
        ["Several columns, like `numColumns`", "`LazyVGrid` (see [SectionList & grids](#sectionlist))"],
        ["A short, fixed screen of content", "`ScrollView` + `VStack`"]
      ]
    },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`data` + `renderItem`", "`List(items) { item in ... }`", "The closure draws one row."],
        ["`keyExtractor`", "`Identifiable` (an `id` property) or `id: \\.self`", "Ids must be unique and must not change."],
        ["`.map()` inside a `ScrollView`", "`ForEach(items) { item in ... }`", "Works inside `List`, stacks and grids."],
        ["`ItemSeparatorComponent`", "built in; `.listRowSeparator(.hidden)`, `.listRowSeparatorTint()`", "Set on a row."],
        ["`ListHeaderComponent` / `ListFooterComponent`", "`Section { } header: { } footer: { }`, or a fixed row", "You can mix fixed rows and `ForEach` in one `List`."],
        ["`ListEmptyComponent`", "`.overlay { if items.isEmpty { ContentUnavailableView(...) } }`", "iOS 17+."],
        ["`onEndReached` + `onEndReachedThreshold`", "a last `ProgressView` row with `.task(id:)`", "Runs when the row appears."],
        ["`refreshing` + `onRefresh`", "`.refreshable { await reload() }`", "No refreshing state to manage."],
        ["`ReanimatedSwipeable` / `Swipeable`", "`.swipeActions(edge:) { Button(...) }`", "No extra package or root view."],
        ["delete button logic", "`.onDelete { offsets in }` on `ForEach`", "Also gives swipe to delete."],
        ["a reorder package", "`.onMove { from, to in }` + `EditButton()`", "Drag handles appear in edit mode."],
        ["selected ids in state", "`List(selection: $selectedIDs)`", "Multi-select happens in edit mode on iPhone."],
        ["row and list styles", "`.listStyle()`, `.listRowBackground()`, `.listRowInsets()`", "The default is `.insetGrouped`."],
        ["a search `TextInput` in the header", "`.searchable(text: $query)`", "Put the list inside a `NavigationStack`."],
        ["`scrollToIndex`", "`ScrollViewReader` + `proxy.scrollTo(item.id)`", "Works with `List` too."],
        ["`extraData`", "nothing", "The list redraws when the state it reads changes."],
        ["`windowSize`, `initialNumToRender`, `getItemLayout`", "nothing", "`List` handles this itself."],
        ["`horizontal`", "`ScrollView(.horizontal) { LazyHStack { } }`", "`List` is vertical only."],
        ["`numColumns`", "`LazyVGrid`", "See [SectionList & grids](#sectionlist)."]
      ]
    },
    { t: "warn", title: "onDelete goes on ForEach", text: "`.onDelete` and `.onMove` are modifiers of `ForEach`, not of `List`. If you use `List(items) { }` with the data directly, there is no `ForEach` to attach them to. Write `List { ForEach(items) { } .onDelete { } }` instead." },

    {
      t: "exercise",
      title: "A to-do list you can edit",
      prompt: "Make a `TodoList` screen. Show the tasks *Buy milk*, *Walk the dog* and *Call Mum* in a `List` with the title **To do**. The user can swipe to delete a task, and reorder tasks after tapping an **Edit** button in the toolbar. When the list is empty, show a `ContentUnavailableView` that says **All done** with the system image `checkmark.circle`.",
      hint: "Put a `ForEach(tasks, id: \\.self)` inside the `List`, with `.onDelete` and `.onMove`. Add `.overlay { if tasks.isEmpty { ... } }` and `.toolbar { EditButton() }`.",
      solution: `struct TodoList: View {
    @State private var tasks = ["Buy milk", "Walk the dog", "Call Mum"]

    var body: some View {
        NavigationStack {
            List {
                ForEach(tasks, id: \\.self) { task in
                    Text(task)
                }
                .onDelete { offsets in
                    tasks.remove(atOffsets: offsets)
                }
                .onMove { source, destination in
                    tasks.move(fromOffsets: source, toOffset: destination)
                }
            }
            .overlay {
                if tasks.isEmpty {
                    ContentUnavailableView("All done", systemImage: "checkmark.circle")
                }
            }
            .navigationTitle("To do")
            .toolbar {
                EditButton()
            }
        }
    }
}

#Preview {
    TodoList()
}`,
      check: "ios",
      explain: "Delete all three tasks and the empty state appears by itself, because the `if` reads the same `tasks` state."
    },
    {
      t: "quiz",
      q: "What replaces `keyExtractor` in SwiftUI?",
      options: ["A `key:` argument on every row", "The `Identifiable` protocol, or `id: \\.self`", "`.tag()` on every row", "Nothing, SwiftUI does not need ids"],
      answer: 1,
      why: "`List` and `ForEach` need a unique, stable id for each item. `Identifiable` types bring their own `id`. For simple values, `id: \\.self` uses the value itself."
    },
    {
      t: "quiz",
      q: "How do you show a loading spinner and load the next page when the user reaches the end of a `List`?",
      options: ["`onEndReached` on the `List`", "A last `ProgressView` row with `.task(id: items.count)`", "`.refreshable` on the last row", "A `Timer` that checks the scroll position"],
      answer: 1,
      why: "A `.task` runs when its view appears. Putting it on a spinner at the end means it runs when the user scrolls to the end. `.refreshable` is for pull to refresh at the top."
    }
  ]
});

// ---------------------------------------------------------------------------
// SectionList & grids
// ---------------------------------------------------------------------------
GUIDE.add({
  id: "sectionlist",
  section: "lists",
  order: 3,
  title: "SectionList & grids",
  navTitle: "SectionList & grids",
  rn: ["SectionList", "renderSectionHeader", "stickySectionHeadersEnabled", "numColumns", "columnWrapperStyle"],
  swift: ["Section", "Dictionary(grouping:by:)", "Section(isExpanded:)", "LazyVGrid", "GridItem", "LazyHGrid", "Grid", "GridRow"],
  summary: "`SectionList` becomes a `List` with a `Section` for each group. `FlatList` with `numColumns` becomes `LazyVGrid`, and SwiftUI adds horizontal grids and small aligned tables with `Grid`.",
  minutes: 18,
  blocks: [
    { t: "h", text: "SectionList → List with Section" },
    { t: "p", text: "A React Native `SectionList` takes an array of sections. Each section has a `title` and a `data` array. You pass `renderItem` for the rows and `renderSectionHeader` for the headers.\n\nSwiftUI has no separate component for this. You use the same `List`, with two `ForEach` loops inside each other. The outer loop makes one `Section` per group. The inner loop makes the rows of that group. `Section(\"Title\")` draws the header for you." },
    {
      t: "compare",
      title: "A grocery list in aisles",
      rnFile: "Groceries.tsx",
      swiftFile: "GroceriesView.swift",
      rn: `const SECTIONS = [
  { title: "Fruit", data: ["Apples", "Bananas", "Pears"] },
  { title: "Dairy", data: ["Milk", "Yogurt"] },
  { title: "Bakery", data: ["Bread", "Croissants"] },
];

export default function Groceries() {
  return (
    <SectionList
      sections={SECTIONS}
      keyExtractor={(item) => item}
      renderItem={({ item }) => <Text style={styles.row}>{item}</Text>}
      renderSectionHeader={({ section }) => (
        <Text style={styles.header}>{section.title}</Text>
      )}
    />
  );
}`,
      swift: `struct Aisle: Identifiable {
    let id = UUID()
    let title: String
    let items: [String]
}

struct GroceriesView: View {
    let aisles = [
        Aisle(title: "Fruit", items: ["Apples", "Bananas", "Pears"]),
        Aisle(title: "Dairy", items: ["Milk", "Yogurt"]),
        Aisle(title: "Bakery", items: ["Bread", "Croissants"]),
    ]

    var body: some View {
        NavigationStack {
            List {
                ForEach(aisles) { aisle in
                    Section(aisle.title) {
                        ForEach(aisle.items, id: \\.self) { item in
                            Text(item)
                        }
                    }
                }
            }
            .navigationTitle("Groceries")
        }
    }
}

#Preview {
    GroceriesView()
}`,
      check: "ios",
      note: "For a footer, or a header with an icon, use `Section { rows } header: { } footer: { }`. This replaces `renderSectionFooter`."
    },
    {
      t: "preview",
      height: 640,
      html: `<div class="ios-nav"><div class="large">Groceries</div></div>
<div class="ios-list">
  <div class="ios-header">Fruit</div>
  <div class="ios-group">
    <div class="ios-row"><span class="label">Apples</span></div>
    <div class="ios-row"><span class="label">Bananas</span></div>
    <div class="ios-row"><span class="label">Pears</span></div>
  </div>
  <div class="ios-header">Dairy</div>
  <div class="ios-group">
    <div class="ios-row"><span class="label">Milk</span></div>
    <div class="ios-row"><span class="label">Yogurt</span></div>
  </div>
  <div class="ios-header">Bakery</div>
  <div class="ios-group">
    <div class="ios-row"><span class="label">Bread</span></div>
    <div class="ios-row"><span class="label">Croissants</span></div>
  </div>
</div>`,
      caption: "Each `Section` is a rounded group with a small grey header. This is the default `.insetGrouped` style."
    },
    { t: "rn", title: "One list component for everything", text: "React Native has `FlatList` for flat data and `SectionList` for grouped data. SwiftUI has only `List`. Grouping is not a different component, it is a `Section` inside the list. So swipe actions, `.onDelete`, `.searchable` and `.refreshable` from the [FlatList → List](#flatlist) page all work here too." },

    { t: "h", text: "Grouping data with Dictionary(grouping:by:)" },
    { t: "p", text: "Data from a server is usually a flat array. To show it in sections, you group it first. In TypeScript you write a `reduce` or use a `groupBy` helper.\n\nSwift has this built in: `Dictionary(grouping:by:)`. It takes an array and a closure that returns a key for each item. It gives back a dictionary: each key maps to the array of items with that key. A dictionary has no order, so sort the keys before you show them." },
    {
      t: "compare",
      title: "Group names by first letter",
      rnLang: "ts",
      rnFile: "group.ts",
      swiftFile: "Group.swift",
      rn: `type Contact = { name: string };

const contacts: Contact[] = [
  { name: "Ben" }, { name: "Ada" }, { name: "Chen" },
  { name: "Amir" }, { name: "Bea" }, { name: "Cleo" },
];

const groups = contacts.reduce<Record<string, Contact[]>>((acc, c) => {
  const letter = c.name[0];
  (acc[letter] ??= []).push(c);
  return acc;
}, {});

for (const letter of Object.keys(groups).sort()) {
  console.log(letter, groups[letter].map((c) => c.name).sort());
}`,
      swift: `struct Contact {
    let name: String
}

let contacts = [
    Contact(name: "Ben"), Contact(name: "Ada"), Contact(name: "Chen"),
    Contact(name: "Amir"), Contact(name: "Bea"), Contact(name: "Cleo"),
]

let groups = Dictionary(grouping: contacts) { contact in
    String(contact.name.prefix(1))
}

for letter in groups.keys.sorted() {
    let names = groups[letter, default: []].map(\\.name).sorted()
    print(letter, names)
}`,
      check: "run",
      note: "`prefix(1)` takes the first character. `groups[letter, default: []]` reads a key and gives an empty array if the key is missing, so you do not need `!`."
    },
    {
      t: "code",
      label: "Output of the Swift code",
      check: "run",
      code: `let groups = Dictionary(grouping: ["Ben", "Ada", "Chen", "Amir", "Bea", "Cleo"]) { name in
    String(name.prefix(1))
}

for letter in groups.keys.sorted() {
    print(letter, groups[letter, default: []].sorted())
}`,
      output: `A ["Ada", "Amir"]
B ["Bea", "Ben"]
C ["Chen", "Cleo"]`,
      note: "The same idea with plain strings, so you can see the result. The keys come out sorted because of `.sorted()`."
    },

    { t: "h", text: "Sticky headers and collapsible sections" },
    { t: "p", text: "In a React Native `SectionList` on iOS, the headers stick to the top while you scroll (`stickySectionHeadersEnabled`). In SwiftUI, headers stick in the `.plain` list style. Here is a contact list built from the grouped dictionary:" },
    {
      t: "code",
      file: "ContactsByLetter.swift",
      check: "ios",
      code: `struct Contact: Identifiable {
    let id = UUID()
    let name: String
}

struct ContactsByLetter: View {
    let contacts = ["Ada", "Amir", "Ben", "Bea", "Chen", "Cleo", "Dana", "Eli", "Emma", "Finn"]
        .map { Contact(name: $0) }

    private var groups: [String: [Contact]] {
        Dictionary(grouping: contacts) { String($0.name.prefix(1)) }
    }

    var body: some View {
        List {
            ForEach(groups.keys.sorted(), id: \\.self) { letter in
                Section(letter) {
                    ForEach(groups[letter, default: []]) { contact in
                        Text(contact.name)
                    }
                }
            }
        }
        .listStyle(.plain)
    }
}

#Preview {
    ContactsByLetter()
}`,
      note: "`groups` is a computed property. When `contacts` changes, the sections update by themselves."
    },
    { t: "p", text: "For sections that open and close, React Native has no built-in option. You keep a state for each section and hide its rows yourself.\n\nSwiftUI (iOS 17+) has `Section(isExpanded:)`. It takes a binding to a `Bool`. When the value is `false`, the rows are hidden. In the `.sidebar` list style, iOS draws a chevron in each header, and tapping the header opens or closes the section. With many sections, keep a `Set` of the open ones and make a custom binding for each section with `Binding(get:set:)`." },
    {
      t: "code",
      file: "FAQView.swift",
      check: "ios",
      code: `struct FAQGroup: Identifiable {
    let id: String          // the title
    let answers: [String]
}

struct FAQView: View {
    let groups = [
        FAQGroup(id: "Shipping", answers: ["Orders ship in 2 days.", "You get a tracking link by email."]),
        FAQGroup(id: "Returns", answers: ["Return items within 30 days."]),
        FAQGroup(id: "Payment", answers: ["We take cards and gift cards."]),
    ]
    @State private var open: Set<String> = ["Shipping"]

    var body: some View {
        List {
            ForEach(groups) { group in
                Section(group.id, isExpanded: isOpen(group.id)) {
                    ForEach(group.answers, id: \\.self) { answer in
                        Text(answer)
                    }
                }
            }
        }
        .listStyle(.sidebar)
    }

    // A binding that reads and writes one title in the "open" set.
    func isOpen(_ title: String) -> Binding<Bool> {
        Binding(
            get: { open.contains(title) },
            set: { isOn in
                if isOn { open.insert(title) } else { open.remove(title) }
            }
        )
    }
}`,
      note: "There is also `DisclosureGroup` for a single row that opens and closes. See [Accordion → DisclosureGroup](#accordion)."
    },

    { t: "h", text: "numColumns → LazyVGrid" },
    { t: "p", text: "In React Native, a grid is a `FlatList` with `numColumns`, plus `columnWrapperStyle` for the gap between columns.\n\nIn SwiftUI, a grid is a `LazyVGrid` inside a `ScrollView`. You describe the columns with an array of `GridItem`s, one for each column. `.flexible()` columns share the width equally, like `flex: 1`. `spacing` on a `GridItem` is the gap after that column, and `spacing` on the grid is the gap between rows. Like `LazyVStack`, the grid creates cells only when they are about to appear." },
    {
      t: "compare",
      title: "A two-column product grid",
      rnFile: "Products.tsx",
      swiftFile: "ProductGrid.swift",
      rn: `export default function Products() {
  return (
    <FlatList
      data={PRODUCTS}
      numColumns={2}
      keyExtractor={(p) => p.id}
      columnWrapperStyle={{ gap: 12 }}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.photo} />
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.price}>\${item.price.toFixed(2)}</Text>
        </View>
      )}
    />
  );
}
// styles.card: flex 1, so two cards share each row
// styles.photo: aspectRatio 1, borderRadius 12`,
      swift: `struct Product: Identifiable {
    let id = UUID()
    let name: String
    let price: Double
}

struct ProductGrid: View {
    let products = [
        Product(name: "Desk lamp", price: 39),
        Product(name: "Plant pot", price: 12),
        Product(name: "Wall clock", price: 25),
        Product(name: "Cushion", price: 18),
    ]

    let columns = [
        GridItem(.flexible(), spacing: 12),
        GridItem(.flexible(), spacing: 12),
    ]

    var body: some View {
        ScrollView {
            LazyVGrid(columns: columns, spacing: 16) {
                ForEach(products) { product in
                    VStack(alignment: .leading, spacing: 6) {
                        RoundedRectangle(cornerRadius: 12)
                            .fill(.mint.gradient)
                            .aspectRatio(1, contentMode: .fit)
                        Text(product.name)
                            .font(.headline)
                        Text(product.price, format: .currency(code: "USD"))
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .padding()
        }
    }
}

#Preview {
    ProductGrid()
}`,
      check: "ios",
      note: "For three columns, write `Array(repeating: GridItem(.flexible()), count: 3)` instead of listing them."
    },
    {
      t: "preview",
      plain: true,
      height: 620,
      html: `<div class="ios-grid pad" style="--cols:2;--gap:16px 12px">
  <div class="vstack stretch" style="--gap:6px"><div class="ios-img square" style="--img:linear-gradient(160deg,#00C7BE,#7FE0D9)"></div><span class="t-headline">Desk lamp</span><span class="secondary">$39.00</span></div>
  <div class="vstack stretch" style="--gap:6px"><div class="ios-img square" style="--img:linear-gradient(160deg,#00C7BE,#7FE0D9)"></div><span class="t-headline">Plant pot</span><span class="secondary">$12.00</span></div>
  <div class="vstack stretch" style="--gap:6px"><div class="ios-img square" style="--img:linear-gradient(160deg,#00C7BE,#7FE0D9)"></div><span class="t-headline">Wall clock</span><span class="secondary">$25.00</span></div>
  <div class="vstack stretch" style="--gap:6px"><div class="ios-img square" style="--img:linear-gradient(160deg,#00C7BE,#7FE0D9)"></div><span class="t-headline">Cushion</span><span class="secondary">$18.00</span></div>
</div>`,
      caption: "Two flexible columns with a 12 point gap. The squares come from `.aspectRatio(1, contentMode: .fit)`."
    },
    {
      t: "table",
      head: ["GridItem size", "What it does", "React Native idea"],
      rows: [
        ["`.flexible()`", "Shares the free width with the other flexible columns. You can add `minimum:` and `maximum:`.", "`flex: 1`"],
        ["`.fixed(100)`", "Always exactly 100 points wide.", "`width: 100`"],
        ["`.adaptive(minimum: 100)`", "One `GridItem` that becomes **as many columns as fit**, each at least 100 points wide.", "Computing `numColumns` from the screen width"]
      ]
    },

    { t: "h", text: "A photo grid" },
    { t: "p", text: "A photo grid has square cells with small gaps, and the number of columns should fit the screen. In React Native you calculate the cell size from `useWindowDimensions`. If the number of columns changes (for example on an iPad), `FlatList` even needs a new `key`, because it cannot change `numColumns` while it is on screen.\n\nIn SwiftUI, one `.adaptive(minimum: 100)` column does all of this. On an iPhone you get 3 columns. On an iPad you get many more. You write no maths." },
    {
      t: "compare",
      title: "Square photos that fit the screen",
      rnFile: "PhotoGrid.tsx",
      swiftFile: "PhotoGrid.swift",
      rn: `import { Image } from "expo-image";

export default function PhotoGrid({ photos }: { photos: string[] }) {
  const { width } = useWindowDimensions();
  const size = (width - 4) / 3; // 3 columns and two 2-point gaps

  return (
    <FlatList
      data={photos}
      numColumns={3}
      keyExtractor={(uri) => uri}
      columnWrapperStyle={{ gap: 2 }}
      contentContainerStyle={{ gap: 2 }}
      renderItem={({ item }) => (
        <Image
          source={item}
          style={{ width: size, height: size }}
          contentFit="cover"
        />
      )}
    />
  );
}`,
      swift: `struct PhotoGrid: View {
    let columns = [GridItem(.adaptive(minimum: 100), spacing: 2)]

    var body: some View {
        ScrollView {
            LazyVGrid(columns: columns, spacing: 2) {
                ForEach(1...60, id: \\.self) { number in
                    Color.gray.opacity(0.2)
                        .aspectRatio(1, contentMode: .fit)
                        .overlay {
                            AsyncImage(url: URL(string: "https://example.com/photos/\\(number).jpg")) { image in
                                image
                                    .resizable()
                                    .scaledToFill()
                            } placeholder: {
                                ProgressView()
                            }
                        }
                        .clipped()
                }
            }
        }
    }
}`,
      check: "ios",
      note: "The grey square sets the cell size. The photo fills it with `.scaledToFill()`, and `.clipped()` cuts off what sticks out. Together they work like `contentFit=\"cover\"`."
    },
    {
      t: "preview",
      plain: true,
      height: 560,
      html: `<div class="ios-grid" style="--cols:3;--gap:2px">
  <div class="ios-img square r0 img-sky mountains"></div>
  <div class="ios-img square r0 img-sunset"></div>
  <div class="ios-img square r0 img-forest mountains"></div>
  <div class="ios-img square r0 img-ocean"></div>
  <div class="ios-img square r0 img-dusk mountains"></div>
  <div class="ios-img square r0 img-sand"></div>
  <div class="ios-img square r0 img-night"></div>
  <div class="ios-img square r0 img-food"></div>
  <div class="ios-img square r0 img-sky"></div>
  <div class="ios-img square r0 img-forest"></div>
  <div class="ios-img square r0 img-sunset mountains"></div>
  <div class="ios-img square r0 img-ocean mountains"></div>
  <div class="ios-img square r0 img-sand mountains"></div>
  <div class="ios-img square r0 img-dusk"></div>
  <div class="ios-img square r0 img-night"></div>
  <div class="ios-img square r0 img-food"></div>
  <div class="ios-img square r0 img-sky mountains"></div>
  <div class="ios-img square r0 img-forest"></div>
</div>`,
      caption: "On a 390 point wide iPhone, `.adaptive(minimum: 100)` fits 3 columns. Gradients stand in for the photos."
    },
    { t: "warn", title: "Always clip filled images", text: "`.scaledToFill()` makes an image bigger than its frame. Without `.clipped()`, it draws over its neighbours and the grid looks broken. Put the image in an `.overlay` on a fixed-size shape, then clip, as in the example." },

    { t: "h", text: "LazyHGrid: a grid that scrolls sideways" },
    { t: "p", text: "`FlatList` cannot combine `numColumns` with `horizontal`. To make a sideways grid in React Native, you split the data into pairs and stack each pair yourself.\n\nSwiftUI has `LazyHGrid`. It works like a `LazyVGrid`, but sideways: you describe **rows** instead of columns, and put it in a horizontal `ScrollView`. Items fill the first column from top to bottom, then the next column." },
    {
      t: "compare",
      title: "Two rows of shortcuts",
      rnFile: "Shortcuts.tsx",
      swiftFile: "ShortcutGrid.swift",
      rn: `// Group the items into pairs: [[a, b], [c, d], ...]
const pairs = chunk(SHORTCUTS, 2);

export default function Shortcuts() {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}
    >
      {pairs.map((pair, i) => (
        <View key={i} style={{ gap: 12 }}>
          {pair.map((s) => (
            <Text key={s} style={styles.tile}>{s}</Text>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}`,
      swift: `struct ShortcutGrid: View {
    let shortcuts = ["Timer", "Alarm", "Notes", "Music",
                     "Maps", "Photos", "Mail", "Weather"]
    let rows = [GridItem(.fixed(60)), GridItem(.fixed(60))]

    var body: some View {
        ScrollView(.horizontal) {
            LazyHGrid(rows: rows, spacing: 12) {
                ForEach(shortcuts, id: \\.self) { shortcut in
                    Text(shortcut)
                        .frame(width: 140, height: 60)
                        .background(.blue.opacity(0.12), in: .rect(cornerRadius: 14))
                }
            }
            .padding(.horizontal)
        }
        .scrollIndicators(.hidden)
    }
}`,
      check: "ios",
      note: "Timer and Alarm are in the first column, Notes and Music in the second, and so on."
    },

    { t: "h", text: "Grid for small tables, and masonry" },
    { t: "p", text: "Sometimes you need a small table where the columns line up, like a weather forecast. In React Native you give each column a fixed width and check that the text fits.\n\nSwiftUI has `Grid` with `GridRow` (iOS 16+). Each `GridRow` is a row, and each view in it is a cell. Every column becomes as wide as its widest cell, so all rows line up. A view that is not in a `GridRow`, like `Divider()`, spans the full width. `Grid` is not lazy, so use it for small amounts of data only." },
    {
      t: "code",
      file: "ForecastTable.swift",
      check: "ios",
      code: `struct Forecast: Identifiable {
    let id: String      // the day
    let high: Int
    let low: Int
}

struct ForecastTable: View {
    let days = [
        Forecast(id: "Monday", high: 21, low: 12),
        Forecast(id: "Tuesday", high: 19, low: 11),
        Forecast(id: "Wednesday", high: 24, low: 14),
    ]

    var body: some View {
        Grid(alignment: .leading, horizontalSpacing: 24, verticalSpacing: 12) {
            GridRow {
                Text("Day")
                Text("High").gridColumnAlignment(.trailing)
                Text("Low").gridColumnAlignment(.trailing)
            }
            .font(.headline)

            Divider()

            ForEach(days) { day in
                GridRow {
                    Text(day.id)
                    Text("\\(day.high)°")
                    Text("\\(day.low)°")
                        .foregroundStyle(.secondary)
                }
            }
        }
        .padding()
    }
}

#Preview {
    ForecastTable()
}`,
      note: "`.gridColumnAlignment(.trailing)` on one cell aligns the **whole column** to the right, so the numbers line up."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div style="display:grid;grid-template-columns:auto auto auto;column-gap:24px;row-gap:12px;justify-content:center;align-items:center">
  <span class="t-headline">Day</span><span class="t-headline" style="text-align:right">High</span><span class="t-headline" style="text-align:right">Low</span>
  <div class="divider" style="grid-column:1 / -1"></div>
  <span>Monday</span><span style="text-align:right">21°</span><span class="secondary" style="text-align:right">12°</span>
  <span>Tuesday</span><span style="text-align:right">19°</span><span class="secondary" style="text-align:right">11°</span>
  <span>Wednesday</span><span style="text-align:right">24°</span><span class="secondary" style="text-align:right">14°</span>
</div>`,
      caption: "The Day column is as wide as \"Wednesday\". The High and Low columns are aligned to the right, and the divider spans all three columns."
    },
    { t: "p", text: "A **masonry** layout (cards of different heights packed into columns, like a pin board) is **not built into SwiftUI**. In React Native you might use FlashList's masonry layout. In SwiftUI, a simple way is two `LazyVStack`s side by side, with the items split between them:" },
    {
      t: "code",
      file: "MasonryBoard.swift",
      check: "ios",
      code: `struct MasonryBoard: View {
    let heights: [CGFloat] = [180, 120, 220, 150, 200, 130, 170, 240]

    var body: some View {
        ScrollView {
            HStack(alignment: .top, spacing: 8) {
                column(side: 0)
                column(side: 1)
            }
            .padding(8)
        }
    }

    // Items 0, 2, 4... go on the left. Items 1, 3, 5... go on the right.
    func column(side: Int) -> some View {
        LazyVStack(spacing: 8) {
            ForEach(heights.indices.filter { $0 % 2 == side }, id: \\.self) { index in
                RoundedRectangle(cornerRadius: 12)
                    .fill(.teal.gradient)
                    .frame(height: heights[index])
            }
        }
    }
}`,
      note: "This splits by position, so one column can end up longer than the other. For a better balance, add each item to the column that is shorter so far. For full control, you can write your own `Layout` type, but a custom `Layout` is not lazy."
    },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`SectionList`", "`List { ForEach(groups) { Section { ForEach(...) } } }`", "One list component for flat and grouped data."],
        ["`sections={[{ title, data }]}`", "an array of `Identifiable` structs with a title and an items array", "Or group a flat array with `Dictionary(grouping:by:)`."],
        ["`renderSectionHeader`", "`Section(\"Title\")` or `header: { }`", "Styled for you."],
        ["`renderSectionFooter`", "`footer: { }`", "Small grey text under the group."],
        ["`stickySectionHeadersEnabled`", "`.listStyle(.plain)`", "Headers stick in the plain style."],
        ["`SectionSeparatorComponent`", "built in; `.listSectionSpacing(.compact)`", "iOS 17+ for the spacing modifier."],
        ["state + hidden rows for collapsing", "`Section(\"Title\", isExpanded: $open)`", "iOS 17+. The `.sidebar` style adds a chevron."],
        ["`reduce` / `groupBy`", "`Dictionary(grouping: items) { key }`", "Sort the keys before showing them."],
        ["`numColumns={2}`", "`LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())])`", "Inside a `ScrollView`."],
        ["`columnWrapperStyle={{ gap }}`", "`GridItem(.flexible(), spacing: 12)`", "Row gap: `LazyVGrid(columns:spacing:)`."],
        ["cell size from `useWindowDimensions`", "`GridItem(.adaptive(minimum: 100))`", "Fits as many columns as possible."],
        ["`horizontal` + `numColumns` (not allowed)", "`LazyHGrid(rows:)` in `ScrollView(.horizontal)`", "Describe rows instead of columns."],
        ["a table built from fixed-width `View`s", "`Grid { GridRow { } }`", "Columns size to their widest cell. Not lazy."],
        ["FlashList masonry", "none built in", "Two `LazyVStack`s, or a custom `Layout`."]
      ]
    },
    { t: "warn", title: "Grids are not Lists", text: "`LazyVGrid` and `LazyHGrid` are plain layout containers, like `LazyVStack`. They have no separators, no swipe actions, no edit mode and no selection. They also do not scroll by themselves, so always put them inside a `ScrollView`." },

    {
      t: "exercise",
      title: "Expenses by category",
      prompt: "Make an `ExpensesView` that shows these expenses in a `List`, grouped by category, with the categories in alphabetical order: *Coffee* (Food, 3.50), *Bus ticket* (Travel, 2.80), *Lunch* (Food, 12.00), *Taxi* (Travel, 18.00), *Book* (Fun, 15.00). Each row shows the title and the amount as money. Each section footer shows the total for that category.",
      hint: "Make an `Expense` struct that is `Identifiable`. Group with `Dictionary(grouping: expenses, by: \\.category)`. For the total, use `items.reduce(0) { $0 + $1.amount }`. `LabeledContent(title, value: amount, format: .currency(code: \"USD\"))` makes a nice row.",
      solution: `struct Expense: Identifiable {
    let id = UUID()
    let title: String
    let category: String
    let amount: Double
}

struct ExpensesView: View {
    let expenses = [
        Expense(title: "Coffee", category: "Food", amount: 3.5),
        Expense(title: "Bus ticket", category: "Travel", amount: 2.8),
        Expense(title: "Lunch", category: "Food", amount: 12),
        Expense(title: "Taxi", category: "Travel", amount: 18),
        Expense(title: "Book", category: "Fun", amount: 15),
    ]

    private var groups: [String: [Expense]] {
        Dictionary(grouping: expenses, by: \\.category)
    }

    var body: some View {
        List {
            ForEach(groups.keys.sorted(), id: \\.self) { category in
                let items = groups[category, default: []]
                Section {
                    ForEach(items) { expense in
                        LabeledContent(expense.title, value: expense.amount,
                                       format: .currency(code: "USD"))
                    }
                } header: {
                    Text(category)
                } footer: {
                    Text("Total: \\(items.reduce(0) { $0 + $1.amount }, format: .currency(code: "USD"))")
                }
            }
        }
    }
}

#Preview {
    ExpensesView()
}`,
      check: "ios",
      explain: "`by: \\.category` is a key path used as the grouping closure. It is short for `{ $0.category }`. You can write a `let` inside a `ForEach` closure to avoid looking up the same group three times."
    },
    {
      t: "exercise",
      title: "A colour swatch grid",
      prompt: "Make a `SwatchGrid` that shows 12 colours as circles in a grid. Use **adaptive** columns with a minimum width of 70 points, so the number of columns fits the screen. Under each circle, show the colour's name in small text.",
      hint: "Store pairs of name and colour in an array of a small `Identifiable` struct. Use `LazyVGrid(columns: [GridItem(.adaptive(minimum: 70))])` inside a `ScrollView`, and `Circle().fill(color).frame(width: 56, height: 56)`.",
      solution: `struct Swatch: Identifiable {
    let id: String      // the name
    let color: Color
}

struct SwatchGrid: View {
    let swatches = [
        Swatch(id: "Red", color: .red), Swatch(id: "Orange", color: .orange),
        Swatch(id: "Yellow", color: .yellow), Swatch(id: "Green", color: .green),
        Swatch(id: "Mint", color: .mint), Swatch(id: "Teal", color: .teal),
        Swatch(id: "Cyan", color: .cyan), Swatch(id: "Blue", color: .blue),
        Swatch(id: "Indigo", color: .indigo), Swatch(id: "Purple", color: .purple),
        Swatch(id: "Pink", color: .pink), Swatch(id: "Brown", color: .brown),
    ]

    var body: some View {
        ScrollView {
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 70))], spacing: 16) {
                ForEach(swatches) { swatch in
                    VStack(spacing: 6) {
                        Circle()
                            .fill(swatch.color)
                            .frame(width: 56, height: 56)
                        Text(swatch.id)
                            .font(.caption)
                    }
                }
            }
            .padding()
        }
    }
}

#Preview {
    SwatchGrid()
}`,
      check: "ios",
      explain: "Rotate the simulator to landscape: the grid adds columns by itself, because `.adaptive` recalculates them for the new width."
    },
    {
      t: "quiz",
      q: "What is the SwiftUI version of `<FlatList numColumns={3} />`?",
      options: ["`List(columns: 3)`", "`LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 3))` in a `ScrollView`", "`HStack` repeated three times", "`Grid(columns: 3)`"],
      answer: 1,
      why: "A `LazyVGrid` takes one `GridItem` per column. Three flexible items make three equal columns. Put the grid in a `ScrollView` so it scrolls."
    },
    {
      t: "quiz",
      q: "You want section headers that stay at the top of the screen while the user scrolls. Which list style gives you that?",
      options: ["`.insetGrouped`", "`.plain`", "`.sidebar`", "None, you need `LazyVStack`"],
      answer: 1,
      why: "In the `.plain` style, section headers stick to the top, like `stickySectionHeadersEnabled` in React Native. In a `ScrollView`, `LazyVStack(pinnedViews: [.sectionHeaders])` does the same."
    }
  ]
});

})();
