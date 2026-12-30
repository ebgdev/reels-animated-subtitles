---
name: reels-animated-subtitles
description: Use when making heavily animated subtitles/motion text, SFX, music and a cover for an Instagram Reel (1080x1920) edited in DaVinci Resolve, with graphics built in Remotion.
---

# Animated subtitles for Instagram Reels

Goal: many views and long watch time. Reply in the user's language, briefly. The short commands are in `COMMANDS.md`.

## Rules
1. **One clip at a time.** Ask for the user's idea for the clip, build it, show it, get an OK, then move on.
2. **Do not repeat one look on every clip.** Each clip gets its own colours and effects, different from its neighbours. No plain word-by-word subtitles with a gold gradient.
3. **Words behind the head, sometimes.** It makes strong words stronger. The head may cover only the bottom of the letters.
4. **Separate components.** Each text line, person cutout, picture effect and sound is its own clip in Resolve, so one change never means rebuilding everything.
5. **Readable and see-through.** The picture shows inside the letters, and the text still reads. Check every line on its real frames, also where hands pass behind it.
6. **Colour follows meaning.** Honey is yellow, saffron is dark red, frankincense is white.
7. **Show the thing being named.** Show raw sample photos first, put them in the video only after approval. Listed products gather at chest height and jiggle as new ones land; one named alone later is shown alone.
8. **Strong words are tone-mapped, not flat.** The dark and light parts of the background become different shades of one colour inside the letters. No outline or shadow. Small white words in two weights sit on the top edge (`scripts/Kalite.tsx`).
9. **Durations share one progress ring** beside the head and behind the person (`scripts/Halka.tsx`).
10. **The room may change with the word, the face never does.** The light on the face stays constant for the whole video. Show scene looks as a still first.
11. **Clean grain by zone:** wall strong, dark clothes strong, face, hair and hands gentle (`scripts/temiz.sh`, `scripts/temiz_tum.py`).
12. **One LUT for the whole reel** on footage and person layers, never on words or products (`scripts/lutlar.py`, `scripts/teal_orange.cube`).
13. **Light lens blur behind the person** (disc radius 9 px at 1080x1920, `scripts/bokeh.swift`). Segmentation sometimes swallows a plant or object behind the person and makes it flash: exclude it, then scan every frame (`scripts/sicrama.py`).
14. **Sound:** speech at -15 LUFS, music about 24 dB below it on its own track. No riser sounds, no childish pops. A key hit on strong words, one per product in a list. Use real sounds for actions the speaker names (`assets/natural_sounds/`).
15. **Loop music on whole bars** where the audio around the seam is nearly identical. Let two songs overlap instead of joining on a cut. Tell the user when a track is registered with Content ID.
16. **Do not keep rendering.** Check with single frames; render the whole reel once, when sound is done. Run heavy jobs at low priority (`taskpolicy -b nice -n 19`, one worker).
17. **Check the finished file, not the timeline:** frame count, black frames, loudness, voice offset, one-frame flashes. Resolve needs `EncodingProfile: Main` for H.265, or the file may have no picture. ProRes 4444 overlays can contain empty frames: scan with `scripts/bosluk_tara.py`, fill with `scripts/bos_kare.py`.
18. **Cover:** keep the face and all words inside y 285-1635 and about 70 px from the sides (3:4 grid and 4:5 crop). Show numbered raw frames first, then titles, then designs side by side with small grid previews. `scripts/kapak/gpt.py` makes a backdrop and a transparent typography layer, `gpt_yap.py` puts the real person between them on this computer. Never upload the person's photo.

## Commands
Old and short names both count. A command may appear anywhere in a message.

### `/glass <word> <color> <behind | front>`
See-through letters. `behind`: behind the head, dark inverted colours on a light wall (`arka` in `scripts/K0016.tsx`). `front`: on the chest, picture tinted and brightened inside the letters (`cam`). If colour or place is missing, choose by meaning and say so.

### `/cut <clip A> <clip B>` or `/cut all`
Same face size and place on both sides of the cut. The outgoing clip pushes in slightly over its last 40 frames, a 6-frame dissolve hides the cut, then the frame opens over 36 frames. No flash, no sound (`matchcut.ts`, `GecisHepsi.tsx`, `parcalarGecis.mts`). Render cutouts and chest text that overlap a join again with the same motion.

### `/home <word> [color] [small words]`
The default for a strong word. Big caps behind the head, tone-mapped as in rule 8, with one slow hard-edged light strip inside the letters. Add the word to `kaliteli` in `scripts/Kalite.tsx`.

### `/pod [all | clip names]`
Warm, close voice. `python3 scripts/podcast.py <video> <first source frame> <frame count> <out.wav>` for each cut; sync shift and clipping must be 0. Put results on their own track and disable the original audio, never delete it. Try the first two cuts and send a before/after file.

### `/key [all | words]`
One key hit on the first frame of the text, on its own track. No argument: strong words, amounts, durations, the opening and the closing. Not on breaks or cuts. The sound file is not included: put your own at `assets/key-sound.wav` (48 kHz stereo, padded to 0.3 s, because Resolve mutes very short clips).

## Workflow per clip
1. Ask for the user's idea.
2. Transcribe with word timings (mlx_whisper large-v3-turbo) and correct starts with silence detection.
3. Design a look that differs from the neighbours. Font: Poppins.
4. Build in Remotion; text and cutouts as ProRes 4444 with alpha.
5. Send a small preview.
6. After the OK, back up the timeline and place each component as its own clip above the footage.
7. Compare frames exported from Resolve with the preview.

## Technique notes
- Keep text clear of the top bar (~250 px), right buttons (~150 px) and caption area (~400 px).
- Track order: footage, picture effect, words behind the head, person cutout, words in front.
- Person cutout and face position: Apple Vision (`kisi_maskesi_ve_yuz.swift`, `kes.swift`).
- Frames extracted to JPEG keep bt709 values but decode as bt601: extract with `in_color_matrix=bt709`, or the person layer shifts in colour.
- Difference blend cannot give white, yellow or a chosen colour on a light wall. Tint the video frame inside the letters instead (`Reel.tsx`, `Bal.tsx`).
- `AppendToTimeline` for video: `endFrame` is the frame count, not count - 1, or a gap flashes at each cut.
- 59.94 timelines can be drop-frame.
- OpenRouter key: read from the macOS keychain (service "openrouter"), never typed into chat or files.
- In zsh write `[${i}:a]`, never `[$i:a]`.
