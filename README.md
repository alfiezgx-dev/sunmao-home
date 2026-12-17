# SUNMAO · A Seat for Grandma
### 一椅归家 · 第一章

**[Play in your browser · 在线试玩](https://alfiezgx-dev.github.io/sunmao-home/)**　·　English / 简体中文

One crate, a chair in pieces, and a family about to sit down for their first dinner in America. Put Grandma’s favourite chair back together before the food gets cold. Watch where the holes face, and leave room for the last piece.

**A short, playable chapter in English and 简体中文.** An autumn courtyard and a snowy palace frame the same puzzle. Switch between a lotus in clouds and a gilded phoenix without losing your work.

![Autumn in a Jiangnan courtyard](assets/garden.webp)

## Play

Open `index.html` in a recent browser with JavaScript enabled. There is no build step, sign-in or server dependency. On a phone, use a hosted copy of the page. A static server also works for local development.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local game](http://127.0.0.1:8000/). For GitHub Pages, publish the root of the main branch. All game assets are stored alongside the page.

- Tap a piece and choose **Fit**, or drag it to the chair. Turn the seat if the holes face the wrong way.
- Drag an empty part of the view to rotate. Double-tap to reset. Use the light bulb for a hint and the bent arrow to undo a move.
- The mountain icon changes the scene and inlay. The language switch works mid-puzzle. The sound button controls a generative plucked-string score and wood sounds.
- Use number keys 1–5 to select a piece, R to turn the seat, H for a hint, Z to undo and Escape to deselect. Tab through buttons, then press Enter. Focus the chair and use the arrow keys to rotate it.
- Progress and preferences stay in your browser when local storage is available. If WebGL is unavailable, the same puzzle uses fixed views of the model.

## 一椅归家

搬来美国的第一顿团圆饭就要开席了。外婆的老椅子还收在漂洋过海的木箱里。看看榫头的朝向和卯眼的位置，在开饭前把她的座位拼回来。

点击木料再点「装入」，也可以直接拖动。椅面转反了就转半圈。提前扣上搭脑时，退一步就能腾出位置。最后，用相同的力推椅子，看看推哪儿更稳。右上角可以换景、换纹样、切换语言或关闭声音。点左上角回到首页，已装好的木件会保留在本机。

## How the puzzle works

The rear frame starts assembled. Five moves place four side members, the front frame, the seat, the back panel and the top rail. The chair has 15 wooden parts in total. The game checks insertion paths by testing the reverse extraction of an assembly along its joint axis. The rendered ornament, edge mouldings and tassel are cosmetic. The game combines collision checks with guided steps. It does not search arbitrary paths or simulate woodworking tolerances.

The final push compares the moment of a horizontal force at two heights against the restoring moment of an empty rigid chair. The force is 0.32 times its weight, with a notional static friction coefficient of 0.55. A loss of balance produces a short, recoverable animation. The scratch marks, story and cat are fictional. This stylised model cannot predict the strength, durability or safety of real furniture.

本关采用简化的榫卯与刚体模型。木料按组装入，装饰不参与碰撞。空载试推只比较倾覆趋势，不能据此判断家具承重与实际安全性。

## Files and credits

The original chair geometry, carved profiles, gilded motifs, kitten, procedural audio and story were created for this demo. The four landscape and portrait backgrounds were created with OpenAI image generation. The game includes no measured heritage scans. The design draws on the joinery principles illustrated by Lan Mu in [offset stretchers](https://chinesejoinery.com/zh/joints/gan-cheng/) and [rear posts](https://chinesejoinery.com/zh/joints/yizi-houzu/). No STL meshes from those references are included.

- `joinery.js` contains the procedural model and geometry checks. Run `node check.cjs` to test the joints, the inverted seat and the two push positions.
- `chair.js`, `inlay.js`, `kitten.js` and `scene.js` render the 3D scene. The fixed views are pre-rendered from the same model.
- `game.js` handles bilingual instructions, progress and input. `music.js` synthesises the score and effects.
- [Three.js](https://threejs.org/) r160 is distributed under its [MIT license](assets/three.LICENSE.txt). That license applies to Three.js. This repository does not grant a general reuse license for the game or its artwork.
