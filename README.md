# RUNO Nilgonj (নীলগঞ্জ)

A real 3D story game for one player: walk a town, get into a car, carry parcels, talk to people, shake off the police.

Three towns on ring roads, each with its own story:

- **Nilgonj**: a rainy city with a metro, a flyover, a lake and an old quarter (6 chapters).
- **Sakura**: a mountain road with red gates, blossom, a tunnel and two villages (5 chapters).
- **Tramonto**: a lake road at sunset with stone towns, cypresses and vineyards (5 chapters).

How it goes:

- A pillar of light shows who waits. Take the parcel (yellow), bring it to the next person (green). The pink line on the map is the way.
- The pay grows with a bonus for speed. Traffic keeps to its lane, brakes, sounds its horn.
- In some chapters the police follow. Stand still beside them and you are caught: a quarter of the money is gone and the chapter starts again. Get far away and they give up.
- Four cars to choose from in the menu; the others stand in the streets and can be driven too.
- "Whole story" plays every chapter, "short story" three or four.

Keys: WASD walk and drive, E get in and out, Shift run and boost, Space handbrake, H horn, drag the mouse to look, P pause. Phones get a stick and round buttons.

Code: `src/cgame.js` (rules, walking, driving, police, cameras), `src/cset.js` (traffic, collisions, lights), `src/story.js` (the stories), `src/csound.js`, `src/stage.js` and `src/w*.js` (the worlds), `src/action.js` (opens a town from the menu). The turn-based board version for online rooms is in `src/engine.js`.

Everything in the towns (streets, cars, people, stories, sounds) is made for this game. The title font is Anton (SIL Open Font License).

Play: https://001rafsan.github.io/runo-city/

```
npm install
npm run dev
npm test
npm run deploy
```
