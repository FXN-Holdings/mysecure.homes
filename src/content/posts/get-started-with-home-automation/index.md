---
seo:
  title: 'Home Automation for Beginners: Hubs, Routines, Security'
  canonical: https://mysecure.homes/articles/get-started-with-home-automation
  description: 'Start home automation the right way: when you need a hub, how Matter and Thread fit, what smart thermostats save, and how to lock devices down.'
date: '2024-05-28'
tags: []
cover:
  alt: An ecobee smart thermostat, two colour smart bulbs and an Aqara Hub M3 on a lavender gradient
  src: ./cover.jpg
  social: ./social.jpg
  heading: true
  creditUrl: https://mysecure.homes/articles/get-started-with-home-automation
  creditName: mysecure.homes
draft: false
title: 'How to Start With Home Automation: Hubs, Routines, Savings and Security'
author:
  name: Kritin Curtis
  role: Editor
excerpt: Pick your system, add a hub if it needs one, check Matter and Thread labels before buying, read thermostat savings claims closely, and lock down every device.
category: Home Automation
trending: false
---
Start by picking the system that will run your devices. Then add a hub if that system needs one. In Apple Home, the hub is what gives you [remote control, shared access and automations](https://support.apple.com/en-us/102557). Smart thermostats come with [published savings figures](https://support.google.com/googlehome/answer/9249254?hl=en). Protect every device with a strong password and [two-step verification](https://www.ncsc.gov.uk/guidance/smart-devices-in-the-home).

## Quick decision guide

- **You use Apple Home and want automations or control away from home:** set up a home hub first. Apple ties [remote control, sharing and automations](https://support.apple.com/en-us/102557) to it.
- **Your new accessories say Matter and Thread:** you need a [Thread-enabled hub or a supported third-party border router](https://support.apple.com/en-us/102557).
- **You want lower heating and cooling bills:** a smart thermostat has savings figures behind it. Read how they were worked out before you trust the headline number (see below).
- **You only control things while you're at home:** you can [switch off remote access](https://www.ncsc.gov.uk/guidance/smart-devices-in-the-home) and close one way in.

## Do you need a smart home hub?

In Apple's system, you need one for three things. Apple says a home hub lets you [control accessories remotely, share access with others and automate them](https://support.apple.com/en-us/102557). Without a hub, those three features are off the table.

Apple's hubs are devices you may already own. A HomePod or HomeView [becomes a hub automatically when you set it up](https://support.apple.com/en-us/102557). An Apple TV takes one extra step, covered in the FAQ.

The hub also controls which devices you can add. Apple says you [must set up a home hub before adding Matter accessories](https://support.apple.com/en-us/102557) to the Home app. Buy a Matter plug or bulb before you have a hub and it won't go into the app.

## Will smart devices from different brands work together?

Check two labels on the box: Matter and Thread. Apple's Home app accepts Matter accessories once a hub is in place, as covered above. Thread adds one more requirement.

Matter accessories that use Thread need a [Thread-enabled home hub](https://support.apple.com/en-us/102557). Apple names these examples:

- HomePod mini
- Apple TV 4K (3rd generation or later) Wi-Fi + Ethernet
- A supported third-party border router

So here's the step to take before buying. Look for "Thread" on the packaging, then check your hub against that list. If your Apple TV is an older model, or the Wi-Fi-only version, it isn't one of Apple's examples. Plan for a Thread-capable hub before you fill a basket with Thread gear. If you're deciding between Wi-Fi and wired devices for the rest of the house, our guide to [Wi-Fi vs wired automation](/articles/wifi-vs-wired-automation) goes through the trade-offs.

## How much can a smart thermostat really save?

It depends on how the saving is calculated. Google's numbers range widely.

Google's figure for typical results is this: [customers save 10-12% on heating and 15% on cooling on average](https://support.google.com/googlehome/answer/9249254?hl=en) after installing a Nest thermostat. Google says that's about $131-145 a year at typical energy costs. It bases this on [energy bills from real people in 41 states](https://support.google.com/googlehome/answer/9249254?hl=en), checked before and after installation, plus data from 2 independent studies. A separate Nest page puts it at [12% on heating and 15% on cooling](https://nest.com/thermostats/real-savings/). That figure combines bill comparisons with savings from Seasonal Savings.

Seasonal Savings is an optional program. Households that join it see an [extra 3-7% on cooling and 3-8% on heating](https://support.google.com/googlehome/answer/9249254?hl=en) on average, depending on climate. In the UK, independent studies found that Nest thermostats used with Seasonal Savings [cut the average user's heating bill by 10% over the winter](https://support.google.com/googlehome/answer/9249254?hl=en).

Bigger numbers come from different comparisons:

- **25%:** Google's ["imaginary customer" method](https://support.google.com/googlehome/answer/9249254?hl=en) estimates the average customer could save 25% on heating and cooling energy use.
- **Up to 31%:** Google calls the comparison behind this claim "an industry baseline for comparative purposes." It also says this figure [may not represent the typical customer experience](https://nest.com/thermostats/real-savings/).

A smart thermostat is a poor buy if you're counting on the 31% figure to pay for it. Budget around the bill-based averages instead.

## How do you set up automations and routines?

Start with the event you want to detect. A contact sensor can tell you when the hallway door opens. If the door stays open all evening, someone walking through won’t open it again. For that hallway, choose a motion sensor and test the rule with the door already open.

Build scenes first, then decide what should trigger them. A scene changes several devices at once. Apple's example is a ["Good Night" scene that turns off all the lights and locks the front door](https://support.apple.com/en-us/102313).

With a hub in place, Apple Home can trigger a scene or accessory based on [time of day, your location, sensor detection and more](https://support.apple.com/en-us/102313). A simple order to follow:

1. Create one scene for a moment you repeat every day, such as bedtime.
2. Add a time-of-day trigger to it.
3. Try an arrival trigger next. Apple's example runs an ["I'm Here" scene when someone in your family arrives home](https://support.apple.com/en-us/102313).
4. Add sensors last. Apple's example has [all the lights in a room turn on when a motion sensor detects movement](https://support.apple.com/en-us/102313).

### How long should the hallway light stay on?

In Aqara Home, you can set two different times for one walk down the hall. The [Aqara Motion Sensor P1](https://www.aqara.com/us/product/motion-sensor-p1/) has a detection interval of 1 to 200 seconds. That interval determines how soon the sensor can report motion again. Set the light’s on-time in the automation. If the light cuts out halfway down the hall, lengthen the on-time first and repeat the same walk before changing the sensor interval.

In [one household’s setup](https://forum.aqara.com/t/got-my-aqara-p1-ms-s02-here-s-how-i-set-it-up/2521), a P1 connected to a Hub M2 had a 10-second detection interval. At night, the rule turned on the hallway light at 40% brightness for two minutes.

<figure class="article-diagram" style="max-width:100%;margin:2rem auto" id="comparison"><picture style="display:block"><source media="(max-width: 740px)" srcset="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22360%22%20height%3D%22434%22%20viewBox%3D%220%200%20360%20434%22%20role%3D%22img%22%20aria-labelledby%3D%22title%20desc%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%3E%3Ctitle%20id%3D%22title%22%3ETwo%20settings%20in%20one%20automation%3C%2Ftitle%3E%3Cdesc%20id%3D%22desc%22%3EThe%20example%20uses%20a%2010-second%20P1%20interval%20and%20a%20separate%20two-minute%20lighting%20rule.%3C%2Fdesc%3E%0A%3Cstyle%3Esvg%7B--paper%3A%23F7F6F0%3B--card%3A%23FFFFFF%3B--ink%3A%23102F42%3B--sub%3A%23365565%3B--line%3A%23A5B7B7%3B--green%3A%23006A5B%3B--soft%3A%23D9F3EA%3B--gold%3A%23995000%3B--sand%3A%23FFF0D4%3B--navy%3A%23102F42%3B--mint%3A%2391E3CE%3B--white%3A%23FFFFFF%3B--none%3Anone%7Dtext%7Bfont-family%3AArial%2Csans-serif%7D%40media(prefers-color-scheme%3Adark)%7Bsvg%7B--paper%3A%230B1D29%3B--card%3A%23142F40%3B--ink%3A%23F1F8F7%3B--sub%3A%23C7DCE0%3B--line%3A%23537481%3B--green%3A%2382E3C7%3B--soft%3A%2319483F%3B--gold%3A%23FFC475%3B--sand%3A%23543818%7D%7D%3C%2Fstyle%3E%0A%3Crect%20x%3D%220%22%20y%3D%220%22%20width%3D%22360%22%20height%3D%22434%22%20rx%3D%220%22%20fill%3D%22var(--paper)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Crect%20x%3D%220%22%20y%3D%220%22%20width%3D%22360%22%20height%3D%22110%22%20rx%3D%220%22%20fill%3D%22var(--navy)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Cg%20transform%3D%22translate(20%2017)%20scale(0.73)%22%3E%3Cpath%20d%3D%22M0%2010L13%200L26%2010V26H0Z%22%20fill%3D%22var(--none)%22%20stroke%3D%22var(--mint)%22%20stroke-width%3D%222.6%22%2F%3E%3Cpath%20d%3D%22M8%2017l4%204%207-9%22%20fill%3D%22var(--none)%22%20stroke%3D%22var(--mint)%22%20stroke-width%3D%222.6%22%2F%3E%3C%2Fg%3E%0A%3Ctext%20x%3D%2250%22%20y%3D%2233%22%20fill%3D%22var(--mint)%22%20font-size%3D%2212%22%20font-weight%3D%22700%22%20text-anchor%3D%22start%22%20letter-spacing%3D%221.25%22%3EAQARA%20P1%20%20%2F%20%20AQARA%20HOME%3C%2Ftext%3E%0A%3Ctext%20x%3D%2220%22%20y%3D%2280%22%20fill%3D%22var(--white)%22%20font-size%3D%2225%22%20font-weight%3D%22700%22%20text-anchor%3D%22start%22%20letter-spacing%3D%220%22%3ESensor%20and%20light%20timing%3C%2Ftext%3E%0A%3Ctext%20x%3D%22342%22%20y%3D%2233%22%20fill%3D%22var(--mint)%22%20font-size%3D%2213%22%20font-weight%3D%22700%22%20text-anchor%3D%22end%22%20letter-spacing%3D%221%22%3E%2F15%3C%2Ftext%3E%0A%3Ctext%20x%3D%22180%22%20y%3D%22391%22%20fill%3D%22var(--sub)%22%20font-size%3D%2216%22%20font-weight%3D%22400%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220%22%3EExample%20settings%20only.%3C%2Ftext%3E%3Ctext%20x%3D%22180%22%20y%3D%22413%22%20fill%3D%22var(--sub)%22%20font-size%3D%2216%22%20font-weight%3D%22400%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220%22%3EActual%20response%20time%20may%20vary.%3C%2Ftext%3E%0A%3Crect%20x%3D%2216%22%20y%3D%22127%22%20width%3D%22328%22%20height%3D%22230%22%20rx%3D%2218%22%20fill%3D%22var(--card)%22%20stroke%3D%22var(--line)%22%20stroke-width%3D%221.5%22%2F%3E%0A%3Ctext%20x%3D%2238%22%20y%3D%22180%22%20fill%3D%22var(--ink)%22%20font-size%3D%2217%22%20font-weight%3D%22700%22%20text-anchor%3D%22start%22%20letter-spacing%3D%220%22%3ESensor%20interval%3C%2Ftext%3E%0A%3Crect%20x%3D%2238%22%20y%3D%22191%22%20width%3D%22276%22%20height%3D%2216%22%20rx%3D%225%22%20fill%3D%22var(--soft)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Crect%20x%3D%2238%22%20y%3D%22191%22%20width%3D%2223%22%20height%3D%2216%22%20rx%3D%224%22%20fill%3D%22var(--green)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Ctext%20x%3D%22314%22%20y%3D%22180%22%20fill%3D%22var(--green)%22%20font-size%3D%2216%22%20font-weight%3D%22700%22%20text-anchor%3D%22end%22%20letter-spacing%3D%220%22%3E10%20s%3C%2Ftext%3E%0A%3Ctext%20x%3D%2238%22%20y%3D%22276%22%20fill%3D%22var(--ink)%22%20font-size%3D%2217%22%20font-weight%3D%22700%22%20text-anchor%3D%22start%22%20letter-spacing%3D%220%22%3ELighting%20rule%3C%2Ftext%3E%0A%3Crect%20x%3D%2238%22%20y%3D%22287%22%20width%3D%22276%22%20height%3D%2216%22%20rx%3D%225%22%20fill%3D%22var(--sand)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Crect%20x%3D%2238%22%20y%3D%22287%22%20width%3D%22276%22%20height%3D%2216%22%20rx%3D%224%22%20fill%3D%22var(--gold)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Ctext%20x%3D%22314%22%20y%3D%22276%22%20fill%3D%22var(--gold)%22%20font-size%3D%2216%22%20font-weight%3D%22700%22%20text-anchor%3D%22end%22%20letter-spacing%3D%220%22%3E2%20min%20(120%20s)%3C%2Ftext%3E%0A%3Ctext%20x%3D%22176%22%20y%3D%22335%22%20fill%3D%22var(--sub)%22%20font-size%3D%2214%22%20font-weight%3D%22400%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220%22%3EThe%20bars%20use%20the%20same%20time%20scale.%3C%2Ftext%3E%0A%3C%2Fsvg%3E%0A"><img src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22960%22%20height%3D%22450%22%20viewBox%3D%220%200%20960%20450%22%20role%3D%22img%22%20aria-labelledby%3D%22title%20desc%22%20stroke-linejoin%3D%22round%22%20stroke-linecap%3D%22round%22%3E%3Ctitle%20id%3D%22title%22%3ETwo%20settings%20in%20one%20automation%3C%2Ftitle%3E%3Cdesc%20id%3D%22desc%22%3EThe%20example%20uses%20a%2010-second%20P1%20interval%20and%20a%20separate%20two-minute%20lighting%20rule.%3C%2Fdesc%3E%0A%3Cstyle%3Esvg%7B--paper%3A%23F7F6F0%3B--card%3A%23FFFFFF%3B--ink%3A%23102F42%3B--sub%3A%23365565%3B--line%3A%23A5B7B7%3B--green%3A%23006A5B%3B--soft%3A%23D9F3EA%3B--gold%3A%23995000%3B--sand%3A%23FFF0D4%3B--navy%3A%23102F42%3B--mint%3A%2391E3CE%3B--white%3A%23FFFFFF%3B--none%3Anone%7Dtext%7Bfont-family%3AArial%2Csans-serif%7D%40media(prefers-color-scheme%3Adark)%7Bsvg%7B--paper%3A%230B1D29%3B--card%3A%23142F40%3B--ink%3A%23F1F8F7%3B--sub%3A%23C7DCE0%3B--line%3A%23537481%3B--green%3A%2382E3C7%3B--soft%3A%2319483F%3B--gold%3A%23FFC475%3B--sand%3A%23543818%7D%7D%3C%2Fstyle%3E%0A%3Crect%20x%3D%220%22%20y%3D%220%22%20width%3D%22960%22%20height%3D%22450%22%20rx%3D%220%22%20fill%3D%22var(--paper)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Crect%20x%3D%220%22%20y%3D%220%22%20width%3D%22960%22%20height%3D%22130%22%20rx%3D%220%22%20fill%3D%22var(--navy)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Cg%20transform%3D%22translate(38%2023)%20scale(1)%22%3E%3Cpath%20d%3D%22M0%2010L13%200L26%2010V26H0Z%22%20fill%3D%22var(--none)%22%20stroke%3D%22var(--mint)%22%20stroke-width%3D%222.6%22%2F%3E%3Cpath%20d%3D%22M8%2017l4%204%207-9%22%20fill%3D%22var(--none)%22%20stroke%3D%22var(--mint)%22%20stroke-width%3D%222.6%22%2F%3E%3C%2Fg%3E%0A%3Ctext%20x%3D%2278%22%20y%3D%2244%22%20fill%3D%22var(--mint)%22%20font-size%3D%2216%22%20font-weight%3D%22700%22%20text-anchor%3D%22start%22%20letter-spacing%3D%221.25%22%3EAQARA%20P1%20%20%2F%20%20AQARA%20HOME%3C%2Ftext%3E%0A%3Ctext%20x%3D%2238%22%20y%3D%2299%22%20fill%3D%22var(--white)%22%20font-size%3D%2240%22%20font-weight%3D%22700%22%20text-anchor%3D%22start%22%20letter-spacing%3D%220%22%3ESensor%20and%20light%20timing%3C%2Ftext%3E%0A%3Ctext%20x%3D%22922%22%20y%3D%2244%22%20fill%3D%22var(--mint)%22%20font-size%3D%2217%22%20font-weight%3D%22700%22%20text-anchor%3D%22end%22%20letter-spacing%3D%221%22%3E%2F15%3C%2Ftext%3E%0A%3Ctext%20x%3D%22480%22%20y%3D%22423%22%20fill%3D%22var(--sub)%22%20font-size%3D%2221%22%20font-weight%3D%22400%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220%22%3EExample%20settings%20only.%20Actual%20response%20time%20may%20vary.%3C%2Ftext%3E%0A%3Crect%20x%3D%2236%22%20y%3D%22152%22%20width%3D%22888%22%20height%3D%22230%22%20rx%3D%2218%22%20fill%3D%22var(--card)%22%20stroke%3D%22var(--line)%22%20stroke-width%3D%221.5%22%2F%3E%0A%3Ctext%20x%3D%2264%22%20y%3D%22225%22%20fill%3D%22var(--ink)%22%20font-size%3D%2223%22%20font-weight%3D%22700%22%20text-anchor%3D%22start%22%20letter-spacing%3D%220%22%3ESensor%20interval%3C%2Ftext%3E%0A%3Crect%20x%3D%22278%22%20y%3D%22211%22%20width%3D%22600%22%20height%3D%2216%22%20rx%3D%225%22%20fill%3D%22var(--soft)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Crect%20x%3D%22278%22%20y%3D%22211%22%20width%3D%2250%22%20height%3D%2216%22%20rx%3D%224%22%20fill%3D%22var(--green)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Ctext%20x%3D%22346%22%20y%3D%22226%22%20fill%3D%22var(--green)%22%20font-size%3D%2222%22%20font-weight%3D%22700%22%20text-anchor%3D%22start%22%20letter-spacing%3D%220%22%3E10%20s%3C%2Ftext%3E%0A%3Ctext%20x%3D%2264%22%20y%3D%22312%22%20fill%3D%22var(--ink)%22%20font-size%3D%2223%22%20font-weight%3D%22700%22%20text-anchor%3D%22start%22%20letter-spacing%3D%220%22%3ELighting%20rule%3C%2Ftext%3E%0A%3Crect%20x%3D%22278%22%20y%3D%22298%22%20width%3D%22600%22%20height%3D%2216%22%20rx%3D%225%22%20fill%3D%22var(--sand)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Crect%20x%3D%22278%22%20y%3D%22298%22%20width%3D%22600%22%20height%3D%2216%22%20rx%3D%224%22%20fill%3D%22var(--gold)%22%20stroke%3D%22var(--none)%22%20stroke-width%3D%222%22%2F%3E%0A%3Ctext%20x%3D%22878%22%20y%3D%22285%22%20fill%3D%22var(--gold)%22%20font-size%3D%2222%22%20font-weight%3D%22700%22%20text-anchor%3D%22end%22%20letter-spacing%3D%220%22%3E2%20min%20(120%20s)%3C%2Ftext%3E%0A%3Cpath%20d%3D%22M278%20327v7%22%20fill%3D%22var(--none)%22%20stroke%3D%22var(--sub)%22%20stroke-width%3D%222%22%2F%3E%3Ctext%20x%3D%22278%22%20y%3D%22358%22%20fill%3D%22var(--sub)%22%20font-size%3D%2218%22%20font-weight%3D%22400%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220%22%3E0%20s%3C%2Ftext%3E%0A%3Cpath%20d%3D%22M428%20327v7%22%20fill%3D%22var(--none)%22%20stroke%3D%22var(--sub)%22%20stroke-width%3D%222%22%2F%3E%3Ctext%20x%3D%22428%22%20y%3D%22358%22%20fill%3D%22var(--sub)%22%20font-size%3D%2218%22%20font-weight%3D%22400%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220%22%3E30%20s%3C%2Ftext%3E%0A%3Cpath%20d%3D%22M578%20327v7%22%20fill%3D%22var(--none)%22%20stroke%3D%22var(--sub)%22%20stroke-width%3D%222%22%2F%3E%3Ctext%20x%3D%22578%22%20y%3D%22358%22%20fill%3D%22var(--sub)%22%20font-size%3D%2218%22%20font-weight%3D%22400%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220%22%3E60%20s%3C%2Ftext%3E%0A%3Cpath%20d%3D%22M728%20327v7%22%20fill%3D%22var(--none)%22%20stroke%3D%22var(--sub)%22%20stroke-width%3D%222%22%2F%3E%3Ctext%20x%3D%22728%22%20y%3D%22358%22%20fill%3D%22var(--sub)%22%20font-size%3D%2218%22%20font-weight%3D%22400%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220%22%3E90%20s%3C%2Ftext%3E%0A%3Cpath%20d%3D%22M878%20327v7%22%20fill%3D%22var(--none)%22%20stroke%3D%22var(--sub)%22%20stroke-width%3D%222%22%2F%3E%3Ctext%20x%3D%22878%22%20y%3D%22358%22%20fill%3D%22var(--sub)%22%20font-size%3D%2218%22%20font-weight%3D%22400%22%20text-anchor%3D%22middle%22%20letter-spacing%3D%220%22%3E120%20s%3C%2Ftext%3E%0A%3C%2Fsvg%3E%0A" alt="The example uses a 10-second P1 interval and a separate two-minute lighting rule." style="display:block;width:100%;height:auto"></picture><details style="margin-top:0.75rem"><summary style="cursor:pointer">View as a table</summary><table aria-label="Two settings in one automation"><thead><tr><th scope="col">Setting</th><th scope="col">Chosen duration</th><th scope="col">What it controls</th></tr></thead><tbody><tr><th scope="row">P1 sensor interval</th><td>10 seconds</td><td>Example repeat detection setting in Aqara Home.</td></tr><tr><th scope="row">Lighting rule</th><td>2 minutes</td><td>Configured light duration. No measured retrigger or guaranteed off time.</td></tr></tbody></table></details></figure>

If the light goes out before you reach the stairs, check the lighting rule first. Shortening the detection interval won’t tell the light to stay on longer. And a light that’s still on a minute later tells you nothing about whether the sensor saw you twice.

### Can the Aqara P1 turn on a light only when the hallway is dark?

Imagine walking to the kitchen at noon and again after dinner. You want the same movement to produce two different results. In Aqara Home, look for a rule that combines motion with a brightness condition. [Aqara’s P1 example](https://www.aqara.com/us/product/motion-sensor-p1/) uses motion detected below 30 lux. That’s an example threshold. A window above the stairs or a shaded corner can change the reading at the sensor.

Think of the walk as the event that starts the decision. The light reading helps decide whether the lamp should turn on. Now imagine sitting still while the sun goes down. A rule that starts with movement can stay quiet as the hallway gets darker. If you want light at sunset even in an empty hall, look for a sunset trigger in your controller.

Before choosing a threshold, compare a daytime walk with an evening walk. For each pass, note the controller, the displayed brightness and its timestamp if available, whether motion appeared, and what the lamp did. If both walks show the same old reading, adjusting the threshold won't tell you when the value last changed.

[One Home Assistant review](https://www.thesmarthomeblog.com/post/review-aqara-motion-sensor-p1/home-assistant/) describes seeing motion and a lux value after setup. The options you see in Apple Home may differ. Open the automation editor you actually use and look for brightness as a condition. Seeing a light reading on a dashboard alone doesn't establish that a change in brightness can start a routine there.

Keep the P1 motion sensor separate from the Aqara Door and Window Sensor P2. A contact opening is a useful trigger for a closet light, but someone walking through an already open door doesn't create another opening event.

### Test a return trip before shortening the timer

Picture a hallway between a bedroom and the laundry. You walk past the sensor, spend a minute finding a towel, then head back with your arms full. The light came on promptly on the way out. Whether it stays on for the return depends on where the sensor can see you and how the automation handles another event.

Start with a clock and the existing rule. Note when you pass the sensor, when you turn around and when the light goes out. If your app exposes event history, compare the timestamps with those observations. Look for a second motion event on the return trip.

If there is a second event but the light switches off at the original deadline, check what the rule does when it runs again. A delayed off action from the first run may still be waiting. Look for a timer that restarts on motion or a condition based on time since the last detected movement. The available choices depend on the platform.

If the return trip leaves no event, walk the same route again after the detection interval has elapsed. Then try crossing the sensor's field from the other direction. That comparison can help distinguish a timing problem from a blind spot by the laundry door.

Change one thing at a time. Keep a wall switch within easy reach and leave enough light for the slowest person using the hall. A useful test ends when everyone can complete the trip comfortably, even on a night when they're moving more slowly than usual.

### Why does a Kasa lamp turn on an hour early?

Check the rule that actually controls the plug. A fixed 7 p.m. schedule and a sunset rule can turn the same lamp on at nearly the same time in one month and very different times in another. [The Verge’s KP125M review](https://www.theverge.com/23899810/best-smart-plugs) describes both options in the Kasa app.

For a fixed schedule, write down the plug model, the days selected and the local time you expect. Compare two days of observations. A lamp that came on at 6 p.m. twice deserves a clock check. If it came on at 6 p.m., went off and came on again at 7 p.m., look for a second command first.

In Kasa, check **Me → Settings → Location and Time → Time Zone** against the location of the plug. [TP-Link explains how device time affects schedules](https://www.tp-link.com/us/support/faq/1206/). Note the local UTC offset on each date if the clocks changed that week. Check the timer and any routines in other apps before editing the schedule. [Kasa gives timers priority over schedules](https://www.tp-link.com/us/support/faq/2463/). Moving the schedule by an hour can hide the original problem and leave you with another one next season.

### What changes when you use location triggers?

Location triggers come with a privacy cost. For arrive and leave automations, you and everyone you invite to control the home must [turn on Share My Location](https://support.apple.com/en-us/102313) on the main iPhone or iPad you use for the home. Nest works in a similar way. If you opt in, the thermostat can use [sensors and your phone's location](https://nest.com/thermostats/real-savings/) to tell when you've left. If someone in the house won't share their location, use time-based triggers instead.

## How do you keep smart devices and cameras safe from hackers?

Start with the account that controls the device. The [Federal Trade Commission](https://consumer.ftc.gov/articles/securing-your-internet-connected-devices-home) recommends changing default passwords and checking the security options on each connected device.

- **Use a strong password.** The UK's National Cyber Security Centre (NCSC) suggests [combining three random words](https://www.ncsc.gov.uk/guidance/smart-devices-in-the-home), because easily guessed passwords can be found by criminals.
- **Turn on two-step verification** wherever the [device or app offers it](https://www.ncsc.gov.uk/guidance/smart-devices-in-the-home).
- **Switch on automatic updates** if they're available, so you [don't have to remember future updates](https://www.ncsc.gov.uk/blog-post/smart-devices-law).
- **Turn off remote access** on any device you don't need to [reach away from your home Wi-Fi](https://www.ncsc.gov.uk/guidance/smart-devices-in-the-home).
- **Disable UPnP on your router** [when you don't need it](https://consumer.ftc.gov/articles/how-secure-your-home-wi-fi-network).

For cameras inside the home, our [indoor camera privacy tips](/articles/indoor-camera-privacy-tips) cover placement and settings. For a longer list of steps, see our [smart home security tips](/articles/smart-home-security-tips).

## What should you check before buying a device?

Look for the security support period. The NCSC says to treat it as a ["use by" date](https://www.ncsc.gov.uk/guidance/smart-devices-in-the-home) that tells you how long the device is safe to use. A camera or lock that stops getting updates soon after you buy it is a poor long-term buy.

In the UK, this date has to be published. Manufacturers [must state the minimum length of time](https://www.ncsc.gov.uk/blog-post/smart-devices-law) the device will receive security updates. Breaking the law is a criminal offence, with fines [up to £10 million or 4% of qualifying worldwide revenue](https://www.ncsc.gov.uk/blog-post/smart-devices-law), whichever is higher.

## Frequently Asked Questions

### Does setting the thermostat higher heat the house faster?

No. Google says most systems [won't heat your home any faster](https://support.google.com/googlehome/answer/9249254?hl=en) at a higher setting. They just run longer and use more energy.

### Is a home network too small for hackers to bother with?

No. A router with a factory password or outdated software can leave even a small household exposed. Check the [FTC’s router security guidance](https://consumer.ftc.gov/articles/how-secure-your-home-wi-fi-network) when setting up your network.

### How do I make an Apple TV my home hub?

Add it to a room in the Home app. Apple says that's when an [Apple TV becomes a home hub](https://support.apple.com/en-us/102557).

### How can I tell if a stranger's device has joined my Wi-Fi?

Check the connected devices list in your router’s app. Match entries against the phones, TVs, speakers and smart devices in your home. If you still see an unfamiliar entry, ask the router manufacturer or internet provider how to identify it.

### What should I do before selling or giving away a smart device?

Do a [factory reset](https://www.ncsc.gov.uk/guidance/smart-devices-in-the-home) first, so your personal data doesn't go with it.

## Useful resources

- [Apple: Set up a home hub](https://support.apple.com/en-us/102557) - which Apple devices can act as a hub and what Matter and Thread accessories need
- [Apple: Create scenes and automations](https://support.apple.com/en-us/102313) - how triggers, scenes and location sharing work in the Home app
- [Google: Nest thermostat energy savings](https://support.google.com/googlehome/answer/9249254?hl=en) - how Google calculates its different savings figures
- [NCSC: Smart devices in the home](https://www.ncsc.gov.uk/guidance/smart-devices-in-the-home) - step-by-step security settings for smart devices

## Sources

- [Apple Support: Set up a home hub](https://support.apple.com/en-us/102557)
- [Apple Support: Create scenes and automations in the Home app](https://support.apple.com/en-us/102313)
- [Google Nest Help: Energy savings with a Nest thermostat](https://support.google.com/googlehome/answer/9249254?hl=en)
- [Google Nest: Real savings](https://nest.com/thermostats/real-savings/)
- [NCSC: Smart devices in the home](https://www.ncsc.gov.uk/guidance/smart-devices-in-the-home)
- [NCSC: Smart devices law](https://www.ncsc.gov.uk/blog-post/smart-devices-law)
- [FTC home Wi-Fi security guidance](https://consumer.ftc.gov/articles/how-secure-your-home-wi-fi-network)
