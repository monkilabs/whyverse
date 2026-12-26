---
id: stage.view
risk: standard
owner: etylsarin
depends_on: []
---

# Stage

## Purpose

The picture that a chapter moves through: a 3D scene for each stop. It is there for the words and never in their way: the page can be read before the 3D has loaded, and without it. The public types are in `src/types.ts`; `src/index.ts` exports `Stage`; `src/pace.ts` exports `createPace`, which gets the length of each frame in milliseconds and answers with the resolution for the next one.

## Requirements

- STAGE-1  Until the 3D is ready, a still picture of the current stop is shown. It has a text that says what it shows.
- STAGE-2  When the browser can't draw 3D, the still picture stays, and the 3D isn't loaded.
- STAGE-3  When the 3D breaks, the still picture takes its place and the page goes on working.
- STAGE-4  A press on the picture counts as a press. A drag turns the thing and doesn't count as a press.
- STAGE-5  On a device that can't keep up, the picture gets less sharp, so that the page stays usable: after a second of slow frames in a row, more the slower they are, and never below a third of the screen's pixels in each direction. A hiccup changes nothing.
- STAGE-6  Without motion, a press shows at once what the press does, as it looks 1.5 seconds later with motion. It stays until the visitor goes to another stop. What only whirls is turned on by a part of a turn with each press.
- STAGE-7  A drag turns everything at a stop as one, however many parts it is made of. What is nearest to us follows the hand. Only where a star in the picture lights the others does each turn in its own place, so that the light goes on coming from the star.
- STAGE-8  What nobody sees isn't drawn: a picture outside the window, or one that the page says is covered. When the stop changes in the meantime, the next picture is simply there. The camera flies only when the visitor sees where it starts.
- STAGE-9  Where words stand beside the picture, a thing stays within 1.1 of its radius to each side, so that it doesn't reach them (`room` and `middle` of a scene). Light and stars may go farther: there they are held down to a dim glow, on which words can be read. The middle of what one sees is where the page puts the middle of the picture, a little above the middle of the window, because buttons stand below it.
- STAGE-10  A thing can have a wide view (`wide` of a scene). The picture then pulls back until the thing and what is far from it are both on the screen. They stand on a line along the longer side of the picture: from left to right, or from below upwards. Below them, or beside them, there is room for words, and nothing is dimmed. The wide view is there as long as the page asks for it, and then the camera comes back. Without motion it is there at once, and complete. The page is told whether there is 3D that could show it.
- STAGE-11  The sky is not a photo: it turns slowly, and about every third star flickers, each at its own pace. Without motion it stands still, and looks as it does in the still picture.

## Not covered

What the scenes look like. A person looks at them; `scripts/make-stills.mjs` photographs each one.
