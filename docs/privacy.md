# Privacy policy for the chino apps

This page covers the chino apps: the phone app for Android and iPhone, the Android TV app, the Samsung TV app, and chino on the web. Last changed: 30 December 2026.

## Who holds your data

Chino is an app for a media server that you, or someone else, runs. You type the server's address and sign in there.

- The person or organisation that runs that server holds your account, your watch progress, your lists and the reports you send. Ask them how long they keep it.
- The publisher of the apps runs no service that the apps talk to. The publisher receives none of your data.
- The apps have no content of their own. Everything you see comes from the server.

## What the app keeps on your device

- The server's address, your settings, and each signed-in account: its name, its email address and its sign-in tokens.
- Android TV encrypts the tokens. The phone apps, the Samsung TV app and the web app keep them in the app's or browser's own storage, without encryption of their own.
- Android phone: downloads you start (kept until you delete them or sign out), and a cache of short previews.
- Android TV: a cache of short previews and of subtitles.
- Web: your settings, the series you were watching, and a cache of pictures, in the browser.
- Phone (Android), Android TV and Samsung TV: a crash record, until it is sent with the next start.
- An id the app makes for itself when you first play something. It tells your server which of your devices plays, and is sent nowhere else.
- The Android apps turn device backup off.

## What the app sends, and to whom

| To | What | Which apps |
|---|---|---|
| Your server | Sign-in checks, what you browse and search for, your watch progress, watched marks, likes, lists, settings, and the request to delete your account | all |
| Your server's list of what plays | For each title you play and each visit to Zap: the title, this device's name and kind, the app and its id from the list above, the quality, the position, and when it began and ended. The server keeps it while the title plays and for 24 hours after. Its administrators can read it | all, in versions released after 29 December 2026; downloads are not in it |
| The sign-in service your server names | Sign-in and renewal of your sign-in | all |
| Your server's event log | Events about what you do: screens opened, playback start, stop and errors, Zap use. Each carries your account's id. The phone and Android TV apps add the device's model, maker, system version and app version | phone, Android TV, web (playback events only); the Samsung TV app sends none |

The apps have no switch for these events. The operator of your server can read them.

## Other services

- **Google Cast, Android phone app only.** When you press Cast, the phone gives your TV's Google player the address of the video on your server, with a temporary pass, and the title, pictures and subtitle addresses. The TV loads the video from your server. Google's Cast software, part of Google Play services, finds the TV and runs the session under Google's terms; this page does not cover that. If you never press Cast, none of it happens. The iPhone app has no Cast.
- **Trailer links.** A trailer that exists only online opens outside the app, in the YouTube app or a browser, when you choose it. That service sees what you open.

The apps contain no advertising, analytics or crash-reporting service, and no push service.

## Error reports

An error nobody caught, or a playback that gave up, files a report by itself: at most 3 for each run of the app. You can also send one from settings.

- A report goes to your server, which passes it to the issue tracker its operator chose. It goes nowhere else.
- It holds the device model and system version where the app reads them, the app version, where in the app it happened, and technical text about the error. The server adds your username.
- Phone and web: your own words. TV: a category you pick. Phone and web: a screenshot, which you can leave out.
- The Android phone app's automatic report of a playback failure includes a screenshot of the app's screen. There is no question first.
- The apps have no switch for automatic reports.
- Ask the operator whether reports are removed when an account is deleted.

## Children

The apps do not ask your age and have no content of their own. What an account can see is decided on the server. Ask the operator about limits for children.

## Delete your data

- **Delete account.** Every app has Delete Account, in its settings or on the page of your account. It asks your server to delete the account and what the server keeps of it: progress, lists, likes, history, its list of what plays and sign-in. When the server confirms, the app removes the account from the device. The server can refuse, for example for its last administrator, or can offer no deletion. Then ask its operator.
- **Sign out or remove the account.** This removes the sign-in from this device. On the phone it also deletes that account's downloads. It does not delete anything on the server.
- **Clear the app's data** in your device's settings, or uninstall the app, to remove everything the app keeps on the device. On the web, clear the site's data in the browser.
- Everything on the server is the operator's to delete.

## Changes to this page

A change is published here with a new date at the top.

## Contact

- Questions about this page or about the apps: write to the developer contact on the app's page in the store you got it from, or open an issue at https://github.com/zaentrum/zaentrum/issues. An issue is public: put no personal data in it.
- For your account and your data, ask the operator of your server. The publisher of the apps holds none of it.
