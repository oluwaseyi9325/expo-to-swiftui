GUIDE.add({
  id: "switch",
  section: "inputs",
  order: 2,
  title: "Switch → Toggle",
  navTitle: "Switch → Toggle",
  rn: ["Switch"],
  swift: ["Toggle", "Binding", "ToggleStyle"],
  summary: "React Native's `Switch` becomes SwiftUI's `Toggle`. You pass one binding instead of a value and a callback, and you get the label, spacing and accessibility for free.",
  minutes: 10,
  blocks: [
    { t: "h", text: "The basic toggle" },
    { t: "p", text: "In React Native, a switch needs two props: `value` to show the current state, and `onValueChange` to update it. You also build the row and the label yourself.\n\nIn SwiftUI, `Toggle` takes a title and a **binding**. A binding is a two-way connection to a piece of state. You write it with a `$` in front of the state name: `$isOn`." },
    {
      t: "compare",
      title: "A Wi-Fi row",
      rnFile: "WifiRow.tsx",
      swiftFile: "WifiRow.swift",
      rn: `import { useState } from "react";
import { Switch, Text, View } from "react-native";

export default function WifiRow() {
  const [isOn, setIsOn] = useState(true);

  return (
    <View style={{ flexDirection: "row", alignItems: "center", padding: 16 }}>
      <Text style={{ flex: 1, fontSize: 17 }}>Wi-Fi</Text>
      <Switch value={isOn} onValueChange={setIsOn} />
    </View>
  );
}`,
      swift: `import SwiftUI

struct WifiRow: View {
    @State private var isOn = true

    var body: some View {
        Toggle("Wi-Fi", isOn: $isOn)
            .padding()
    }
}

#Preview {
    WifiRow()
}`,
      check: "ios",
      note: "`Toggle` puts the label on the left and the switch on the right, so you do not need the `flexDirection` row or the `flex: 1` spacer."
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-group r10"><div class="ios-row"><span class="label">Wi-Fi</span><button class="ios-toggle" role="switch" aria-checked="true" aria-label="Wi-Fi"></button></div></div>`,
      caption: "Tap the switch. This is the default iOS look, with no styling code."
    },
    { t: "rn", title: "Where did the setter go?", text: "`$isOn` is the value and the setter in one. When the user flips the switch, SwiftUI writes the new value into `isOn` for you, then redraws every view that reads it. You never call a `setIsOn` function." },

    { t: "h", text: "Toggles in a settings form" },
    { t: "p", text: "Most toggles live in a settings screen. Put them in a `Form` and group them with `Section`. You get the rounded, grouped iOS style automatically.\n\nTo show a row only when another toggle is on, use a normal `if`. This is the same as `{notifications && <Switch ... />}` in JSX." },
    {
      t: "compare",
      title: "A settings screen",
      rnFile: "Settings.tsx",
      swiftFile: "SettingsView.swift",
      rn: `export default function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [sounds, setSounds] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <ScrollView style={styles.screen}>
      <Text style={styles.header}>ALERTS</Text>
      <View style={styles.group}>
        <Row label="Notifications">
          <Switch value={notifications} onValueChange={setNotifications} />
        </Row>
        {notifications && (
          <Row label="Sounds">
            <Switch value={sounds} onValueChange={setSounds} />
          </Row>
        )}
      </View>
      <View style={styles.group}>
        <Row label="Dark mode" icon="moon">
          <Switch value={darkMode} onValueChange={setDarkMode} />
        </Row>
      </View>
      <Text style={styles.footer}>Dark mode changes this app only.</Text>
    </ScrollView>
  );
}
// ...plus a Row component and about 30 lines of styles`,
      swift: `struct SettingsView: View {
    @State private var notifications = true
    @State private var sounds = false
    @State private var darkMode = false

    var body: some View {
        NavigationStack {
            Form {
                Section("Alerts") {
                    Toggle("Notifications", isOn: $notifications)
                    if notifications {
                        Toggle("Sounds", isOn: $sounds)
                    }
                }
                Section {
                    Toggle(isOn: $darkMode) {
                        Label("Dark mode", systemImage: "moon")
                    }
                } footer: {
                    Text("Dark mode changes this app only.")
                }
            }
            .navigationTitle("Settings")
        }
    }
}`,
      check: "ios"
    },
    {
      t: "preview",
      height: 600,
      html: `<div class="ios-nav"><div class="large">Settings</div></div>
<div class="ios-list">
  <div class="ios-header">Alerts</div>
  <div class="ios-group">
    <div class="ios-row"><span class="label">Notifications</span><button class="ios-toggle" role="switch" aria-checked="true" aria-label="Notifications" data-bind="notif"></button></div>
    <div class="ios-row" data-show="notif"><span class="label">Sounds</span><button class="ios-toggle" role="switch" aria-checked="false" aria-label="Sounds"></button></div>
  </div>
  <div class="ios-group" style="margin-top:24px">
    <div class="ios-row"><span class="label"><span class="ios-label"><i class="sym" data-s="moon"></i>Dark mode</span></span><button class="ios-toggle" role="switch" aria-checked="false" aria-label="Dark mode"></button></div>
  </div>
  <div class="ios-footer">Dark mode changes this app only.</div>
</div>`,
      caption: "Turn **Notifications** off and the **Sounds** row disappears, because of the `if` in the code."
    },
    { t: "tip", title: "Label gives you icon + text", text: "`Label(\"Dark mode\", systemImage: \"moon\")` draws an SF Symbol icon next to the text. SF Symbols are Apple's built-in icon set, so you do not need a package like `@expo/vector-icons`." },

    { t: "h", text: "Doing something when it changes" },
    { t: "p", text: "In React Native you run extra code inside `onValueChange`. In SwiftUI the binding only stores the value, so you watch the value with `.onChange(of:)`. The closure gets the old value and the new value." },
    {
      t: "compare",
      rn: `<Switch
  value={isOn}
  onValueChange={(next) => {
    setIsOn(next);
    console.log(\`Wi-Fi is now \${next ? "on" : "off"}\`);
  }}
/>`,
      swift: `struct WifiToggle: View {
    @State private var isOn = false

    var body: some View {
        Toggle("Wi-Fi", isOn: $isOn)
            .onChange(of: isOn) { oldValue, newValue in
                print("Wi-Fi is now \\(newValue ? "on" : "off")")
            }
    }
}`,
      check: "ios",
      note: "`.onChange` also runs when code changes `isOn`, not only when the user taps. That is usually what you want."
    },

    { t: "h", text: "Styling a toggle" },
    { t: "p", text: "React Native uses `trackColor` and `thumbColor`. SwiftUI uses `.tint()` for the \"on\" colour. The thumb is always white on iOS, so there is nothing to set for it." },
    {
      t: "code",
      file: "Styles.swift",
      check: "view",
      ctx: "    @State private var isOn = true",
      code: `        VStack(spacing: 20) {
            // Orange instead of green when on
            Toggle("Low Power Mode", isOn: $isOn)
                .tint(.orange)

            // Just the switch, no visible label (the label is still read by VoiceOver)
            Toggle("Airplane Mode", isOn: $isOn)
                .labelsHidden()

            // Looks like a button that stays pressed
            Toggle(isOn: $isOn) {
                Label("Favourite", systemImage: "star")
            }
            .toggleStyle(.button)
        }
        .padding()`
    },
    {
      t: "preview",
      frame: "bare",
      html: `<div class="ios-group r10">
  <div class="ios-row"><span class="label">Low Power Mode</span><button class="ios-toggle" role="switch" aria-checked="true" aria-label="Low Power Mode" style="--ios-green:var(--ios-orange)"></button></div>
</div>
<div class="hstack" style="justify-content:flex-start"><button class="ios-toggle" role="switch" aria-checked="true" aria-label="Airplane Mode"></button></div>
<div class="hstack" style="justify-content:flex-start"><button class="ios-btn bordered" data-swap="Favourite|Favourite" data-swap-class="|on"><i class="sym" data-s="star"></i><span data-swap-label>Favourite</span></button></div>`,
      caption: "From top: `.tint(.orange)`, `.labelsHidden()` and `.toggleStyle(.button)`."
    },

    { t: "h", text: "Your own toggle style" },
    { t: "p", text: "Need a checkbox? In React Native you would build a `Pressable` with an icon. In SwiftUI you write a `ToggleStyle` once and apply it to any toggle. The style gets a `configuration` with the label and the `isOn` binding." },
    {
      t: "code",
      file: "CheckboxStyle.swift",
      check: "ios",
      code: `struct CheckboxStyle: ToggleStyle {
    func makeBody(configuration: Configuration) -> some View {
        Button {
            configuration.isOn.toggle()
        } label: {
            HStack(spacing: 10) {
                Image(systemName: configuration.isOn ? "checkmark.circle.fill" : "circle")
                    .font(.title3)
                    .foregroundStyle(configuration.isOn ? Color.blue : Color.secondary)
                configuration.label
            }
        }
        .buttonStyle(.plain)
    }
}

struct SignUpOptions: View {
    @State private var remember = true
    @State private var newsletter = false

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Toggle("Remember me", isOn: $remember)
            Toggle("Send me the newsletter", isOn: $newsletter)
        }
        .toggleStyle(CheckboxStyle())
        .padding()
    }
}`,
      note: "`.toggleStyle(CheckboxStyle())` is set on the `VStack`, and both toggles inside pick it up. Many SwiftUI modifiers flow down to child views like this."
    },
    {
      t: "preview",
      frame: "bare",
      plain: true,
      html: `<div class="vstack leading" style="--gap:14px">
  <div class="hstack pressable" data-check style="--gap:10px"><span class="ios-check on"><i class="sym" data-s="checkmark"></i></span><span>Remember me</span></div>
  <div class="hstack pressable" data-check style="--gap:10px"><span class="ios-check"><i class="sym" data-s="checkmark" hidden></i></span><span>Send me the newsletter</span></div>
</div>`,
      caption: "Tap a row to tick it."
    },

    { t: "h", text: "Prop by prop" },
    {
      t: "map",
      rows: [
        ["`value` + `onValueChange`", "`isOn: $binding`", "One binding reads and writes the value."],
        ["a separate `<Text>` label", "`Toggle(\"Title\", isOn:)`", "The title is part of the toggle and is read by VoiceOver."],
        ["`disabled`", "`.disabled(true)`", "Works on any view, and on a whole `Form` or `Section`."],
        ["`trackColor={{ true: ... }}`", "`.tint(.orange)`", "The off colour is always the system grey."],
        ["`thumbColor`", "none", "The iOS thumb is always white."],
        ["side effect in `onValueChange`", "`.onChange(of: value) { old, new in }`", "Runs after the value changes, from the user or from code."],
        ["`accessibilityLabel`", "the toggle's title", "Use `.labelsHidden()` to hide the title but keep it for VoiceOver."]
      ]
    },
    { t: "warn", title: "Do not make a toggle start a long task", text: "A toggle should change a setting right away. If turning it on needs a network call that can fail, show a `ProgressView` next to it and switch it back if the call fails. Users expect a toggle to stay where they put it." },

    {
      t: "exercise",
      title: "A Do Not Disturb setting",
      prompt: "Make a `DoNotDisturbView` with a `Form` that has one toggle called **Do Not Disturb**. When it is on, show a line of grey text under it that says: *Notifications are silenced until you turn this off.*",
      hint: "Use `@State` for the Bool, `Toggle(\"Do Not Disturb\", isOn: $silenced)`, and an `if` for the text. Grey text is `.foregroundStyle(.secondary)`.",
      solution: `struct DoNotDisturbView: View {
    @State private var silenced = false

    var body: some View {
        Form {
            Toggle("Do Not Disturb", isOn: $silenced)
            if silenced {
                Text("Notifications are silenced until you turn this off.")
                    .foregroundStyle(.secondary)
            }
        }
    }
}

#Preview {
    DoNotDisturbView()
}`,
      check: "ios",
      explain: "`.secondary` is a system colour. It is grey in light mode and a lighter grey in dark mode, so you never pick a hex value."
    },
    {
      t: "quiz",
      q: "What replaces React Native's `value` and `onValueChange` props on a `Toggle`?",
      options: ["A binding: `isOn: $isOn`", "Only `.onChange(of:)`", "A closure called `onValueChange:`", "`@Environment(\\.isOn)`"],
      answer: 0,
      why: "The `$` binding gives the toggle both the current value and a way to write a new one. `.onChange` is only for extra side effects."
    }
  ]
});
