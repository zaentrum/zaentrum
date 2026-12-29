# ADR-0022: A cast starts chino on the TV, through the TV's own system, and plays as the person who sent it

**Status:** Accepted · 2026-11-15 by the owner, with the recommendations of the changes that rest on it. What the section To prove first names is shown before the changes that depend on it are built. Extended on 2026-12-14: decisions 7 and 8 (the request a sender sends, and the server it names) and the section Registering, which come with changes 14.C6, back to proposed, and 14.C7; where the receiver page is served is open, change 14.C10, proposed. As of 22 December 2026, by the rows of [chapter 14](../../spec/chino/casting.md#148-changes): built is 14.C5 (the cast pass); approved and not built are 14.C4 and 14.C7 to 14.C9; proposed are 14.C6 and 14.C10. [ADR-0033](./0033-a-persons-devices-know-each-other.md), proposed, adds the devices on which chino is open already and changes nothing here.

## Context

People expect to pick a title on the phone and have it play on the TV: the TV is on, nothing is open on it, and the title starts in the product's own TV app, as the person who picked it. Today chino cannot do that.

- Only the Android phone app casts. It uses Google Cast and sends the title to Google's default receiver, a page of Google's that plays a stream and draws text subtitles alone. The iOS app sends a title to a screen with AirPlay, from the player. The web does not cast.
- The TV apps take nothing from another device. The Android TV app has no cast library and no media session; the Samsung TV app has background support switched off and no second-screen library. No app and no service announces itself on the home network.
- A TV app is signed in to with a code shown on the TV and typed on another device. It then plays for that account until somebody signs out.
- chino-api gives a signed-in app a stream pass (`POST /api/v1/me/stream-token`): a value bound to the person, good for 6 hours, accepted on the media, artwork and playback-event routes alone. The phone puts it into the stream's address for the receiver. It opens the person's media; it does not let another device read a title's details or write the person's position.
- The server keeps no list of the screens that are on.

So a title cast from the phone plays on Google's page, not in chino: the picture is not fitted, subtitles made of pictures are missing, and a styled subtitle loses its styles ([chapter 14](../../spec/chino/casting.md), change 14.C4).

## Decision

1. **The TV's own system starts the app.** On Android TV and Google TV, the TV app is a receiver of Google Cast for the product's own Cast application. A sender asks the TV for that application; the TV's system starts the app when it is installed and loads the product's receiver page when it is not. The TV has to be on and on the same network as the sender. The app need not be open, and nobody need be signed in on it. Nothing of the platform has to find the TV: the system's own discovery does.
2. **One Cast application, two receivers.** The product registers one Cast application with Google. Its receiver page is the fallback for every Google Cast device without the app, and draws subtitles as the apps do (change 14.C4). The Android TV app is linked to the same application by its package name. A sender does not need to know which of the two answers. One application has one receiver address and the product runs on many servers, so the page cannot be served by each server; change 14.C10 recommends one static page published with the project, which takes the server's address from the request as the TV app does ([chapter 14](../../spec/chino/casting.md), section 14.6.3).
3. **The TV plays as the person who sent the title, for that cast only.** The sender asks chino-api for a cast pass for the title: a value that can be used once, within 60 seconds. It hands the pass to the TV in the load request of decision 7. The TV app gives the pass to the chino-api the request names (decision 8) and gets a session of the sender's for that title alone: its details and tracks, its streams, the resume point, writing the position back, and the playback events. The sender's age-rating cap holds. The session ends when casting stops, and after 6 hours at most.
4. **A cast signs nobody in.** The TV app keeps the session in memory. It adds no account to the TV, shows nothing else of the sender's, and when casting stops it shows what it showed before: the screen of whoever is signed in on the TV, or its sign-in screen. A sender who wants the TV to stay signed in signs in on the TV, with a code, as today.
5. **Every sender the system offers.** The Android phone app first. The iOS app gets the cast button beside AirPlay, and the web gets it in the browsers that have Google Cast built in; both hand over a cast pass the same way.
6. **Samsung TVs are not started from the phone in this step.** Samsung TVs have no Google Cast. Samsung offers a second-screen mechanism of its own that can start a TV app from a phone; its documentation says several of its features have ended. A trial on a real TV comes before any promise.
7. **One request, in the load.** Every sender, the Android app, the iOS app and the web, sends the same request, and both receivers read it. It travels in Google Cast's load request, not in the launch, because a cast pass is for one title and every title loaded brings its own. It holds the title's id as the server gives it, the cast pass, the address of the server the sender talks to, the sending device's name as the device names itself, and the request's version. No stream's address travels, and nothing carries the person's stream pass. A receiver refuses a version it does not know, and a request that lacks a value, and answers the load with an error and a reason the sender shows; a refusal by the server carries the server's reason. Section 14.6.1 of [chapter 14](../../spec/chino/casting.md) names each value's place in the load request, the one table every app tests against.
8. **The request names the server.** The TV app uses that server for the cast alone: its own setup, and whoever is signed in on it, stay untouched, and a TV set up for another server, or for none, plays the cast. It accepts an address its own setup would accept. It sends that server the cast pass and then the session, and nothing else: never the sign-in or the stream pass of whoever is signed in on the TV. The name the line on the TV shows is the one in the request, because Google Cast gives a receiver an id for each sender and no name.

## Consequences

- A title sent from the phone plays in chino's own player on the TV: the picture fitted, every subtitle, the remote working as in the app.
- The household needs nothing but the TV app from the store. Nothing is paired and nothing is typed.
- The sender's account never rests on a shared TV, so a guest can cast without leaving a sign-in behind, and a child's cap goes where the child casts.
- The product needs a Cast application registered with Google, once, by whoever publishes the apps, and the Android TV app has to come from Google Play or run on a device registered for testing: Google's system starts no other. The section Registering says what that takes.
- Whoever publishes the apps under a name of their own registers their own Cast application and receiver page.
- What a cast to the TV app does not protect against: a device on the home network can ask the TV to play from any server, as with every cast. The TV then plays what that server sends; it reaches nothing of whoever is signed in on it.
- chino-api gets a second kind of pass. It is narrower than a sign-in and wider than the stream pass: one title, one use, one device.

What it rules out:

- **A list of screens kept by the server**, with the TV apps holding a connection open and the phone choosing from the list. It needs the TV app to be open in front, which is the case people least expect to be necessary; and it adds a relay, across the server's instances, that the TV's system already is. It stays possible later as a help for TVs without a system of their own, never first.
- **The apps announcing themselves on the home network** by a protocol of the product's own. A browser cannot listen for it, each TV system needs its own, and none can start an app that is closed.
- **Signing the sender in on the TV by a cast.** A shared TV would collect accounts nobody meant to leave there, and the rating cap of the next person to pick up the remote would be the sender's.
- **Handing the TV the phone's own sign-in.** The TV would hold everything the phone may do, for as long as the phone's sign-in lasts.

## Registering

What Google's documentation asks of a Cast application with an Android TV app ([registration](https://developers.google.com/cast/docs/registration), [Android TV receiver](https://developers.google.com/cast/docs/android_tv_receiver/core_features)):

- An account for Google's Cast developer console, for a registration fee paid once.
- The receiver page's address, for a custom receiver. It can be changed later; while the application is in development it may be http, and once the application is published it has to be https.
- The Android TV app's package name, added to the application.
- Until the application is published, it works only on devices registered by their Cast serial number; on Android TV that is the device's software Cast serial number, which a factory reset changes. A device is ready about fifteen minutes after it is registered, and after a restart.
- Without a registered device, the TV's system starts only a TV app installed from Google Play.
- A sender asks for the Android TV app by setting the launch option that says it can talk to one, “Android receiver compatible” (`androidReceiverCompatible`).

## To prove first

- The proof needs the request of decision 7, so the request is the first thing built in the phone app and in the TV app, behind a build value that is empty by default; an empty value keeps today's casting.
- On a real Android TV with the app installed from Google Play's test track: a sender asks for the product's Cast application, the system starts the app, the app receives the value the sender handed over, and a sender on a TV without the app gets the receiver page. Google's documentation describes each step; none has been tried with chino.
- That the app, started this way while another account is signed in on the TV, can play and return without touching that account's state.
- If the system does not start the app in a case people meet often, such as a TV in standby, the changes stay as they are and the chapter says so under States; the receiver page remains the fallback.
- For Samsung TVs: a trial of the second-screen mechanism on a real TV decides whether a change is proposed at all.
