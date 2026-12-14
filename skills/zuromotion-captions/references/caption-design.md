# Caption design

## Typography
- Bold sans-serif (Montserrat, Poppins, Inter, Plus Jakarta Sans for Indonesian audiences). Weight 700-900.
- Size on 1080x1920: 64-84 px for 2-3 word pages. Never below 52 px.
- Stroke or shadow first, decoration second: `WebkitTextStroke` 6-10 px dark, or a soft shadow. A caption nobody can read is decoration.
- Uppercase only for very short punchy pages; Indonesian reads better in sentence case for long lines.

## Color
- Base text white or the style pack text color, active word in the accent color. Contrast ratio 4.5:1 or better against the busiest background.
- Emphasis words (numbers, key terms) can use a second accent.

## Placement (9:16)
- Safe area: keep text between 12% from the top and 22% from the bottom. Platform UI covers the rest.
- Default lower-third at about 68-72% of the height. Center position for hooks and one-word punches.
- Max width 86% of the frame. Max 2 lines. Center aligned.

## Motion
- Per word: spring pop with slight overshoot (scale 0.85 to 1.08 to 1), 4-6 frame entrance.
- Page change: instant swap or 3-frame fade, never a slow slide.
- Active word emphasis: color change and tiny scale, not a full re-layout (layout shifts look jittery).

## Anti-patterns
- Lines longer than 3 words on short-form hooks.
- Captions that cover the speaker's face or product.
- Different caption styles in one video.
- Animated captions moving with the camera.
- Fake karaoke (evenly timed fill).
