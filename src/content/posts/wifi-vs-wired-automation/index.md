---
title: "Wi-Fi vs Wired Home Automation: What Holds Up and What Doesn't"
seo:
  title: "Wi-Fi vs Wired Home Automation: What Holds Up"
  description: "Wired or Wi-Fi smart home gear? What survives internet and power outages, PoE cable limits, hacking risk, and which setup suits renters or homeowners."
  canonical: "https://mysecure.homes/articles/wifi-vs-wired-automation"
excerpt: "A cable avoids Wi-Fi interference, but it won't keep your cameras online through an internet or power outage. Here's what each setup does and doesn't handle, PoE cable limits, hacking risk, and which option suits renters or homeowners."
category: "Home Automation"
date: 2024-05-28
author:
  name: "Kritin Curtis"
  role: "Editor"
tags: []
cover:
  src: "./cover.jpg"
  heading: true
  social: "./social.jpg"
  alt: "A Leviton smart switch, a Zigbee hub and a Tapo indoor camera on a pale lavender gradient"
  creditName: "mysecure.homes"
  creditUrl: "https://mysecure.homes/articles/wifi-vs-wired-automation"
trending: false
draft: false
---

A cable avoids Wi-Fi interference, but it won't keep you online through an outage. [SafeWise](https://www.safewise.com/home-security-faq/wired-vs-wireless-security-cameras/) notes that any internet-connected camera, wired or wireless, is only as stable as the internet connection. Wired cameras without a backup battery shut down when the power goes out. Many systems mix both: Hue's bridge is wired to the router, and its lights use Zigbee.

**Quick pick**

- **Your Wi-Fi is unreliable:** [Security.org](https://www.security.org/security-cameras/no-wifi/) recommends a wired security system.
- **You rent:** [SafeWise](https://www.safewise.com/home-security-faq/wired-vs-wireless-security-cameras/) suggests tabletop wireless cameras.
- **You want hardwired cameras but have never worked on home electrics:** SafeWise says to call a pro.
- **You want battery sensors that last:** [Google](https://support.google.com/googlehome/answer/12391458?hl=en-SG) says battery-powered Thread devices last longer than battery-powered Wi-Fi devices.
- **You want recordings without a monthly fee:** a local NVR saves video, but on its own it can't stream live video or send alerts ([Security.org](https://www.security.org/security-cameras/no-wifi/)).

## Is a wired system more reliable during an internet or power outage?

It depends on what fails. [Google Nest Help](https://support.google.com/googlehome/answer/9242083?hl=en) lists the usual reasons a camera drops offline: it's unplugged, or the internet, router or home power is out. Running a cable doesn't remove any of those risks.

**When the internet goes down.** [Security.org](https://www.security.org/security-cameras/no-wifi/) warns that cameras heavily reliant on Wi-Fi can be rendered useless by a simple internet outage. Local recording is what helps here. Google says the Nest cameras and doorbells on its list can store up to one hour of events on the device while offline. With power and a 24/7 Video History subscription, the Nest Cam (wired) and Nest Cam (battery) record continuously for 8 minutes after going offline.

**When the power goes out.** [Google](https://support.google.com/googlehome/answer/9242083?hl=en) says the Nest Cam (wired) can't record during a power outage because it has no backup battery. [SafeWise](https://www.safewise.com/home-security-faq/wired-vs-wireless-security-cameras/) says many wired cameras do carry a backup battery, but those batteries aren't powerful.

**What outage cover costs.** The [Ring Alarm Pro](https://ring.com/support/articles/z07bv/Options-for-Setting-Up-Your-Alarm-Pro) can act as backup internet during an outage and keep the alarm online. It only does this with a compatible Ring subscription, so budget for that if outage cover matters to you.

## Do smart home devices still work when the internet goes down?

Some do. It depends on the path your commands take. Without Matter, [Google](https://support.google.com/googlehome/answer/12391458?hl=en-SG) says commands are sent over the internet. Matter devices work locally over your home network without going through the cloud.

::product:leviton-decora-smart-switch-wi-fi-2nd-gen-works-with-matter-my-leviton-alexa-google-assistant-apple-home-wired-or-wireless-3-way-white::

Local control isn't the same as remote control. The [Connectivity Standards Alliance](https://csa-iot.org/all-solutions/matter/matter-faq/) says Matter-only devices need an internet-connected controller in the home before you can control them while you're away. Smart speakers and smart home hubs often have one built in.

Hub-based lighting has a fallback too. Without the network connection, [Philips Hue](https://www.philips-hue.com/en-us/explore-hue/faq/controls/how-to-connect-hue-bridge-to-wifi) lights drop to basic Bluetooth control with limited features. Bluetooth control relies on your phone being nearby, so [Hue](https://www.philips-hue.com/en-gb/explore-hue/how-it-works) says there's a limit to how far away you can be from the lights.

Cameras that record to a local NVR keep saving video with no internet. [Security.org](https://www.security.org/security-cameras/no-wifi/) adds that the NVR alone can't stream live video or send alerts. Our guide to [local storage for IP cameras](/articles/best-local-storage-for-ip-cameras) covers the options.

## What are Thread, Zigbee and Matter, and how do they differ from Wi-Fi and Ethernet?

Matter isn't a separate radio. The [Connectivity Standards Alliance](https://csa-iot.org/all-solutions/matter/matter-faq/) describes it as an open smart home protocol. It uses Bluetooth Low Energy to set devices up, then connects them over Wi-Fi, Thread or Ethernet.

Thread and Zigbee use the same 802.15.4 radio, but Thread uses IP-based networking. That difference matters. The CSA says Matter and Zigbee devices can't work together natively. A smart home bridge can connect Zigbee devices to a Matter system.

::product:zigbee-bluetooth-smart-home-gateway-hub::

Thread needs a border router, which [Google](https://support.google.com/googlehome/answer/12391458?hl=en-SG) describes as a special hub that creates the Thread network. Each Thread device you add strengthens a mesh that can stretch through the whole home.

Zigbee also runs as a mesh. [Hue's](https://www.philips-hue.com/en-gb/explore-hue/how-it-works) Bridge and Bridge Pro plug into the router and set up a Zigbee network. Each light repeats the signal, so adding lights extends the network.

Wi-Fi and Ethernet are the home network these hubs sit on. Ethernet uses a cable to the router, and Wi-Fi uses radio.

## How far can you run a PoE camera cable, and what do you need?

The kit is short. [TP-Link](https://www.tp-link.com/ph/blog/2062/what-is-poe-power-over-ethernet-/) lists a PoE camera, a PoE switch or PoE injector, and Cat5e or Cat6 cable. [Reolink](https://reolink.com/blog/poe-distance-limit/) says to use solid-copper Cat5e, Cat6 or Cat6a, not copper-clad aluminum.

Distance limits:

- A standard Ethernet run can be up to 100 m (328 ft), [per Reolink](https://reolink.com/blog/poe-distance-limit/).
- PoE+ and PoE++ deliver more power but don't extend that distance.
- On a 15.4 W (802.3af) budget, Reolink says voltage drop often causes night-time camera brownouts beyond 50–60 m.
- Some high-power PTZ cameras have shorter limits. Reolink caps its OMVI X16 at 60 m (196 ft) and includes a 60 W PoE injector.
- Long-range modes on some switches reach 250 m (820 ft) over copper, but cut the port speed to 10 Mbps.

Power ratings explain those brownouts. [TP-Link](https://www.tp-link.com/ph/blog/2062/what-is-poe-power-over-ethernet-/) says standard PoE (802.3af) provides up to 15.4 W. PoE+ (802.3at) offers up to 30 W, enough for PTZ cameras and larger access points.

Plan for the labor. [Security.org](https://www.security.org/security-cameras/no-wifi/) says its eight-camera wired Lorex installation took about six hours. If you have no experience with home electricity, [SafeWise](https://www.safewise.com/home-security-faq/wired-vs-wireless-security-cameras/) says to hire a pro for a hardwired camera. For mounting and routing steps, see our [outdoor camera DIY installation guide](/articles/outdoor-camera-diy-installation).

## Is a wired system harder to hack than Wi-Fi?

A closed system can be. [Security.org](https://www.security.org/security-cameras/no-wifi/) says IP, analog or HD-over-coax camera systems are harder to hack because an intruder would need physical access to the recorder. [SafeWise](https://www.safewise.com/home-security-faq/wired-vs-wireless-security-cameras/) goes further and calls wired cameras that don't need the internet "impenetrable to hackers." That's the site's own strong claim. SafeWise also says wireless cameras are as secure as any other internet-connected device in your home.

So the router settings matter for both setups. [Apple](https://support.apple.com/en-us/102766) recommends:

- WPA3 Personal, or WPA2/WPA3 Transitional if older devices need it.
- Automatic software and firmware updates on the router, if it supports them.
- Not relying on MAC address filtering, since MAC addresses can easily be copied or spoofed.

Matter adds a check at the door. The [CSA](https://csa-iot.org/all-solutions/matter/matter-faq/) says each Matter device has a unique identity, so only authentic, certified devices can join the network. Ring builds in a safeguard too. Plug an Ethernet cable into a [Ring Alarm Base Station](https://ring.com/support/articles/ew193/How-To-Connect-Ring-Alarm-Base-Station-to-Ethernet-and-Wifi) set up on Wi-Fi, and it removes the saved Wi-Fi connection and credentials.

## How do you cut Wi-Fi interference and dropouts?

Start with the causes. [Ring](https://ring.com/support/articles/z07bv/Options-for-Setting-Up-Your-Alarm-Pro) says real-world range varies with interference, connected devices, device usage, building materials and obstructions. These steps target those causes:

- Move the router and device closer. [Google](https://support.google.com/googlehome/answer/9276282?hl=en) says a few inches or a couple of feet can make a big difference in signal strength.
- Keep smart devices at least 3 feet from routers, access points, cordless phones and other radio-emitting devices.
- Check for mirrors in the signal path. Their metallic backing can block wireless signals.
- Turn on channel auto-switching on the router.
- If other products crowd 2.4 GHz, try moving the device to 5 GHz.
- Set 2.4 GHz to a 20 MHz channel width. [Apple](https://support.apple.com/en-us/102766) says this helps near other networks and Bluetooth devices.
- With several routers, give each a different channel, especially if they're close together.

If a spot is out of reach, [Google](https://support.google.com/googlehome/answer/9276282?hl=en) suggests powerline adapters. They carry Ethernet over your home's electrical wiring, so you avoid running new cable.

## Which suits renters, and which suits homeowners?

Renters usually want gear that leaves the walls alone. [SafeWise](https://www.safewise.com/home-security-faq/wired-vs-wireless-security-cameras/) calls tabletop cameras perfect for renters. The [Ring Alarm Pro](https://ring.com/support/articles/z07bv/Options-for-Setting-Up-Your-Alarm-Pro) can plug into your existing router's Ethernet port as a secondary router. Your current Wi-Fi network and devices keep working as before. Its built-in eero router covers up to 1,500 sq. ft. Our [wireless camera selection tips](/articles/wireless-camera-selection-tips) help narrow the choice.

::product:tp-link-tapo-1080p-indoor-security-camera-for-home::

Homeowners have more room to run cable. If your network is unreliable, [Security.org](https://www.security.org/security-cameras/no-wifi/) recommends a wired security system. Check the install time and labor notes in the PoE section above before you commit.

## Can you mix wired and wireless?

Yes. Hue's design shows the pattern. The [Hue Bridge](https://www.philips-hue.com/en-us/explore-hue/faq/controls/how-to-connect-hue-bridge-to-wifi) has no Wi-Fi of its own and must be wired to your router. It then talks to the lights over Zigbee. Philips Hue says this gives the lighting its own channel and prevents interference with your other wireless devices. That's the manufacturer's claim. During setup, Hue advises using a primary LAN port on the router, not a secondary port or switch.

Some hubs let you choose either connection. The [Ring Alarm Base Station](https://ring.com/support/articles/ew193/How-To-Connect-Ring-Alarm-Base-Station-to-Ethernet-and-Wifi) connects by Ethernet or by 2.4 or 5 GHz Wi-Fi, but not both at once. Ring says to run the Ethernet cable away from the Base Station.

::product:ring-alarm-8-piece-kit-home-security-system::

The same approach works with Thread. A border router sits on your network, and the battery sensors talk to it over the Thread mesh ([Google](https://support.google.com/googlehome/answer/12391458?hl=en-SG)). Our [security integration tips](/articles/security-integration-tips) cover getting mixed systems to work together.

## Frequently Asked Questions

### How much storage does a wired camera recorder need?

[Security.org](https://www.security.org/security-cameras/no-wifi/) says that in its experience, 2 TB holds roughly 40 days of continuous 1080p footage from one camera. With four cameras, that drops to about 10 days.

### How much bandwidth does a 4K camera stream use?

[Security.org](https://www.security.org/security-cameras/no-wifi/) says a 4K livestream takes about 25% of an average 74 Mbps home connection. That's 74 × 0.25, about 18.5 Mbps per camera.

### Can a non-PoE camera run on a PoE switch?

Not directly. [TP-Link](https://www.tp-link.com/ph/blog/2062/what-is-poe-power-over-ethernet-/) says non-PoE cameras need separate power, but a PoE splitter can adapt them.

### Can I restart a frozen PoE camera without climbing a ladder?

Yes. [TP-Link](https://www.tp-link.com/ph/blog/2062/what-is-poe-power-over-ethernet-/) says you can restart PoE devices remotely by cycling power from the PoE switch.

### Does hiding my Wi-Fi network name help?

No. [Apple](https://support.apple.com/en-us/102766) says hiding the network name doesn't conceal the network or secure it against unauthorized access.

### Why did my Matter device stop working after setup seemed fine?

Check IPv6. [Google](https://support.google.com/googlehome/answer/12391458?hl=en-SG) says Matter needs IPv6 enabled on your home network. Without it, Google warns, setup may initially appear to succeed at times.

## Useful resources

- [Matter FAQ (Connectivity Standards Alliance)](https://csa-iot.org/all-solutions/matter/matter-faq/) - how Matter relates to Thread, Zigbee, Wi-Fi and Ethernet, and how bridges work
- [PoE distance limits (Reolink)](https://reolink.com/blog/poe-distance-limit/) - cable lengths, power budgets and long-range PoE modes
- [Fix Wi-Fi connection issues (Google Nest Help)](https://support.google.com/googlehome/answer/9276282?hl=en) - placement and channel fixes for dropouts
- [Recommended router settings (Apple Support)](https://support.apple.com/en-us/102766) - security and channel settings for home routers
- [What happens when cameras go offline (Google Nest Help)](https://support.google.com/googlehome/answer/9242083?hl=en) - offline recording and power outage behavior for Nest cameras

## Sources

- [Ring: Options for Setting Up Your Alarm Pro](https://ring.com/support/articles/z07bv/Options-for-Setting-Up-Your-Alarm-Pro)
- [Ring: How to Connect Ring Alarm Base Station to Ethernet and Wifi](https://ring.com/support/articles/ew193/How-To-Connect-Ring-Alarm-Base-Station-to-Ethernet-and-Wifi)
- [Philips Hue: How to connect Hue Bridge to WiFi](https://www.philips-hue.com/en-us/explore-hue/faq/controls/how-to-connect-hue-bridge-to-wifi)
- [Philips Hue: How it works](https://www.philips-hue.com/en-gb/explore-hue/how-it-works)
- [Connectivity Standards Alliance: Matter FAQ](https://csa-iot.org/all-solutions/matter/matter-faq/)
- [Google Home Help: Matter and Thread](https://support.google.com/googlehome/answer/12391458?hl=en-SG)
- [Google Nest Help: Camera offline recording](https://support.google.com/googlehome/answer/9242083?hl=en)
- [Google Nest Help: Wi-Fi connection issues](https://support.google.com/googlehome/answer/9276282?hl=en)
- [Apple Support: Recommended settings for Wi-Fi routers](https://support.apple.com/en-us/102766)
- [Reolink: PoE distance limit](https://reolink.com/blog/poe-distance-limit/)
- [TP-Link: What is PoE](https://www.tp-link.com/ph/blog/2062/what-is-poe-power-over-ethernet-/)
- [SafeWise: Wired vs wireless security cameras](https://www.safewise.com/home-security-faq/wired-vs-wireless-security-cameras/)
- [Security.org: Security cameras without Wi-Fi](https://www.security.org/security-cameras/no-wifi/)
