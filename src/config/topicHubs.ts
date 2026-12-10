// Editorial content for the article-category (topic hub) pages, /article-category/<slug>/.
//
// intro    Paragraphs of trusted HTML written by the editors (rendered with set:html, so never paste
//          untrusted markup here). Every <a href="/articles/<slug>/"> must point at a published guide:
//          the build fails otherwise. Summarise only what the linked guides already say.
// shop     Product catalog categories (/categories/<slug>/) a reader of this topic would compare prices in.
//          Categories with no products are hidden automatically.
// closest  For a topic with no guides yet: the topic to send readers to, and the guides that already
//          cover the subject. A topic with no guides is noindex and stays out of the sitemap until one is
//          published (see astro.config.mjs); it picks up its own guides automatically.
import type { Category } from "@/config/categories";

export interface TopicHub {
  intro?: string[];
  shop: string[];
  closest?: { topic: Category; guides: string[] };
}

const a = (slug: string, text: string) => `<a href="/articles/${slug}/">${text}</a>`;

export const topicHubs: Record<Category, TopicHub> = {
  "Doorbell Cameras": {
    intro: [
      `A video doorbell is usually the first piece of smart security people buy, and the choice comes down to more than resolution. Our guides start with the practical questions: whether your wiring and transformer can power a wired model, how a battery doorbell copes in freezing weather, and whether your existing chime will still ring. ${a("wired-vs-battery-video-doorbells", "Wired vs battery video doorbells")} and ${a("video-doorbell-features-explained", "video doorbell features explained")} work through those checks using the makers' own guidance.`,
      `Running costs matter as much as the price on the box, because several makers keep recordings behind a subscription. The ${a("video-doorbell-comparison-find-your-perfect-match", "doorbell comparison")} and ${a("top-5-best-video-doorbells-for-2024", "best video doorbells")} guides set out what Ring, Arlo, Nest and others charge, and which Eufy models store clips locally for free. Our ${a("nest-video-doorbell-review-a-comprehensive-look", "Nest Doorbell (battery) review")} notes that it keeps three hours of event video at no charge, and the ${a("arlo-video-doorbell-review-features-and-benefits", "Arlo review")} explains what each 2nd Gen model needs.`,
      `Once it's on the wall, ${a("step-by-step-guide-to-installing-your-video-doorbell", "the installation guide")} walks through setup, and ${a("fix-motion-alerts-now", "fixing doorbell motion alerts")} covers the trees, shadows, glare and passing cars that trigger false notifications, and which fixes need a paid plan.`,
    ],
    shop: ["smart-doorbells-9"],
  },
  "Smart Locks & Entry": {
    intro: [
      `Smart locks replace or back up keys with fingerprints, faces, palms, PIN codes or your phone. The first thing our guides make clear is what they don't change: Consumer Reports says smart locks are just as susceptible to forced entry as ordinary locks, so kick and drill resistance still matters more than how the lock opens. ${a("biometric-door-locks-guide", "How biometric door locks work")} explains what a fingerprint lock does change, from where your data is stored to lockouts and dead batteries.`,
      `If you're comparing models, ${a("best-biometric-door-locks", "the best biometric door locks")} guide shows how to read lab results and security grades, and what to check on backup PINs, battery life and door fit before you buy. ${a("smart-locks-fingerprint-vs-facial", "Fingerprint vs facial recognition")} looks at how each type handles spoofing, daily use and backup entry. No source has tested the two head to head, and the guide says so.`,
      `Entry security doesn't stop at the lock. ${a("smart-home-security-gear", "Doorbell, floodlight or small camera")} covers which camera goes where around the door, with mounting heights, upload speed checks and UK privacy rules.`,
    ],
    shop: ["biometric-locks", "keypad-locks"],
  },
  "Home Automation": {
    intro: [
      `Home automation is what happens when your lights, locks, thermostat and sensors work together instead of through five separate apps. ${a("get-started-with-home-automation", "Getting started with home automation")} takes it in order: pick a system, add a hub if it needs one, check Matter and Thread labels before you buy, and read thermostat savings claims closely.`,
      `Compatibility is where most people get stuck. ${a("smart-home-security", "Our Matter guide")} explains that Matter 1.5 now covers cameras and garage doors, but products arrive after the standard, so check what actually works across brands today. ${a("wifi-vs-wired-automation", "Wi-Fi vs wired automation")} covers the trade-off underneath it all: a cable avoids Wi-Fi interference, but it won't keep cameras online through an internet or power outage.`,
      `Every connected device is also something to secure. ${a("smart-home-security-tips", "Smart home security tips")} sets out the basics: change default passwords, turn on two-step verification and automatic updates, check support end dates, and budget for subscriptions before you buy. ${a("smart-security-benefits", "What smart security really delivers")} separates sellers' promises from what the sources support.`,
    ],
    shop: [
      "smart-hubs-29",
      "smart-lighting-1",
      "smart-plugs1718959205-7265",
      "smart-thermostats-14",
    ],
  },
  "Smart Home Technology": {
    intro: [
      `This topic covers the technology behind smart security: how the devices work, how they connect, and what they can and can't do. ${a("smart-home-security-64", "What smart security can do")} is a good place to start. Smart cameras and alarms send alerts and, on a paid plan, can request emergency dispatch, but they have limits in outages and add a hacking risk.`,
      `For buyers, ${a("best-smart-home-alarms", "the best smart home alarms")} compares contract-free DIY systems such as Ring Alarm and SimpliSafe and explains what monthly plans add, while ${a("must-have-smart-security-devices", "must-have smart security devices")} notes that a video doorbell can cover the front door on its own. ${a("smart-home-security-devices", "Securing smart doorbells, cameras and locks")} lists what to change on day one and how video encryption works.`,
      `For background, ${a("security-cameras-evolution", "the history of home security cameras")} shows what Dropcam, Nest and Ring teach about shutdowns and subscriptions, and ${a("wifi-smart-bulb-mechanics", "how Wi-Fi smart bulbs work")} compares Wi-Fi with Bluetooth and Zigbee.`,
    ],
    shop: ["home-assistants1718384389-6906", "smart-hubs-29", "smart-appliances1718384391-7618"],
  },
  "Home Security Systems": {
    intro: [
      `A home security system ties sensors, cameras and alarms to one base station and one app. Our guides help you decide how much of that you need and what it will cost to run. ${a("wireless-home-security-guide", "How wireless home security works")} explains how the parts connect, what happens in a power or internet cut, and when you need a paid plan.`,
      `Monitoring is the biggest running cost. ${a("smart-home-security-mastery", "Our complete guide")} notes that professional monitoring ran $15 to $53 a month in a Consumer Reports survey, while self-monitoring is usually free. ${a("value-home-security-benefits", "Comparing monitoring costs")} sets out what SimpliSafe and Ring charge, what stops working without a subscription, and how to cancel cleanly.`,
      `Not every improvement is electronic. ${a("secure-your-home-checklist", "The home security checklist")} starts with a box strike and 3-inch screws on the front door, before deadlocks and alarm testing. ${a("home-security-camera-placement", "Camera placement")} gives recommended mounting heights from Ring, Arlo and Google, and ${a("green-smart-home-security", "solar-powered security")} explains why solar cameras need 3 to 4 hours of direct sun a day.`,
    ],
    shop: [
      "smart-alarm-systems",
      "smart-alarms-11",
      "door-window-sensors",
      "smoke-carbon-monoxide-detectors",
    ],
  },
  "Indoor Security": {
    intro: [
      `Indoor security is what keeps watch inside the home: cameras, smart locks, and the settings that keep both private. Our guides return to two questions most: where a camera should go, and who can see what it records. ${a("indoor-ip-camera-tips", "Indoor IP camera tips")} covers mounting, lock-down settings and how motion zones differ from privacy zones, and ${a("indoor-camera-privacy-tips", "indoor camera privacy")} explains what privacy zones and encryption do and don't do.`,
      `Choosing a camera starts with your network. ${a("wireless-camera-selection-tips", "Choosing a wireless camera")} says to check upload speed and Wi-Fi first, then compare field of view, night vision and local storage. ${a("night-vision-cameras-guide", "Night vision explained")} compares infrared, colour and thermal; ${a("indoor-pan-and-tilt-vs-fixed", "pan-and-tilt vs fixed")} weighs coverage against a lens that sees one slice at a time; and ${a("best-local-storage-for-ip-cameras", "local storage for IP cameras")} covers microSD cards and hubs. ${a("trusted-smart-home-cameras", "Trusted smart home cameras")} names three things to look for: a stated period of security updates, no default password, and two-step verification.`,
      `For doors, ${a("smart-lock-options-unlocked", "smart lock options")} explains how Bluetooth, Wi-Fi and Matter over Thread locks differ, ${a("easy-smart-lock-installation", "installing a smart lock")} starts with door thickness and backset, and ${a("fingerprint-lock-technology-unveiled", "how fingerprint locks work")} covers storage, spoofing and dead batteries.`,
    ],
    shop: ["indoor-cameras-69", "door-window-sensors", "smart-sensors-6"],
  },
  "DIY Home Security Tips": {
    intro: [
      `Most smart security gear is designed to be fitted without a professional. The work that matters is less the drilling than the planning: where each sensor goes, how you test it, and which settings you change before it goes live. ${a("step-by-step-guide-how-to-install-your-home-security-system", "Our step-by-step installation guide")} gives the order: base station first, then entry sensors, motion detectors and cameras, then secure your Wi-Fi and test everything.`,
      `If you're buying a kit, ${a("diy-home-security-kits", "DIY home security kits")} covers which parts you need, what still works in a power cut or internet outage, and which systems resisted jamming in Consumer Reports' tests. ${a("security-benefits", "DIY vs professional alarms")} explains why a DIY smart alarm costs less to buy than ADT or Vivint, and where monitoring and permits still apply.`,
      `Starting from scratch? ${a("simple-smart-security-diy", "A beginner's setup")} lists what a first video doorbell or camera needs, from upload speed to power supply, and ${a("security-integration-tips", "getting devices to share one app")} covers Matter, noting that cameras were only added in version 1.5. ${a("boost-security-today", "Setting up smart home security")} brings in NCSC, police and Secured by Design advice.`,
    ],
    shop: ["door-window-sensors", "smart-alarm-systems", "security-lighting"],
  },
  "Outdoor Security": {
    intro: [
      `Outdoor gear has a harder job: rain, cold, sun and distance all work against it. ${a("2024-smart-outdoor-cameras", "What to check before buying an outdoor camera")} covers IP ratings, real motion range, cold-weather battery limits, subscription costs and UK CCTV rules, and ${a("must-have-wireless-security-cameras", "wireless security cameras")} adds power, night vision, Wi-Fi and update support. ${a("outdoor-camera-diy-installation", "Installing an outdoor camera")} says to pair it with its app and test Wi-Fi at the exact spot before you drill.`,
      `Lights and motion detectors do as much as cameras. ${a("led-outdoor-lighting-guide", "The LED outdoor lighting guide")} explains that outdoor LEDs use about 80% less electricity than incandescent bulbs at the same brightness, and how many lumens and which colour temperature to look for. ${a("outdoor-motion-detector-mastery", "Outdoor motion detectors")} covers mounting and cutting false alarms from sun, heat, pets and wind, and ${a("top-10-outdoor-motion-sensors", "outdoor motion sensors compared")} lines up Philips Hue, Ring and Nest.`,
      `Going away? ${a("travel-security-solutions-simplified", "Securing your home while you travel")} covers the empty house as well as your phone and bags.`,
    ],
    shop: ["smart-surveillance-cameras", "security-lighting", "smart-doorbells-9"],
  },

  // Topics with no guides yet.
  "Biometric Locks": {
    shop: ["biometric-locks"],
    closest: {
      topic: "Smart Locks & Entry",
      guides: [
        "best-biometric-door-locks",
        "biometric-door-locks-guide",
        "smart-locks-fingerprint-vs-facial",
        "fingerprint-lock-technology-unveiled",
      ],
    },
  },
  "Smart Locks": {
    shop: ["keypad-locks", "biometric-locks"],
    closest: {
      topic: "Smart Locks & Entry",
      guides: [
        "smart-lock-options-unlocked",
        "easy-smart-lock-installation",
        "best-biometric-door-locks",
        "smart-locks-fingerprint-vs-facial",
      ],
    },
  },
  "IP Cameras": {
    shop: ["indoor-cameras-69", "security-surveillance-7", "smart-surveillance-cameras"],
    closest: {
      topic: "Indoor Security",
      guides: [
        "best-local-storage-for-ip-cameras",
        "indoor-ip-camera-tips",
        "night-vision-cameras-guide",
        "wireless-camera-selection-tips",
      ],
    },
  },
  "Alarm Systems": {
    shop: ["smart-alarm-systems", "smart-alarms-11", "smoke-carbon-monoxide-detectors"],
    closest: {
      topic: "Home Security Systems",
      guides: [
        "diy-home-security-kits",
        "best-smart-home-alarms",
        "wireless-home-security-guide",
        "value-home-security-benefits",
      ],
    },
  },
  "Security Lighting": {
    shop: ["security-lighting", "smart-lighting-1"],
    closest: {
      topic: "Outdoor Security",
      guides: ["led-outdoor-lighting-guide", "solar-security-boost-lights", "boost-security-today"],
    },
  },
  "Smart Motion Sensors": {
    shop: ["smart-sensors-6", "door-window-sensors"],
    closest: {
      topic: "Outdoor Security",
      guides: [
        "outdoor-motion-detector-mastery",
        "top-10-outdoor-motion-sensors",
        "fix-motion-alerts-now",
      ],
    },
  },
  "Smart Surveillance Cameras": {
    shop: ["smart-surveillance-cameras", "security-surveillance-7", "indoor-cameras-69"],
    closest: {
      topic: "Outdoor Security",
      guides: [
        "2024-smart-outdoor-cameras",
        "must-have-wireless-security-cameras",
        "home-security-camera-placement",
        "trusted-smart-home-cameras",
      ],
    },
  },
  "Security System Installation": {
    shop: ["smart-alarm-systems", "door-window-sensors"],
    closest: {
      topic: "DIY Home Security Tips",
      guides: [
        "step-by-step-guide-how-to-install-your-home-security-system",
        "do-it-yourself-installing-your-security-system",
        "understanding-the-basics-of-security-system-installation",
        "outdoor-camera-diy-installation",
      ],
    },
  },
};
