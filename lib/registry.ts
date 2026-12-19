import { notFound } from "next/navigation";

export type Control = { value: string | number | boolean; options?: string[]; swatches?: string[]; min?: number; max?: number; step?: number; demoOnly?: boolean };

export type ComponentEntry = {
  slug: string;
  category: string;
  name: string;
  description: string;
  file: string;
  assets?: string;
  usage: string;
  notes?: string[];
  dependencies?: string[];
  propDocs?: Record<string, string>;
  controls?: Record<string, Control>;
};

type Entry = Omit<ComponentEntry, "file" | "assets"> & { assets?: true };
export type NavItem = Pick<ComponentEntry, "slug" | "name" | "description" | "category">;

const ENTRIES: Entry[] = [
  {
    slug: "music-orbit",
    controls: { autoplay: { value: true }, speed: { value: 6, min: 0, max: 30, step: 1 }, interactive: { value: true } },
    category: "Playful",
    name: "Music Orbit",
    description: "A music collection standing on a round white pedestal. Glass album cards turn like a Rolodex, and the one at the front swings round as a liquid glass player rises over its cover. Drag, flick, scroll or tap to spin it, and it snaps to the nearest album.",
    propDocs: {
      autoplay: "Turns the collection slowly on its own. It pauses while you interact or a track is playing, and resumes after three seconds.",
      speed: "How fast it turns on its own, in degrees per second. A negative number turns it the other way.",
      interactive: "Set to false to show it as a display piece that ignores the pointer, keyboard and screen readers.",
      className: "Extra classes for the whole component, for example to set a maximum width.",
    },
    usage: `import { MusicOrbit } from "@/components/ui/music-orbit";

<MusicOrbit autoplay speed={6} />`,
    notes: ["The player is UI only and makes no sound. Edit the ALBUMS list at the top of the file to use your own music; art takes any CSS background, including url(/cover.jpg) center / cover.", "To play real audio, start and stop it in toggle and pass its current time to showProgress.", "Vertical scrolling turns the orbit only after you click or focus it, so the page never gets stuck."],
  },
  {
    slug: "knit-image-preview",
    controls: { status: { value: "generating", options: ["generating", "completed", "error", "idle"] }, progress: { value: 0, min: 0, max: 100, step: 1 }, aspectRatio: { value: "1:1", options: ["1:1", "3:4", "9:16"] }, yarn: { value: "#c4342a", swatches: ["#c4342a","#1f6f54","#27509b","#6d3f8f"] } },
    category: "Playful",
    name: "Knit Image Loader (Winter Edition)",
    description: "A winter loading card for AI image generation. Needles knit winter bands from the bottom up as progress arrives, then the fabric blurs away to reveal your picture.",
    propDocs: {
      status: "Where the generation is: idle, generating, completed or error.",
      progress: "Real progress from 0 to 100. Leave it out when your API reports none; the fabric then knits slowly and never claims a percentage.",
      image: "URL of the generated image. It can arrive only at completion.",
      colors: "Embroidery thread and fabric colours.",
      yarn: "Colour of the stitches and the yarn.",
      linen: "Colour of the fabric.",
      aspectRatio: "Shape of the card as a CSS aspect ratio, for example \"1 / 1\", \"3 / 4\" or \"9 / 16\".",
      className: "Extra classes for the whole component, for example to set a maximum width.",
      onRetry: "Runs when Try again is pressed. The button only shows if you pass this.",
    },
    usage: `import { KnitImagePreview } from "@/components/ui/knit-image-preview";

<KnitImagePreview
  status={status}
  progress={progress}
  image={imageUrl}
  aspectRatio="3 / 4"
  onRetry={generate}
/>`,
    notes: ["Set status to \"completed\" and pass image when generation ends; the final reveal starts once the image has loaded.", "Mounting with status \"completed\" shows the image at once.", "The Try again button appears only when you pass onRetry."],
  },
  {
    slug: "hanging-profile-cards",
    controls: { swing: { value: 0.5, min: 0, max: 1, step: 0.05 }, tilt: { value: 0.5, min: 0, max: 1, step: 0.05 } },
    category: "Playful",
    name: "Hanging Profile Cards",
    description: "Profile cards hanging from a real physics rope. Brush a card and it sways, tilts towards your cursor and catches a holographic sheen. Drag one and the rope bends, the neighbours sway, and it swings back to rest.",
    dependencies: ["matter-js"],
    propDocs: {
      cards: "Up to six profiles, each with a name, a role and optionally an image URL and a profile link.",
      tilt: "How far a card turns towards the pointer, from 0 (flat) to 1 (strong 3D tilt). The holographic sheen follows the same pointer.",
      swing: "How loose the cards feel, from 0 (heavy, settles fast) to 1 (swings freely).",
      className: "Extra classes for the outer wrapper, for example to set a maximum width.",
    },
    usage: `import { HangingProfileCards } from "@/components/ui/hanging-profile-cards";

<HangingProfileCards
  cards={[
    { name: "Maya Bennett", role: "Creative Director", image: "/people/maya.jpg", href: "/team/maya" },
    { name: "Leo Carter", role: "Motion Designer", image: "/people/leo.jpg" },
  ]}
  swing={0.5}
  tilt={0.5}
/>`,
    notes: ["Needs the matter-js physics engine. TypeScript projects also need npm install -D @types/matter-js.", "Without an image, each card shows a simple generated portrait."],
  },
  {
    slug: "memory-camera",
    controls: { scatter: { value: "loose", options: ["loose", "tidy"] }, tilt: { value: true }, replay: { value: true } },
    category: "Playful",
    name: "Memory Camera",
    description: "A retro camera that prints a stamp-cutout memory on every shutter tap, with a flash, recoil, cursor tilt and a scrapbook row.",
    assets: true,
    propDocs: {
      images: "Up to five image URLs. Without it, a set of flower placeholders is used.",
      scatter: "How the printed stamps sit in the row: neatly or scattered.",
      tilt: "The camera leans toward the cursor.",
      replay: "Show a Replay button once every memory is collected.",
    },
    usage: `import { MemoryCamera } from "@/components/ui/memory-camera";

<MemoryCamera images={["/photos/1.jpg", "/photos/2.jpg", "/photos/3.jpg"]} />`,
    notes: ["Shows flower placeholders until you pass your own images."],
  },
  {
    slug: "checklist",
    controls: { particles: { value: 100, min: 0, max: 200, step: 10 }, color: { value: "#008cff", swatches: ["#008cff","#16a34a","#f97316","#7c3aed"] } },
    category: "Forms & Inputs",
    name: "Checklist",
    description: "A hand-drawn check-off list: the tick draws itself, a pen scribble strikes the task, and unchecking dissolves it into particles.",
    propDocs: {
      items: "The tasks, each with a unique id and a label. Add disabled: true to lock one.",
      checked: "Controls which ids are checked. Leave it out to let the list manage itself.",
      color: "Checkbox, strike-through, text and particle colour; the card tint is derived.",
      particles: "How many particles the strike dissolves into when a task is unchecked.",
      onCheckedChange: "Runs when a task is ticked or unticked, with every checked id.",
    },
    usage: `import { Checklist } from "@/components/ui/checklist";

<Checklist
  items={[
    { id: "read", label: "Read 5 pages of a book" },
    { id: "plants", label: "Water the plants" },
  ]}
  onCheckedChange={(ids) => console.log(ids)}
/>`,
    notes: ["Emoji use your system emoji font; set a font-family on a parent to use another, such as Noto Color Emoji."],
  },
  {
    slug: "grab-toggle",
    controls: { size: { value: "medium", options: ["small", "medium"] }, disabled: { value: false } },
    category: "Forms & Inputs",
    name: "Grab Toggle",
    description: "A switch where a cartoon hand reaches in, grabs the knob and drags it across.",
    propDocs: {
      size: "Small or medium.",
      checked: "Controlled value. Leave it out to let the switch manage itself.",
      disabled: "Dims the switch and blocks clicks.",
      onCheckedChange: "Runs when the switch is clicked, with the new value.",
      className: "Extra classes for the switch button.",
    },
    usage: `import { GrabToggle } from "@/components/ui/grab-toggle";

<GrabToggle onCheckedChange={(on) => console.log(on)} />`,
  },
  {
    slug: "isometric-keyboard",
    controls: { theme: { value: "light", options: ["light", "dark"] }, color: { value: "#2563eb", swatches: ["#2563eb","#16a34a","#f97316","#7c3aed"] } },
    category: "Playful",
    name: "Isometric Keyboard",
    description: "An isometric keyboard whose keys press in a wave that follows the cursor.",
    propDocs: {
      theme: "Force light or dark. Leave it out to follow the page theme.",
      color: "Colour of a pressed key.",
      className: "Extra classes for the wrapper, for example to set the width.",
    },
    usage: `import { IsometricKeyboard } from "@/components/ui/isometric-keyboard";

<IsometricKeyboard theme="light" color="#2563eb" />`,
  },
  {
    slug: "share-panel",
    controls: { title: { value: "Share" }, link: { value: "xyz.com/previewlink/note/453" }, error: { value: "" } },
    category: "Forms & Inputs",
    name: "Share Panel",
    description: "A share dialog with copy link, an anyone-with-the-link switch and an invite list with animated rows.",
    assets: true,
    propDocs: {
      title: "Heading of the panel.",
      link: "The link that is shown and copied.",
      error: "An error message from your own logic, shown under the invite field.",
      recipients: "Controls the invited people. Leave it out to let the panel manage the list.",
      onAllowAnyoneChange: "Runs when the access switch is toggled, with the new value.",
      onInvite: "Runs before someone is added, with their name and email. Reject to show an error.",
      onRemove: "Runs when a person is removed, with their id.",
    },
    usage: `import { SharePanel } from "@/components/ui/share-panel";

<SharePanel link="https://example.com/doc" onInvite={(person) => api.invite(person)} />`,
  },
  {
    slug: "dynamic-metrics-chart",
    controls: { title: { value: "Overview" }, color: { value: "#d2ebff", swatches: ["#d2ebff","#d9f5e0","#ffe4cc","#ece3ff"] }, emptyState: { value: false, demoOnly: true } },
    category: "Data",
    name: "Dynamic Metrics Chart",
    description: "A sales and units chart with timeframe tabs, animated bars and a built-in empty state.",
    propDocs: {
      title: "Heading of the card.",
      frames: "One entry per tab: label, sales, units, salesChange, unitsChange, points (one bar each) and labels (x axis). Without it, demo data is shown.",
      color: "Bar colour.",
      onRefresh: "Runs when Refresh is pressed in the empty state.",
    },
    usage: `import { DynamicMetricsChart, type MetricsFrame } from "@/components/ui/dynamic-metrics-chart";

const rows = await fetch("/api/sales?range=7d").then((r) => r.json());

const frames: MetricsFrame[] = [
  {
    label: "7D",
    sales: rows.reduce((sum, r) => sum + r.total, 0),
    units: rows.reduce((sum, r) => sum + r.orders, 0),
    salesChange: 8.2,
    unitsChange: -1.4,
    points: rows.map((r) => r.total),
    labels: rows.map((r) => r.day),
  },
];

<DynamicMetricsChart frames={frames} onRefresh={refetch} />`,
    notes: ["The chart only draws what you give it. Map your own data into frames, as in the example, and it handles the rest.", "A frame with an empty points list shows the empty state."],
  },
  {
    slug: "proximity-scroll-indicator",
    controls: { position: { value: "top", options: ["top", "bottom", "left", "right"] }, color: { value: "#0047f9", swatches: ["#0047f9","#16a34a","#f97316","#111111"] } },
    category: "Navigation",
    name: "Proximity Scroll Indicator",
    description: "A tiny progress ring that expands into a section navigator, with a hover zoom that follows the cursor.",
    propDocs: {
      sections: "The headings to track, each with the id of an element on the page and a label.",
      position: "Pin it to the top, bottom, left or right of the screen.",
      color: "Colour of the progress ring and the active heading line.",
      className: "Extra classes for the fixed wrapper, for example to move it sideways.",
    },
    usage: `import { ProximityScrollIndicator } from "@/components/ui/proximity-scroll-indicator";

<ProximityScrollIndicator
  position="top"
  sections={[
    { id: "intro", label: "Intro" },
    { id: "features", label: "Features" },
  ]}
/>`,
    notes: ["Each section id must match an element id on the page."],
  },
  {
    slug: "imposter-captcha",
    controls: { difficulty: { value: "normal", options: ["easy", "normal", "hard"] }, target: { value: 5, min: 3, max: 9 } },
    category: "Forms & Inputs",
    name: "Imposter Captcha",
    description: "A whack-the-imposter verification game: catch the imposters before the timer runs out, then watch the keys collapse into a verified reveal.",
    assets: true,
    propDocs: {
      difficulty: "How fast imposters pop up and hide.",
      target: "Imposters to catch.",
      onSuccess: "Runs when every imposter is caught.",
      onFail: "Runs when time runs out, with the number missed.",
      onRetry: "Runs when the player presses Retry.",
      className: "Extra classes for the outer wrapper.",
    },
    usage: `import { ImposterCaptcha } from "@/components/ui/imposter-captcha";

<ImposterCaptcha
  difficulty="normal"
  target={5}
  onSuccess={() => setVerified(true)}
  onRetry={reload}
  onFail={(missed) => console.log(missed)}
/>`,
    notes: ["Uses the font of the page it is in."],
  },
];

export const COMPONENTS: ComponentEntry[] = ENTRIES.map((entry) => ({ ...entry, file: `components/ui/${entry.slug}.tsx`, assets: entry.assets && `public/${entry.slug}` }));

export const NAV: NavItem[] = COMPONENTS.map(({ slug, name, description, category }) => ({ slug, name, description, category }));

export const requireComponent = (slug: string) => COMPONENTS.find((c) => c.slug === slug) ?? notFound();

export const componentParams = () => COMPONENTS.map((c) => ({ slug: c.slug }));
