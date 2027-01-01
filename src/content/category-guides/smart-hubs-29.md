A hub connects devices that cannot join your Wi-Fi by themselves, such as Zigbee and Z-Wave sensors, and lets them trigger each other. You may not need one: many Wi-Fi plugs, bulbs and cameras work with only their own app. A hub starts to make sense when you add battery sensors, or want devices from several brands in the same routine.

## How to choose a hub

- **List your devices, then match the radios.** Look for Zigbee, Z-Wave, Thread or Matter on each box. A hub without the right radio cannot talk to the device, whatever the app promises.
- **Check whether it is open or for one brand.** The Hue, Lutron and Tapo hubs here are built around their own ranges. Others, such as the Aeotec and Hubitat, accept many brands.
- **Compare device limits.** The Philips Hue Bridge lists up to 50 lights and accessories, the Tapo hub 64 devices and the Lutron hub 75.
- **Ask what works without the internet.** Some hubs run routines at home and others depend on a cloud service. For alarms and lights, prefer local.
- **See how it connects.** The Hue Bridge [plugs into your router by cable](https://www.philips-hue.com/en-us/explore-hue/faq/controls/how-to-connect-hue-bridge-to-wifi). Others use Wi-Fi and can sit closer to your sensors.

## The main types

| Type | Works with | Effort | Suits |
|---|---|---|---|
| One-brand bridge | That brand's devices | Low | A home built around one system |
| Multi-brand hub | Zigbee, Z-Wave, Matter or Thread, depending on the model | Medium | Mixed devices and longer routines |
| DIY controller or USB dongle | Whatever your software supports | High | People happy to set up Home Assistant |

## Limits and running costs

Matter does not replace every hub. The group behind it says Matter-only devices need [an internet-connected controller at home](https://csa-iot.org/all-solutions/matter/matter-faq/) before you can control them while you are away. Matter devices that use Thread also need a [Thread border router](https://support.google.com/googlehome/answer/12391458?hl=en), which some hubs include.

A hub needs power, so routines stop in an outage unless it has a backup supply. Check for subscriptions: Hubitat's listing, for example, says its core features do not require one. Some DIY controllers need a separate USB radio for Zigbee, Z-Wave or Thread.

## Read next

- [How to start with home automation](/articles/get-started-with-home-automation)
- [Getting devices to work in one app](/articles/security-integration-tips)
- [Wi-Fi or wired?](/articles/wifi-vs-wired-automation)
