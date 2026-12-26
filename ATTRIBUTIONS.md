# Popeye Harbor

## Art, software and fonts

- JawkGames supplied the character references. assets/src/hero.png comes from JawkGames/popeyeriver assets/src/hero.png. The helm and crew crops come from JawkGames/popeyelander assets/src/hero.png and JawkGames/popeyedefender assets/src/poses.png respectively. tools/sprites.mjs composites these drawings into five gunner poses, icon and cover. Comic reference E. C. Segar, Thimble Theatre (1929).
- OpenAI image generation produced port.png and coast.png. Local Canvas rendering supplies sky, water, spark, cloud, ring and lettering. The cover and menu share the same locally typeset title.
- Platform, sound, AdMob and Android utilities adapted from JawkGames/popeyeriver.
- Phaser 4.3.0 by Phaser Studio, MIT, see lib/LICENSE.md.
- Lilita One by Juan Montoreano, SIL Open Font License 1.1, via @fontsource/lilita-one. See lib/Lilita-OFL.txt.

## Audio

[Wyzowl SFX Kit](https://github.com/wyzowl/sfx-kit), CC0 1.0. Source Ogg conversions from the JawkGames/popeyeriver sound library via JawkGames/popeyedefender and JawkGames/popeyedigdog (04d817484f50111b106ed4417ac87ad1d29a677d). All audio here is Ogg Vorbis.

| File | Purpose | Source or processing |
| --- | --- | --- |
| click.ogg | UI | interface/click-button-medium |
| clear.ogg | Wave completed | notifications/notification-success-fanfare |
| pickup.ogg | Spinach | notifications/notification-success-sparkle |
| pop.ogg | Score count | pops/pop-large-bubble |
| die.ogg | Game over | notifications/notification-failure-fall |
| crash.ogg | Battery disabled | impacts/impact-medium-firm with pops/pop-large-bubble, slowed and echoed |
| shot.ogg | Source transient | pop at 2.2× speed |
| boom.ogg | Expanding ring | crash at 1.35× speed |
| bridge.ogg | House collapse | crash at 0.62× speed |
| whistle.ogg | Falling shell | high-pass filtered, accelerated die |
| repair.ogg | Repair | slowed clear with echo |
| cannon.ogg | Cannon fire | faded boom mixed with shot |
| tide.ogg | Original 32-second percussion loop | pitched and sequenced pop, click, shot and pickup samples |

tools/sound.mjs contains the arrangements for the last four files.
