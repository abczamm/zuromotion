# Model notes (verify before relying)

Keep this file honest: record what you tested, with the date.

| Field | Fill in after testing |
|---|---|
| Tool and version | |
| Max clip duration | |
| Audio generated? | |
| Image-to-video / reference support | |
| Character consistency method | |
| Aspect ratios | |
| Known failure modes | |
| Date tested | |

## General patterns that hold across most tools
- Shorter clips hold quality better than long ones.
- A clean reference image is more reliable than repeating a long text description.
- Simple camera verbs work: push-in, pull-out, pan left, tilt up, orbit, handheld.
- Hands, text, crowds and fast physics are the usual failures.
- Generate 2-3 variations per key shot and pick the best; do not accept the first take for the hook.

## Hybrid workflow (best quality)
Use the AI model for hero shots only (hook, turn, payoff), and Remotion for the connective scenes, text, captions and graphics. This keeps the cost low and the control high.
