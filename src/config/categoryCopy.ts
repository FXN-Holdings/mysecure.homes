// Our own short copy about the product categories. Titles and the category tree come from the catalog (productCategories.ts).

// Each top-level product category's own summary, written for this site; the legacy category copy in
// productCategories is marketing text from the old store and reads as filler here.
export const categoryBlurbs: Record<string, string> = {
  "security-systems":
    "The core of a system: video doorbells, alarm kits, door and window sensors, motion sensors, camera kits, security lighting, and smoke and carbon monoxide detectors.",
  "smart-home":
    "Displays, speakers and hubs that control the rest of the home, and the lighting, thermostats and appliances that run on their schedules and routines.",
  "smart-plugs-4":
    "Plugs and in-wall outlets that put ordinary lamps and appliances on a schedule or behind a voice command, with no rewiring.",
  "indoor-cameras":
    "Fixed and pan-tilt cameras for keeping an eye on rooms, pets and entrances while you are away.",
  "outdoor-cameras":
    "Weatherproof cameras for driveways, yards and the edges of the property, wired, battery or solar.",
  "smart-locks-and-entry":
    "Keypad and fingerprint locks that replace or back up a key, with access codes you can share and revoke.",
};

// The article topic that covers each top-level category, for a reader who wants advice before buying.
export const categoryGuides: Record<string, { label: string; slug: string }> = {
  "security-systems": { label: "Home Security Systems", slug: "home-security-systems" },
  "smart-home": { label: "Smart Home Technology", slug: "smart-home-technology" },
  "indoor-cameras": { label: "Indoor Security", slug: "indoor-security" },
  "outdoor-cameras": { label: "Outdoor Security", slug: "outdoor-security" },
  "smart-locks-and-entry": { label: "Smart Locks & Entry", slug: "smart-locks-entry" },
};

// What is actually in each subcategory, in a few words, for the tiles on /categories/.
export const subcategoryNotes: Record<string, string> = {
  "smart-doorbells-9": "Battery and wired doorbells with a camera",
  "smoke-carbon-monoxide-detectors": "Battery, hardwired and app-connected alarms",
  "door-window-sensors": "Contact sensors, single or in packs",
  "security-surveillance-7": "Camera kits, with or without a recorder",
  "smart-sensors-6": "Motion and occupancy sensors",
  "smart-appliances1718384391-7618": "Humidifiers, dehumidifiers and air conditioners",
  "home-assistants1718384389-6906": "Voice assistants with and without a screen",
  "smart-lighting-1": "Bulbs, light strips, switches and dimmers",
  "smart-hubs-29": "Hubs and bridges that connect your devices",
  "smart-thermostats-14": "Wi-Fi thermostats you set from your phone",
  "smart-alarm-systems": "Alarm kits, sirens, and driveway and power-cut alerts",
  "security-lighting": "Motion-activated and solar floodlights",
  "biometric-locks": "Fingerprint deadbolts, knobs and padlocks",
  "keypad-locks": "Deadbolts that open with a code",
};

// Where to look for what a visitor wants to do, for the top of /categories/.
export const categoryTasks: { task: string; slug: string }[] = [
  { task: "See who’s at the door", slug: "smart-doorbells-9" },
  { task: "Unlock without a key", slug: "smart-locks-and-entry" },
  { task: "Check on a room or a pet", slug: "indoor-cameras" },
  { task: "Watch the yard or driveway", slug: "outdoor-cameras" },
  { task: "Know when a door opens", slug: "door-window-sensors" },
  { task: "Set up a whole alarm", slug: "smart-alarm-systems" },
  { task: "Get warned about smoke", slug: "smoke-carbon-monoxide-detectors" },
  { task: "Light up a dark path", slug: "security-lighting" },
];

// Products whose photo shows the category best on /categories/, where the most-compared product's own photo is
// tiny or white on white. Any that leave the catalog are skipped and the most-compared products fill in.
export const categoryPhotos: Record<string, string[]> = {
  "smart-doorbells-9": ["arlo-2k-video-doorbell-with-chime-and-alerts"],
  "smart-alarm-systems": [
    "15-piece-wifi-home-security-system",
    "simplisafe-5-piece-wireless-home-security-system",
  ],
  "smart-hubs-29": ["aeotec-smart-home-hub-for-smartthings"],
  "smart-lighting-1": ["color-changing-wifi-smart-light-bulbs-4-pack-alexa-google"],
  "smart-locks-and-entry": ["ultraloq-u-bolt-smart-lock-with-wifi-bridge-keypad"],
  "keypad-locks": [
    "teeho-te001-keypad-deadbolt",
    "ultraloq-u-bolt-smart-lock-with-wifi-bridge-keypad",
  ],
  "indoor-cameras": [
    "tp-link-tapo-1080p-indoor-security-camera-for-home",
    "blink-mini-indoor-smart-security-camera-with-alexa",
  ],
};
