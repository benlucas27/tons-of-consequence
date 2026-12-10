# App Store listing: drafts for Ben to approve (21 Oct 2026)

Everything below is a draft. Nothing is submitted until Ben says so. Australian spelling. "ToC" always capital T, lowercase o, capital C.

## Basics
- **App name:** Tons of Consequence (30 characters max; this is 20)
- **Subtitle (30 max):** Every Test hundred, ranked   (28)
- **Bundle ID:** com.tonsofconsequence.app   **SKU:** tons-of-consequence-ios
- **Primary category:** Sports   **Secondary:** Entertainment
- **Price:** Free   **Support URL:** https://tonsofconsequence.com/connect (or the home page)   **Marketing URL:** https://tonsofconsequence.com
- **Privacy policy URL:** https://tonsofconsequence.com/privacy (needs the app paragraph below added first)
- **Support email:** ben@haveaplan.xyz
- **Age rating:** 4+ (no objectionable content; no gambling, no user-generated content, no web browsing inside the app other than links to sources)
- **Copyright:** 2026 Ben Lucas

## Promotional text (170 max, can be changed any time)
Every Test hundred ever scored, ranked your way. Which ones were tons of consequence? New ToCs land as the summer's Tests are played.

## Description (4000 max)
Not every Test hundred is created equal.

Tons of Consequence ranks every Test century ever scored, and tells you which ones were tons of consequence: the side needed the hundred, and it helped them win the match or avoid losing it. There are good tons, but not every ton is a ToC.

RANK THEM YOUR WAY
Every innings gets a Greatness score from six criteria: Match Impact, Clutchness, Narrative, Conditions & Opposition, Historical Weight and Perceived Greatness. Put them in the order you care about, or start from a ready-made point of view: Purist, Analyst, Patriot or Romantic. Watch the rankings reshuffle.

THE ToC LEADERBOARD
Search any batter with a Test hundred and see how many of their hundreds were ToCs, with the reason for every one and a plain note when one can't be measured yet. Sort by most ToCs, highest share, best single innings or team win rate.

COMPARE
Put any two innings head to head, criterion by criterion, and see whether the verdict holds under every point of view. Or compare whole careers: The Big Four, The Openers, Ashes Heroes and more.

ASK THE RANKINGS
Type a question: "Best centuries by India since 2010", "Lara 153 vs Stokes 135", "Matt Renshaw's 190".

MORE
The Pub Test works out how you rank a hundred in eight questions. Women's Tests have their own ToCs. Hello Cricket collects the moments the Hello Sport hosts talk tons, with timestamps. Every verdict shows its sources and how firm the evidence is.

SHARE AND GET ALERTS
Share any innings or leaderboard as an image. Switch on alerts and get a notification when a new ToC is added.

WORKS OFFLINE
The whole database is on your phone, and updates itself when you're online.

An independent project, not affiliated with any cricket board. The scores and verdicts are opinion, with the facts and sources shown.

## Keywords (100 characters max, comma separated, no spaces)
cricket,test cricket,centuries,hundreds,tons,ashes,batting,rankings,bradman,smith,root,hello sport

(98 characters. Do not repeat words from the name/subtitle: Apple already indexes those.)

## What's new in 1.1.0 (paste into App Store Connect > the 1.1.0 version > What's New)
A fresh look that matches tonsofconsequence.com, with a proper header and sharper rankings. Now works on iPad, with the list and the innings side by side.

If live alerts are switched on before release (see docs/LIVE-ALERTS.md), add: "New: live alerts during Australia's home Test series. Choose wickets, milestones, team totals and partnerships under More."
Leave that line out if the server side is not on yet: the switches would do nothing.
For Apple's reviewer (App Review notes): live Test alerts are opt-in under More, use the same standard iOS notification permission, and need no sign-in.

## What's new in the next version (draft)
Use the alerts line only once alerts have arrived on a phone during a real Test.

"New: live alerts during Australia's home Test series. Turn them on under More and choose wickets, milestones, team totals, partnerships and results. They show on your Apple Watch too."

## What's new (first version)
First release: every Test hundred ranked, the ToC leaderboard, compare, ask the rankings, the Pub Test, women's Tests and alerts.

## Screenshots plan (6.9-inch iPhone is required; Apple scales it down for the smaller sizes)
Take these on Ben's iPhone from the TestFlight build (a plain phone screenshot is fine; later we can add headline text).
1. Rankings (default weighting, top of the list with a ToC mark)
2. An innings page with the verdict stamp (Bradman 334 or Lara 153*)
3. ToCs leaderboard (Bradman 14 of 29)
4. Compare two innings (Lara 153* vs Stokes 135*)
5. Ask the rankings with an answer
6. Batter page showing "Not measured" reasons, or the share image preview

## App Review notes (private, for Apple's reviewer)
No sign-in is needed. The app has native rankings, search, compare, offline data, share and push notifications. The data is public cricket records plus the author's own opinion, with sources shown. Push notifications are on by default once the reader allows them in the standard iOS prompt shown on first launch (from version 1.0.1); they can be switched off under More or in iOS Settings. Contact: ben@haveaplan.xyz.

## App Privacy answers (App Store Connect > App Privacy)
- **Do you or your third-party partners collect data from this app?** Yes (push notifications through OneSignal, only if the reader allows notifications in the iOS prompt).
- **Data type: Identifiers > Device ID** (the push token). Used for: **App Functionality**. Linked to the user's identity: **No**. Used for tracking: **No**.
- **Nothing else collected:** no contact info, no location, no usage analytics inside the app, no purchases, no diagnostics.
- **Tracking (ATT):** none, so no tracking permission prompt.
- Weighting choice is saved on the phone only.
- Check at submission time against OneSignal's own "Apple privacy" guidance, since the SDK may also collect country, language and IP for delivery.

## Privacy page: paragraph to add on the website before release (Ben's OK needed, it is live text)
> **In the iPhone app.** The app has no accounts. It keeps the whole database and your chosen weighting on your phone. If you allow notifications when the app first asks, we use OneSignal to send New ToC alerts: it receives an anonymous device code (a push token) and basic device details such as your country and language, only to deliver the notification. Switch the alerts off under More, or in iOS Settings, and it stops. We don't use the app to track you, and we don't show ads. Share images are made on our server when you ask for one.
