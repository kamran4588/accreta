# Privacy

*Last updated: December 2026*

Accreta turns your screen time into a picture. To do that it has to know which apps you use and for how long. This note explains exactly what that means.

## The short version

Accreta has no servers. Nothing you do in it is sent anywhere: not to the author, not to an analytics service, not to anyone. There is no account to create.

## What Accreta records

Every 5 seconds Accreta asks Windows three things:

1. the name of the program in front (for example `chrome` or `code`),
2. the title of that window (used only to recognise a few websites in browsers, such as YouTube or Instagram),
3. how long since you last touched the mouse or keyboard (so time away from the computer isn't counted).

From that it keeps **minutes per app, per hour, per day**. Window titles are not stored; only the app or site name they were matched to.

## What Accreta never records

- What you type, including passwords.
- What's on your screen: no screenshots, no text from inside apps or web pages.
- Full web addresses or your browsing history.
- Your location, contacts, files, microphone or camera.

## Where it's stored

A single file, `%APPDATA%\Accreta\usage.json`, on your own PC.

## Your controls

- **Pause** tracking from Settings or the tray menu.
- **Export** everything as a CSV file.
- **Clear all data** from Settings.
- **Uninstall** to stop everything, then delete `%APPDATA%\Accreta` to remove your history.

## The sample data screen

Opening `ui/index.html` in a browser shows made-up sample data. It can't see your apps and stores nothing.

## Questions

Open an issue on this project's GitHub page. Because Accreta is open source, you can also read exactly what it does in [`desktop/main.js`](desktop/main.js).
