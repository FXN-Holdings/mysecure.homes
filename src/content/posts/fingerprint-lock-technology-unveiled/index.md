---
title: "How Fingerprint Smart Locks Work: Matching, Storage, Spoofing and Fixes"
seo:
  title: "How Fingerprint Smart Locks Work: Storage, Spoofing, Fixes"
  description: "How fingerprint smart locks match your finger, where prints are stored, whether fakes can fool them, and what to do in rain or when the batteries die."
  canonical: "https://mysecure.homes/articles/fingerprint-lock-technology-unveiled"
excerpt: "A fingerprint lock compares a new scan with your enrolled data and decides if it's close enough. Here's how storage, spoofing, failed attempts, rain and dead batteries work."
category: "Indoor Security"
date: 2024-06-21
author:
  name: "Kritin Curtis"
  role: "Editor"
tags: []
cover:
  src: "./cover.jpg"
  heading: true
  social: "./social.jpg"
  alt: "A eufy C220 smart lock, a Wyze Auto-Lock Bolt v2 and a Philips fingerprint lock on a bright tangerine background"
  creditName: "mysecure.homes"
  creditUrl: "https://mysecure.homes/articles/fingerprint-lock-technology-unveiled"
trending: false
draft: false
---

A fingerprint smart lock works like other biometric systems. It compares a new scan of your finger with the data stored when you enrolled, then decides whether the two are [close enough to be the same person](https://www.ncsc.gov.uk/collection/device-security-guidance/policies-and-settings/using-biometrics). It doesn't need an exact match. The NCSC says phones and computers normally store samples in a form that can't be reversed.

**Quick check before you buy**

- **Your door gets a lot of rain:** at least one brand says fingerprint reading [may fail on rainy days](https://service.eufy.com/article-description/Fingerprint-Recognition-on-eufy-Smart-Lock-Not-Working), so you'll be using a code or the app then.
- **You want to know where your prints go:** look for a maker that says the data is [stored on the lock, not in the cloud](https://service.eufy.com/article-description/Are-eufy-smart-locks-safe).
- **A big household or lots of guests:** look at the published limits. One model holds [up to 50 fingerprints and 50 access codes](https://www.wyze.com/products/wyze-lock-bolt-v2).
- **You expect a scanner to be impossible to fool:** the UK's National Cyber Security Centre (NCSC) says biometric systems [still have vulnerabilities](https://www.ncsc.gov.uk/collection/biometrics/how-biometrics-are-attacked).

If you're still comparing models, our [best biometric door locks](/articles/best-biometric-door-locks) roundup and the [fingerprint vs facial recognition comparison](/articles/smart-locks-fingerprint-vs-facial) cover the choice in more detail.

## How does a fingerprint lock read and match your finger?

The NCSC explains it in its guidance on biometrics for phones and computers. The data captured when you sign in is [compared to the enrolled data stored on the device](https://www.ncsc.gov.uk/collection/device-security-guidance/policies-and-settings/using-biometrics). The system then judges whether the two are similar enough. That's a judgment call, not a pixel-for-pixel check.

Some locks also change what they store as you use them. Wyze says its Lock Bolt v2 [records pressure, angle and tiny skin shifts with every unlock](https://www.wyze.com/products/wyze-lock-bolt-v2) and refines its model each time. Treat that as the maker's description of its own product.

## Is an image of your fingerprint stored?

According to the NCSC's guidance for phones and computers, stored samples are normally held so that they [can't be reversed to reproduce the original fingerprint](https://www.ncsc.gov.uk/collection/device-security-guidance/policies-and-settings/using-biometrics). That guidance wasn't written about door locks. It also describes common practice, so it doesn't tell you how any single lock works.

Check the manufacturer's privacy or security page for the model you're looking at.

## Where is your fingerprint data stored, and is it encrypted?

This depends on the brand, so read the support pages. Two examples:

- Eufy says its smart locks store fingerprint and passcode data [locally rather than in the cloud](https://service.eufy.com/article-description/Are-eufy-smart-locks-safe). It says an AES128 encryption chip protects the fingerprint and in-app data.
- Wyze says the Lock Bolt v2 is [encrypted so no one, including Wyze, can figure out your code and fingerprint data](https://www.wyze.com/products/wyze-lock-bolt-v2).

These claims come from the companies. Nobody independent has checked them for this article. If you're unsure where a lock keeps your prints, ask the maker before you enrol anyone.

::product:eufy-smart-lock-c220-fingerprint-deadbolt::

## How many fingerprints and users can you add?

Limits vary by model. Wyze lists the Lock Bolt v2 at [up to 50 total fingerprints and up to 50 access codes](https://www.wyze.com/products/wyze-lock-bolt-v2). It suggests fingerprints for frequent users and codes for family and guests.

::product:wyze-auto-lock-bolt-v2-fingerprint-smart-deadbolt::

The fingerprint limit is "total" fingerprints, so it isn't a count of people. If every person enrols two fingers, 50 slots covers 25 people (50 ÷ 2).

## Can someone fool it with a fake fingerprint?

It's possible. The NCSC calls this a presentation attack. An impostor uses [an artefact of some kind to mimic someone enrolled in the system](https://www.ncsc.gov.uk/collection/biometrics/how-biometrics-are-attacked). If someone captures an enrolled person's fingerprint, the NCSC says it could be used to make a matching fake.

The defence is liveness checking. In its phone and computer guidance, the NCSC says modern devices [usually include "liveness" checks](https://www.ncsc.gov.uk/collection/device-security-guidance/policies-and-settings/using-biometrics) to stop this kind of attack. That guidance wasn't written about door locks. Before you buy, check whether the maker says its lock has liveness or anti-spoofing detection.

The NCSC's overall view is blunt. Biometric systems have vulnerabilities, the industry is working on them, and [vulnerabilities remain](https://www.ncsc.gov.uk/collection/biometrics/how-biometrics-are-attacked).

## What happens after repeated failed attempts?

On phones and computers, the NCSC says only [a small number of biometric attempts are allowed](https://www.ncsc.gov.uk/collection/device-security-guidance/policies-and-settings/using-biometrics) before you have to enter a PIN or password. That limits brute-force guessing. Door locks handle failures their own way, so check the manual for your model.

Wyze describes its approach. If someone keeps entering the wrong code or tries to force the bolt, the Lock Bolt v2 [sounds a built-in alarm and can alert you in the app](https://www.wyze.com/products/wyze-lock-bolt-v2).

Your fallback code matters as much as the scanner. The NCSC notes that when a biometric system fails, people get sent to the backup method. That backup should be [no less secure than the biometric system](https://www.ncsc.gov.uk/collection/biometrics/how-biometrics-are-attacked). A PIN like 1234 undoes the work of a good fingerprint reader.

## Why won't the lock recognise my finger?

Work through these in order:

1. **Clean and dry your finger.** Eufy says the sensor may not work properly [if your hand is wet, moist or dirty](https://service.eufy.com/article-description/Fingerprint-Recognition-on-eufy-Smart-Lock-Not-Working).
2. **Wipe the scanner.** Check it for liquid or dirt and [clean it with a dry cloth](https://service.eufy.com/article-description/Fingerprint-Recognition-on-eufy-Smart-Lock-Not-Working).
3. **Check the batteries.** The fingerprint scanner [fails when the lock's power goes out](https://service.eufy.com/article-description/Fingerprint-Recognition-on-eufy-Smart-Lock-Not-Working).
4. **Check the weather.** On eufy locks, rain can stop fingerprint reading on purpose (more on that below).

If you're setting up a new lock, our [smart lock installation guide](/articles/easy-smart-lock-installation) covers the fitting steps.

## Does it work in rain or when the batteries die?

**Rain:** Eufy says fingerprint recognition [may fail on rainy days](https://service.eufy.com/article-description/Fingerprint-Recognition-on-eufy-Smart-Lock-Not-Working). It's deliberate. Raindrops can keep setting off the sensor and drain too much power. You can still use the password, the eufy app, or the key.

**Dead batteries:** the scanner stops working when the power goes out. Wyze's Lock Bolt v2 has an emergency port. If the batteries fully die while you're outside, you [connect a USB-C power bank, power the lock for a moment, and enter your code](https://www.wyze.com/products/wyze-lock-bolt-v2). Keep a small power bank in your bag or car if your lock works this way.

**Backup methods:** Wyze lists [five ways to unlock](https://www.wyze.com/products/wyze-lock-bolt-v2) its lock:

- fingerprint
- PIN code on the touchscreen
- the Wyze app
- Alexa or Google Assistant
- the included physical key

Before you buy, check that any lock you're looking at has at least one backup that doesn't need power, like a key.

::product:philips-fingerprint-door-lock-with-keys-biometric-entry::

## Frequently Asked Questions

### Are the accuracy figures on the box reliable?

Use them as a rough guide. The NCSC says manufacturer performance figures are [usually based on optimal testing conditions](https://www.ncsc.gov.uk/collection/device-security-guidance/policies-and-settings/using-biometrics) and may not hold up in real-world use.

### Should I give guests a fingerprint or a code?

Wyze suggests [codes for family and guests and fingerprints for frequent users](https://www.wyze.com/products/wyze-lock-bolt-v2). Follow the NCSC's point about fallbacks and avoid guessable codes.

### Can I unlock with a voice assistant?

Some locks support it. The Wyze Lock Bolt v2 lists [Alexa and Google Assistant](https://www.wyze.com/products/wyze-lock-bolt-v2) among its unlock methods. Check your model's compatibility list.

### Is a fingerprint lock safer than a key?

It's different, but not immune to attack. The NCSC says biometric systems, [like all security systems, have vulnerabilities](https://www.ncsc.gov.uk/collection/biometrics/how-biometrics-are-attacked). For more on how biometric locks compare, see our [biometric door locks guide](/articles/biometric-door-locks-guide).

## Useful resources

- [NCSC: Using biometrics](https://www.ncsc.gov.uk/collection/device-security-guidance/policies-and-settings/using-biometrics) - how biometric matching, storage and liveness checks work on devices
- [NCSC: How biometrics are attacked](https://www.ncsc.gov.uk/collection/biometrics/how-biometrics-are-attacked) - presentation attacks and why fallback methods need to be secure
- [eufy: Fingerprint recognition not working](https://service.eufy.com/article-description/Fingerprint-Recognition-on-eufy-Smart-Lock-Not-Working) - troubleshooting for dirty sensors, power loss and rain
- [Wyze Lock Bolt v2](https://www.wyze.com/products/wyze-lock-bolt-v2) - storage limits, unlock methods and the emergency USB-C port

## Sources

- [NCSC: How biometrics are attacked](https://www.ncsc.gov.uk/collection/biometrics/how-biometrics-are-attacked)
- [NCSC: Using biometrics](https://www.ncsc.gov.uk/collection/device-security-guidance/policies-and-settings/using-biometrics)
- [eufy: Are eufy smart locks safe?](https://service.eufy.com/article-description/Are-eufy-smart-locks-safe)
- [eufy: Fingerprint recognition on eufy Smart Lock not working](https://service.eufy.com/article-description/Fingerprint-Recognition-on-eufy-Smart-Lock-Not-Working)
- [Wyze Lock Bolt v2](https://www.wyze.com/products/wyze-lock-bolt-v2)
