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

const a = (slug: string, text: string) => `<a href="/articles/${slug}">${text}</a>`;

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
    intro: [
      `Picture arriving home with wet hands and a bag of groceries. Which finger can reach the reader, and what will you do if the first scan fails? Compare where each lock puts its reader, how easily household members can enrol another finger, and whether visitors can use a separate code. The ${a("biometric-door-locks-guide", "guide to biometric entry")} walks through the everyday choices.`,
      `Treat the lock body and the reader as separate buying decisions. A reader that recognises a finger quickly tells you little about the fit of the bolt in your frame. Measure the door and look up the mechanical rating of the exact model. Use the ${a("best-biometric-door-locks", "biometric lock comparison")} to interpret grades and backup options alongside convenience.`,
      `Before enrolling the household, look up where the templates are stored, who can delete an enrolment and how to clear them when you move. Then try the backup entry method with the door open. If two people share the home, both should know where the spare key or approved emergency power connection is.`,
    ],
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
    intro: [
      `Try the existing deadbolt with the door open and then closed. If you have to pull the door towards you to turn the key, note the alignment problem before shopping for a motorised replacement. Measure the door thickness, backset and clearance around the inside thumb turn. Keep those measurements with the fitting template for the model you are considering. The ${a("easy-smart-lock-installation", "smart lock installation guide")} explains what to measure.`,
      `Choose the access routine next. A household member at the door, a weekly cleaner and an owner changing codes from another city need different functions. Check whether the lock supports scheduled codes and whether a separate bridge is required to change them away from home. The ${a("smart-lock-options-unlocked", "smart lock connectivity guide")} compares the common approaches.`,
      `Try temporary access while someone is still indoors. Set a short code window, confirm that it opens the door during that window, and check that it expires. Keep an agreed backup entry method and find the low-battery warning in the app. If fingerprint entry is central to your choice, review the reader and backup options alongside the door measurements.`,
    ],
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
    intro: [
      `Draw the route of one clip from the lens to the screen. An IP camera sends video over a network, but the place you watch it and the place it saves a recording can be different. A card in the camera, a recorder elsewhere in the home and a cloud account each give you a different recovery path. Start with the ${a("best-local-storage-for-ip-cameras", "local storage comparison")}.`,
      `List the equipment at the intended location. For a Wi-Fi model, test reception with the door closed. For a wired model, check the cable run and how the camera receives power. If you want to use an existing recorder, look up the exact camera and recorder combination and check which functions are supported, including audio and motion events.`,
      `Choose a trial you can repeat. Record someone entering at night, find the event by time and export it to a second device. If a camera delivers a clear live picture but you cannot retrieve yesterday’s clip, revisit recording schedules and storage before changing the lens or the network. The ${a("indoor-ip-camera-tips", "indoor setup guide")} covers framing and privacy zones.`,
    ],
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
    intro: [
      `Start with a floor plan and mark the doors your household uses, including the route from an attached garage. A contact sensor reports a change at one opening. A motion detector covers movement within its field of view. Count the openings you want to monitor before comparing starter kits, since an inexpensive bundle may need several extra sensors.`,
      `Write down who handles a signal while you are asleep, commuting or out of coverage. With self-monitoring that might be another household member. For a monitored plan, ask about contact order, verification, cancellation and any equipment you must return. The ${a("value-home-security-benefits", "monitoring cost guide")} helps you compare the ongoing service with the hardware price.`,
      `Ask separately about battery backup for the base station and the communication path used when broadband is unavailable. During setup, arrange a test with the provider in its documented test mode. Check that each opening appears by a recognisable name, then confirm who received the event. The ${a("wireless-home-security-guide", "wireless alarm guide")} explains the roles of the base, sensors and network.`,
    ],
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
    intro: [
      `Stand where the light needs to help. At a side gate that may be an arm’s length from the latch. On a path it may be the first change in level. Mark those points before choosing a lumen figure. A bright lamp aimed into someone’s eyes can leave the step behind it difficult to see. The ${a("led-outdoor-lighting-guide", "outdoor LED guide")} explains brightness and colour choices.`,
      `Solar adds a second location to plan. Visit the proposed panel position at several times of day and look for shadows from the roof or fence. A split-panel fitting lets you put the panel in sun while the lamp stays at the gate. For an evening with frequent passing traffic, estimate how often the motion timer will restart. See the ${a("solar-security-boost-lights", "solar placement and runtime guide")}.`,
      `Walk the route after dark from both directions. Note when the detector fires and whether the ground stays lit while you stop to find a key. Check the view from nearby windows and replay any camera that shares the scene. Adjust one angle or timer at a time so you can tell which change worked.`,
    ],
    shop: ["security-lighting", "smart-lighting-1"],
    closest: {
      topic: "Outdoor Security",
      guides: ["led-outdoor-lighting-guide", "solar-security-boost-lights", "boost-security-today"],
    },
  },
  "Smart Motion Sensors": {
    intro: [
      `Decide what should happen when someone moves. Switching on a hall light requires a compatible light or controller. Sending an alert to a phone may depend on a hub and internet service. Before buying, look for the precise event the sensor exposes to your chosen app, plus any delay before it can trigger again.`,
      `Sketch two paths across the intended area, one you want to detect and one you want to ignore. For a side passage, those might be a person entering the gate and a pedestrian on the pavement beyond it. Position the detector temporarily according to its manual and ask someone to walk both paths. The ${a("outdoor-motion-detector-mastery", "outdoor motion detector guide")} covers placement and nuisance triggers.`,
      `Record the time, route and result for each pass. Wait for the stated reset interval before repeating. If the light goes out while someone stands at the door, test a longer hold time. If an alert arrives for every car, change the aim or detection area before lowering sensitivity across the whole scene. Use the ${a("top-10-outdoor-motion-sensors", "sensor comparison")} to check mounting and controller options.`,
    ],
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
    intro: [
      `Choose an observation point for each camera. At a front door you might want to recognise a visitor. At a driveway you might want to see when a vehicle arrived. Draw those two views separately. One wide shot that includes both places may leave too little detail at the doorway. See the ${a("home-security-camera-placement", "placement guide")} for practical framing checks.`,
      `Try a night scene with the porch light on and again with it off. Ask someone to enter at normal walking speed and review the saved event. A still preview can look clear while a moving face in the recording is hard to recognise. Also check whether the frame includes a neighbouring window and use a tighter angle or privacy mask where appropriate.`,
      `Work backwards from the last time you might need a clip. If you are away for a week, can you still retrieve an event from the first evening? Compare retention, export controls and the cost of covering every camera on the account. The ${a("2024-smart-outdoor-cameras", "outdoor camera buying guide")} covers weather exposure, power and recording plans.`,
    ],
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
    intro: [
      `Before opening the mounting kit, mark the base station, power outlets, entry points and proposed camera views on a sketch. Give each device a location name someone else will recognise, such as “kitchen patio door”. The ${a("step-by-step-guide-how-to-install-your-home-security-system", "system installation walkthrough")} works through the order of setup.`,
      `Pair one device at a time and test it where it will actually sit. Close the door before checking a wireless signal. Open and close a contact sensor several times while watching its state in the app. For a camera, save a sample clip with someone approaching the entrance. Resolve gaps before permanently attaching brackets. Use a qualified installer where electrical work or the manufacturer’s instructions require one.`,
      `Finish with a household handover. Have a second person arm and disarm the system, identify an open zone and acknowledge a test notification without prompting. For a monitored service, agree on test mode with the provider first. Keep the device list, battery types, support contacts and maintenance reminders together so the next person can service the installation.`,
    ],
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
