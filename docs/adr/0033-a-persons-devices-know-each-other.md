# ADR-0033: What plays on one of a person's devices shows on all of them, and the server carries it between those on which chino is open

**Status:** Accepted · 2026-12-29, by the owner, with the recommendations: only the devices of one's own account, several may play at once, and the bar stays with the title watched last where nothing plays · builds on the play sessions of [ADR-0018](./0018-people-rights-and-safety.md) and leaves [ADR-0022](./0022-casting-starts-the-tv-app.md) as it is · of changes 14.C11 to 14.C29 of [chapter 14](../../spec/chino/casting.md#148-changes), the server's 14.C11 and 14.C12 and the apps' 14.C14, 14.C16, 14.C18 and 14.C19 are built, in no release yet; the others aren't.

## Context

A person watches on the TV and has the phone in the hand. The phone knows nothing of it. Only what the phone itself sent to the TV by Google Cast is in a bar on the phone; a title begun with the TV's own remote is not, nor is one on a Samsung TV, in a browser or on a tablet. To go on in the kitchen, the person stops the TV, opens the title again and hopes that the place was saved.

- chino-api keeps a play session for every stream since change P.C7: who plays what, on which device, in which state and where. The apps open them with P.C9. So the server knows what plays; it tells nobody but an admin.
- A beat comes every 30 seconds. That is enough to know that a stream is alive, and too slow for a remote.
- chino-api has a stream of events, for changes of the catalog. It reaches every app that asks, without naming a person, and carries events from other services only where Kafka is set up.
- chino-api can run as several instances. A phone's request and the TV's connection may end at different ones.
- ADR-0022 ruled out a list of screens kept by the server as the way to **start** a TV: it needs the app to be open in front, which is the case people least expect to be necessary. It left the list possible later, “never first”.

## Decision

1. **The server tells a person's devices of each other.** Each app on which chino is in front, or plays, holds one connection to chino-api. Over it the server sends which others are there and what each plays, and what another device asks of this one. This is right here for the reason it was wrong there: the devices are open already. It needs no home network, works from a Samsung TV and a browser, and the server has the facts.
2. **A closed app is started by a cast, as ADR-0022 says.** Nothing in this record starts an app, wakes a TV or keeps a connection for an app that is closed.
3. **Only one's own account.** A device sees and asks the devices of the account that is open on it, and no others. The server checks each ask against that. A device can leave itself out.
4. **A closed list of asks.** Play, pause, seek, 10 seconds back and forward, skip, previous and next episode, audio, subtitles, volume, stop, and start this title from here. The server refuses anything else. What can't be delivered within 3 seconds is dropped, so nothing happens on a TV long after somebody pressed.
5. **The device that plays says what is true.** A remote shows what the playing device reports, never what it asked for. So several remotes agree, and the last press wins.
6. **A stream is moved with the new device ready first.** The old one stops only when the new one has the title loaded. If it can't, the old one plays on. It is one stream for the limit, one viewing and one place.
7. **Between instances through the database.** PostgreSQL's `LISTEN` and `NOTIFY`, with the beat's own transaction. No Kafka, no further service.
8. **Nothing over time.** A device's row lives while the device is there; an ask is in no table.
9. **One design in every app, chino's own**, for a cast too. Google's cast button and its chooser stay Google's, because its terms ask for that: the devices it finds are not in chino's list.

## Consequences

- What begins on a TV is on the phone within 2 seconds, on every kind of TV chino runs on, and a pause within 1.
- An app opens one connection where the web has one today and the others none. For 20 people with 3 devices each open at once, that is about 60 idle requests, and one database connection an instance.
- The players send more beats: one at every change. Each stays one small write.
- An installation whose database is behind a pooler that shares connections by transaction needs a direct address for listening. Without one the server finds that out at its start and the apps show none of this.
- The server carries what one device asks of another. A stolen sign-in could already watch and end streams as the person; it can now also start a title on that person's open TV.
- On a phone in a pocket: Android shows the controls on the lock screen once the person has used the phone as the remote. An iPhone shows nothing, because iOS gives its lock screen's controls to an app that plays sound itself ([Apple](https://developer.apple.com/videos/play/wwdc2022/110338/)) and ends an app's connection in the background ([Apple's rule 2.5.4](https://developer.apple.com/app-store/review/guidelines/)).
- Two lists on the phone, chino's and Google's. A TV that has chino open and Google Cast built in is in both.

What it rules out:

- **One list with the TVs Google Cast finds in it.** Google's design rules say its devices always stand under its own dialog ([cast button](https://developers.google.com/cast/docs/design_checklist/cast-button)), and its terms ask apps to follow them ([terms](https://developers.google.com/cast/docs/terms)).
- **The apps finding each other on the home network.** A browser can't listen for it, and the phone may not be at home.
- **Asking the server every second** in place of a connection. 60 apps would send 60 requests a second to learn that nothing happened, and a pause would still be up to a second late.
- **WebSockets.** What goes up is rare and fits a request with an answer; what comes down is a stream of events chino-api and its apps know already. A second kind of connection would need its own way through every proxy.
- **Kafka between the instances.** It is not on every installation, and this has to work on the smallest.
- **Keeping an ask until the device is back.** A TV would start or pause by itself, minutes later.
- **Somebody else of the household as the remote.** It needs a yes from the one who watches, and is for later.

## To prove first

- That an app's connection stays open for hours on the oldest Samsung TV the app supports, in a browser and through the proxies of a real installation, and comes back by itself when one of them ends it.
- That a pause on the phone is on the TV within 1 second with two instances of chino-api, the connections at different ones.
- That Android TV and the Samsung TV load a title paused, ready to go on, while another device plays the same title.
