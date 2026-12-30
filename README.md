# Switchback

A group cycling app prototype. It follows one moment on a ride: Mira is tired and needs a lift, and Tara is driving the support van to meet her where the trail crosses a road.

**Wild Spokes, its riders and every place in this project are fictional.** The phone numbers are made up too, and no real location data is used.

The idea came from actually riding with a group and noticing how much coordination happens over text threads: who's packing the first aid kit, who owes who for lunch, where's the SAG van. Felt like there was a real app in there.

## What it is

The same ride, seen by three people:

- **Organizer:** where all 12 people are, and a way to message everyone
- **Rider:** how far to the meeting point, in numbers big enough to read while moving, and a way out if it's too far
- **Van driver:** how far to drive, plus a map and turn-by-turn directions

The dark green bar at the top, labeled "Demo controls", isn't part of the app. It switches between people and moves time from 11:20 to 11:35, so you can watch the ride play out. Things you change carry over: if Mira asks for a closer meeting point, Tara's route changes, and a message from the organizer shows up for both of them.

Every view works on a phone and on a desktop.

## How it works

- React 19 and Vite, with no other runtime libraries
- `src/ride/model.js` works out every distance, time and sentence from one function, so the three views can't disagree
- The landscape and the road map are SVG, drawn from that same data
- Colors are CSS custom properties in `src/tokens.css`
- Addresses use the URL hash (`#rider`, `#directions`), so each view can be linked to
- Outfit is the typeface, served with the site

## Accessibility

- Text meets 4.5:1 contrast and meaningful shapes meet 3:1. `npm test` checks this against the color tokens.
- Routes, riders and the van always have a label, a shape or an outline as well as a color
- Everything works from a keyboard, and dialogs return focus when they close
- Drawings have a text description that updates with the ride, and directions are also a list
- Screen readers are told when Mira is picked up, even while the ride is playing
- Playback respects reduced motion settings

## Who made what

- **The first seven screens** were a collaboration with Gemini, which taught me how to code them. They're in `src/early-concept`.
- **The current ride day version** was coded by Claude. I chose the direction, tested it on a phone, asked for fixes and approved the changes.

## Running locally

```bash
npm install
npm run dev
npm test
npm run lint
```

## Earlier version

`src/early-concept` holds the first seven screens (home, trip, live ride, packing, chat, expenses, profile). They aren't part of the site right now. They'll be redesigned in the current style before they come back.

## Notes

This is a prototype and portfolio project, not a real product. Calls and messages aren't sent, and nothing is saved.

## License

MIT, for the code. Outfit is licensed under the SIL Open Font License.
