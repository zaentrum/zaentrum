# ADR-0016: At home the platform is reached over plain http at a home address, and plain http is used nowhere else

**Status:** Accepted · 2026-11-15 by the owner, with the recommendations of the changes that rest on it. What the section To prove first names is shown before the changes that depend on it are built. As of 22 December 2026, by the rows of [Reaching it at home](../../spec/platform/home.md#changes) and of [Getting started](../../spec/chino/start.md): built are N.C3 to N.C5 (the web apps on plain http); approved and not built are N.C1, N.C2, N.C6 to N.C14, 3.C14 and 3.C15.

## Context

A household installs zaentrum on one machine and wants its phones and TVs to use it the same evening. It owns no domain name and no certificate. The quality this is measured by, “Someone who has not seen it installs it in an evening”, has the target of 30 minutes from the install command to a film on a TV at home, with no name or certificate of one's own. Today the household gets as far as the machine itself.

[ADR-0008](./0008-single-origin-deployment-profiles.md) decided the profiles a platform is reached by, and that one answer sets the routes and the issuer together. Its note says that its plain-http profiles, B1 (the machine's address), B2 (a public name for that address) and C (a `.local` name), cannot sign in from another device. This record says how B1 and C are made to work. Profiles A and D stay as they are built, and B2 is left out.

What is so today, read in the code at main ([the chapter](../../spec/platform/home.md#as-built) has each fact):

- **Kubernetes refuses the address.** The chart writes the platform's host as the host of its Ingress's rule, and Kubernetes refuses a rule whose host is an IP address ([its validation at 1.31.5](https://github.com/kubernetes/kubernetes/blob/v1.31.5/pkg/apis/networking/validation/validation.go)). Profile B1 could never be applied as ADR-0008 wrote it.
- **The web apps can't start a sign-in.** All three use a sign-in library that makes its check value with `crypto.subtle`, which a browser offers only on https and on `localhost` ([oidc-client-ts 3.5.0](https://github.com/authts/oidc-client-ts/blob/v3.5.0/src/utils/CryptoUtils.ts)). chino's player and zap also call `crypto.randomUUID()`, under the same limit.
- **The Android apps are refused by Android.** Their network security configuration forbids plain http for every host, and the phone app's sign-in library exchanges its code over https alone ([AppAuth 0.11.1](https://github.com/openid/AppAuth-Android/blob/0.11.1/library/java/net/openid/appauth/connectivity/DefaultConnectionBuilder.java)).
- **The iOS app** allows plain http to `localhost` alone, in its own code and in its transport security settings.
- **The identity provider is not the obstacle the documentation names.** The documentation says Keycloak marks its sign-in cookies `Secure` over plain http, so that only a `localhost` name signs in. Keycloak 26.0.7, the bundled version, does that for `localhost` names alone: by [its release notes](https://github.com/keycloak/keycloak/blob/26.0.7/docs/documentation/release_notes/topics/26_0_0.adoc) (“Removal of legacy cookies”) and [its source](https://github.com/keycloak/keycloak/blob/26.0.7/services/src/main/java/org/keycloak/utils/SecureContextResolver.java), any other plain-http address gets the cookies without `Secure`, with `SameSite=Lax`. The realm is imported with `sslRequired: external`, which accepts plain http from private addresses and refuses it from others ([source](https://github.com/keycloak/keycloak/blob/26.0.7/common/src/main/java/org/keycloak/common/enums/SslRequired.java)). The documentation's statement was read off the https demo and the `localhost` install. Neither reading was tried on a home address.
- **The one-machine install can't know or announce where it is.** Its container is on Docker's own network, sees no address of the machine, and an mDNS announcement from there doesn't reach the home network. Its host is set in two places that have to agree, and one of them is put back by the next apply. A changed host reaches the identity provider only at its next restart, which nothing causes.
- **portal-api writes https links** whatever the platform's scheme is.

The constraints:

- **Nothing the project runs.** The goal “Trust it” says anyone can count on the platform staying open. An install that needs a service of the project's to sign in can't.
- **Devices can't be set up.** The Android apps trust the certificate authorities their device ships with, a TV has no way to edit names, and a browser warns about a certificate it doesn't know.
- **One origin.** A sign-in is checked against the issuer's exact address (ADR-0008), so the platform has one origin, and a second one would have to be accepted by every service.
- **Browsers draw the same line.** The makers of Chrome have announced that from version 154 it asks before it opens a public site without https, and leaves private addresses out of that, because nobody can get a certificate for one ([HTTPS by default](https://security.googleblog.com/2025/10/https-by-default.html)).

## Decision

At home the platform is reached at one origin over plain http, at a home address. Plain http is used with a home address and with nothing else, and every part of the platform holds that line itself. The chapter [Reaching it at home](../../spec/platform/home.md) sets each part out.

1. **The home profile.** One origin, `http://` and a home address, port 80, everything under it by path. It is the default of the one-machine install, which finds the machine's address at its first start. A cluster install takes it by naming such an address as its host, and is never given it by default. Where the host is an address, the Ingress's rule names no host, because Kubernetes allows none.
2. **Home addresses.** A home address is a private IPv4 address (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), a link-local address, an IPv6 unique local address, a `.local` name, or this device. Nothing else is one: no public address, and no other name, also not one that leads to a private address. Each part checks the address it deals with: an app the server's and its sign-in's, a web app its own page's, the identity provider the address a request comes from, the one-machine install the address it is about to answer at.
3. **The identity provider stays as it is shipped.** Keycloak 26.0.7 with `sslRequired: external` signs in over plain http from a private address and refuses it from any other. Nothing of it is set anew but two things: the realm Job keeps `sslRequired` from being `none`, and the sign-in theme says the refusal in the platform's words. The one-machine install's ingress passes on the address a request comes from, which today it hides.
4. **Every face works on plain http at a home address.** The web apps bring their own SHA-256 and their own identifiers where the browser offers none, and start no sign-in on plain http anywhere else. The Android apps allow plain http in the system's setting, because that setting can't hold a range of addresses, and apply the rule themselves. The iOS app turns local networking on and applies the same rule. The Samsung TV app, which tries plain http anywhere today, takes the rule too.
5. **One value for the address.** The one-machine install has one value, a host. It sets the platform's host, the way to the issuer inside the cluster, and what is announced. It is found at the first start (the machine's private address, when the container is on the machine's network), or given with `ZAENTRUM_ADDRESS`. It is kept in the install and never changes by itself. One command, `zaentrum-address`, changes it.
6. **The one-machine install announces itself** by mDNS as `_zaentrum._tcp`, with the origin and the path in its text record, so that the apps list the servers they find. A cluster install announces nothing.
7. **Outside the home is not part of it.** The origin leads nowhere from outside, and every part refuses plain http there. A household that wants its platform outside gives it a name and a certificate (profile D, as built), or installs an addon that brings a tunnel. The platform offers such an addon what it offers every addon, and no service of the project's stands behind either way.
8. **The cost is said.** The documentation, the first run and the setup checklist say that anyone on the home network can read what crosses it, passwords included.

Why plain http, and not a certificate: there is no certificate for a private address that a household's devices trust without being set up. Every way round that either needs a service somebody runs, or a step on each device. Why the line at a home address: such an address reaches no further than the home, so what plain http exposes stays with the people already on the home network. Why each part holds the line itself: no single part sees every case. The identity provider sees where a request comes from, and only where the ingress shows it. An app sees where it connects to, also with an identity provider that is not the bundled one.

## Consequences

- **A household is at its film without a name or a certificate.** One command; the first run names the address; a phone or a TV finds the server or is given its address; a sign-in works.
- **The address can't disagree with itself.** One value sets the host and the issuer, where today two places are patched by hand and one of them is undone by the next apply. ADR-0008's rule holds in the one-machine install for the first time.
- **The image's own workflow signs in over plain http** at an address that is not `localhost`, on every build, so the profile can't break unseen.
- **Anyone on the home network can read and change what crosses it**: every password as it is typed, the first administrator's too. That is the trade for no setup. It stays inside the home.
- **The Android apps' system setting no longer refuses plain http.** The app's own rule is the only thing between a mistake and a request in the clear, so it has tests on the edges of every range, in each app.
- **The one-machine install shares the machine's network.** k3s then opens its own ports on the machine (its API on 6443 and its node agent on 10250), and writes its network rules there, where they stay after the container is removed, until the machine restarts. A firewall on the machine has to let port 80 in, and the announcement's port.
- **The origin breaks when the router gives the machine another address**, until the old address is back or the new one is set. A change of address is a new issuer: everyone signs in again, and every app is given the new address.
- **Some things need https and are missing**: chino's service worker, and Keycloak's own consoles on the origin. The admin console keeps answering through the port-forward at `localhost`.
- **An Ingress without a host answers every request no other Ingress names.** It is for a cluster whose ingress serves this platform alone.
- **The bundled Keycloak's version matters.** The behaviour of part 3 is 26.0.7's, and its source says `external` will go one day. A newer image is checked against the chapter's table before it is taken.

### What this rules out

- **A naming-and-certificate service run by the project.** Such a service gives every install a public name that leads to its private address, and gets it a certificate from a public authority. Every install's sign-in would then depend on a service of the project's: on its being up, on its domain, on what it learns of each install's addresses, and on somebody paying for it. That is against the goal “Trust it”. It also fails in the homes it is for: many home routers drop a DNS answer that holds a private address.
- **A certificate authority of the install's own, trusted on first use.** The install would make its own authority and certificate, and an app would trust what it saw at the first connection. A browser still warns on every device until somebody installs the authority there, which is more setup than the profile removes. The Samsung TV app is a web page in the TV's own engine and has no way to trust a certificate the TV doesn't.
- **Plain http under a name that leads to a private address** (ADR-0008's profile B2, and names a router gives out). Whoever answers for a name decides where it leads, and that can change under the device. Only an address, as it is written, says that it stays in the home. A `.local` name is the one exception: mDNS answers it on the home network alone.
- **`sslRequired: none`.** It would take a sign-in over plain http from anywhere.
- **A second origin**, plain http at home and https outside at once. Every service checks a sign-in against one issuer; two origins are two issuers. An addon that publishes the platform under an https name moves the one origin there.
- **An origin that follows the machine's address.** A router's passing change would sign everyone out twice, and the apps would still hold the old address. The origin stays; the first run asks for the address to be reserved.
- **An announcement from a cluster install.** Its pods are not on the home network, and its address is one a person is given.
- **A service of the project's for reaching it from outside.** A tunnel or a relay is somebody's to run; an addon brings one.

## To prove first

Nothing in this record was run. Before the changes N.C1 to N.C12 of the chapter are built, a trial of about half a day shows that a sign-in works over plain http at a home address. It takes one Linux machine (amd64, with Docker) on a home network, and three devices: a browser on another computer, an Android phone, and a TV that runs Android TV.

The trial does by hand what the changes will do: the container on the machine's network (`--network host`); the platform's host set to the machine's address; the chart's Ingress turned off and the same Ingress applied without a host; the ingress's Service set to keep the address a request comes from. The two Android apps are built once with `cleartextTrafficPermitted="true"`, and the phone app with its code exchange allowed over plain http.

| | The trial checks | It passes when | If it fails |
|---|---|---|---|
| 1 | The one-machine install on the machine's network | the platform is Ready and its own verification passes, which signs in through the origin from inside the cluster; the same after `docker restart`; the same with the machine's firewall on and port 80 let in | the container stays on Docker's own network, and the documented command gives the address with `ZAENTRUM_ADDRESS`; part 6 waits, and the owner decides whether a second small container announces or nothing does |
| 2 | The identity provider's cookies over plain http | from the other computer, `zae doctor --sign-in` against `http://` and the address passes its sign-in check (it keeps `Secure` cookies off plain http, as a browser does); in the browser, the sign-in page sets its cookies without `Secure` and with `SameSite=Lax`, and a sign-in started by hand comes back with a code; Keycloak's log says “Non-secure context detected” | this record falls: nothing of it is built on the bundled identity provider, and the limit that https is needed to sign in stays |
| 3 | A browser on another computer, through the portal | a build of the portal with its own SHA-256 signs in and opens its home page, in Chrome, Firefox and Safari | where a browser doesn't let a page add `crypto.subtle.digest`, the web apps make the sign-in's check value themselves and hand it to the library, or replace the library's start of a sign-in |
| 4 | The Android phone | the server is added by its address; the sign-in page opens in the browser and the app is signed in; a poster shows; a title plays | by part: an image or the player that won't load over plain http is named in the chapter's change for the phone app before it is built |
| 5 | The TV | the server is added by its address; the code is entered on the phone's browser, at the address the TV shows; a title plays | as 4, for the Android TV app |
| 6 | A sign-in from outside is refused | a device with an address outside the private ranges, on the same wire, gets “HTTPS required” at sign-in; so does a request that claims a private address in its own `X-Forwarded-For` | the identity provider can't tell where a request comes from in the one-machine install; the refusal then rests on parts 1, 2 and 4, and the chapter and the documentation say so |
| 7 | The announcement is seen | a service `_zaentrum._tcp` announced on the machine with any mDNS tool is listed on the phone and on the other computer, with the machine's firewall on and UDP port 5353 let in | part 6 waits |
| 8 | Where they are at hand: an iPhone, a Samsung TV, a screen a title is cast to | each adds the server by its address, signs in and plays; a title cast from the phone plays | iOS: the private ranges are listed as exceptions, which iOS takes from version 17; Samsung TV: the access rule the chapter names, and without it the Samsung TV app needs https; casting: chino's casting chapter gets a change that says a title can't be cast from a plain-http server |

Two things stay unproved after the trial and are checked as their changes are built: that the machine's address, once changed and set again, leaves a working platform; and that a newer Keycloak still behaves as part 3 says.

### Shown on 15 November 2026

On one machine, with the chart's realm on Keycloak 26.0.7 at a plain-http origin that is not `localhost`, in three browser engines:

- The identity provider sets its cookies without `Secure` and with `SameSite=Lax`, and a sign-in runs through to the access token.
- The portal as shipped stops at `crypto.subtle`. It signs in in all three engines once the page itself provides the one function the sign-in library needs there, a SHA-256 digest.
- A public address is refused by the realm's rule for outside requests; a private one gets the sign-in page.
- A client outside that names a home address in a header of its own is refused behind an ingress that replaces that header, and let in behind one that appends to it. Change N.C2 says which the platform needs.
- The chart with an address as its host renders an Ingress whose rule Kubernetes refuses, as change N.C1 expects.

Not shown yet, and still a condition of this record: the one-machine install on the machine's own network, the Android phone, the TV apps, announcing on the home network, and casting from a plain-http server. They need a Linux machine and the devices.
