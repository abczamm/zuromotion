# TTS direction cheat sheet

Based on ElevenLabs Eleven v3 behavior. Always verify against the provider's current docs, models change.

## Mechanics
- **Audio tags** are words in square brackets read as performance cues, not spoken text: `[excited]`, `[whispers]`, `[sighs]`, `[laughs]`, `[curious]`, `[nervous]`, `[deadpan]`, `[quietly]`, `[pause]`.
- Tags can be layered or sequenced: `[hesitant] Aku... aku nggak yakin. [regretful] Tapi ya sudah.`
- v3 does not use SSML `<break>`; shape pauses with tags, ellipses and punctuation. Older models support `<break time="1.0s" />` but many breaks in one request cause instability.
- Punctuation steers rhythm: comma = small breath, ellipsis = hesitation or trailing off, full stop = settle, dash = abrupt turn, CAPS = emphasis (use on one word at most per scene).
- Explicit tags give more predictable results than relying on narrative context alone. If emotional narration (for example "she said sadly") is spoken aloud, remove it.
- Pronunciation: respell in the text, or on v3 wrap IPA in slashes. Consistency is good but not perfect, so listen to critical words.
- Voice settings: a lower stability setting makes performance more expressive and more responsive to tags, a higher one is steadier and more monotone. Start in the middle for narration, lower for dramatic characters.

## Emotion map by story beat
| Beat | Energy | Tag ideas | Punctuation |
|---|---|---|---|
| Hook | medium-high, direct | `[curious]`, `[intrigued]` | short, question mark |
| Build | rising | `[building tension]`, `[rushed]` for panic | commas, shorter sentences |
| Turn | drop then spike | `[pause]`, `[whispers]`, `[gasps]` | ellipsis before the turn |
| Payoff | relief or punch | `[relieved]`, `[laughs]`, `[deadpan]` | full stop, short line |
| CTA | warm, confident | `[warmly]` | plain |

## Do and don't
- Do alternate short and long sentences (rhythm).
- Do put the key word at the end of the sentence, where the voice naturally lands.
- Do leave 150-300 ms of silence before the first word (the timeline `leadMs`), and a tail pad after.
- Do not tag every sentence. Do not stack more than two tags on one line.
- Do not use exclamation marks on every sentence; reserve them for one peak.
- Do not ask for an accent or character voice unless the story needs it.

## Continuity across scenes
Each scene is generated separately (exact timing per scene). To keep intonation continuous: start each scene with a word that continues the thought, keep the same voice and settings, and avoid re-introducing energy from zero at every scene start. Some models support previous/next text hints for stitching; check support before relying on it.

## Testing recipe
Generate the same two sentences with three variants: no tags, one tag, tag plus punctuation change. Keep the variant that sounds like a person telling a story to a friend.
