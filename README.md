# reels-animated-subtitles

DaVinci Resolve ve Remotion ile hareketli altyazılı Instagram Reels hazırlamak için bir Claude skill'i.
A Claude skill for making Instagram Reels with heavily animated subtitles, using DaVinci Resolve and Remotion.

## Komutlar / Commands

| Komut / Command | Eski ad / Old name | Karşılığı | Meaning |
|---|---|---|---|
| `/cut` | `/match-cut` | Temiz geçiş | Clean join between two clips |
| `/glass` | `/glass-text` | Cam (içi görünen) yazı | See-through text |
| `/home` | `/home-text` | Kafanın arkasında güçlü kelime | Strong word behind the head |
| `/key` | `/key-sound` | Tuş sesi | Key sound on text |
| `/pod` | `/podcast-sound` | Podcast sesi | Podcast voice |

Kullanım ve örnekler / Usage and examples: [COMMANDS.md](COMMANDS.md)

Bunlar skill yüklüyken mesajın içine yazılan kısaltmalardır, ayrı slash komutları olarak kurulmaz.
These are shortcuts you type inside a message while the skill is loaded, not separately installed slash commands.

## Kurulum / Install

```bash
git clone https://github.com/ebgdev/reels-animated-subtitles ~/.claude/skills/reels-animated-subtitles
```

macOS, DaVinci Resolve Studio, Remotion, ffmpeg, Python 3 (numpy, scipy, Pillow).

## İçindekiler / Contents

- `SKILL.md`: kurallar ve iş akışı / rules and workflow
- `scripts/`: gerçek bir projeden alınan kodlar. `/path/to/project` yazan yerleri ve klip listelerini kendine göre değiştir. / Code from a real project. Change `/path/to/project` and the clip lists to yours.
- `assets/natural_sounds/`: havan, karıştırma ve duraklama sesleri / mortar, stirring and pause sounds. freesound.org, Creative Commons 0: 746521, 749884, 272229, 181256, 77251, 336697, 813450, 428070, 881747, 812371, 627831, 326418, 162493, 74385, 377775, 647583.

Tuş sesi dosyası dahil değildir, `assets/key-sound.wav` olarak kendi sesini koy.
The key sound file is not included, add your own as `assets/key-sound.wav`.
