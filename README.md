# SUNMAO · 一椅归家
### Two chapters and a workshop · 两章故事与墨家工坊

**[Play in your browser · 在线试玩](https://alfiezgx-dev.github.io/sunmao-home/)**　·　**[Hard mode · 挑战模式](https://alfiezgx-dev.github.io/sunmao-home/?mode=hard)**　·　English / 简体中文

One crate, a chair in pieces, and a family about to sit down for their first dinner in America. Put Grandma’s favourite chair back together before the food gets cold. After dinner, unwrap the little bed where she used to tell you stories.

| Story | Easy · 引导 | Hard · 挑战 |
|---|---|---|
| I · A Seat for Grandma 一椅归家 | [Unpack the chair](https://alfiezgx-dev.github.io/sunmao-home/?chapter=chair&mode=easy) | [Find an insertion path](https://alfiezgx-dev.github.io/sunmao-home/?chapter=chair&mode=hard) |
| II · A Bedtime Story 一榻好梦 | [Unfold the daybed](https://alfiezgx-dev.github.io/sunmao-home/?chapter=bed&mode=easy) | [Choose, rotate and load-test](https://alfiezgx-dev.github.io/sunmao-home/?chapter=bed&mode=hard) |
| Interlude · A Fine Balance 墨家工坊 | [Balance three parcels](https://alfiezgx-dev.github.io/sunmao-home/?chapter=balance&mode=easy) | [Weigh the mystery parcels](https://alfiezgx-dev.github.io/sunmao-home/?chapter=balance&mode=hard) |

Pick any chapter on the title screen. An autumn courtyard and a snowy palace frame the puzzles. Switch between a lotus in clouds and a gilded phoenix without losing your work. Progress is saved locally for each chapter and difficulty when storage is available. A shared link carries your chapter and difficulty. It leaves your progress on your device.

![Autumn in a Jiangnan courtyard](assets/garden.webp)

## Play

Open `index.html` in a recent browser with JavaScript enabled. There is no build step, sign-in or server dependency. On a phone, use a hosted copy of the page. A static server also works for local development.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local game](http://127.0.0.1:8000/). For GitHub Pages, publish the root of the main branch. All game assets are stored alongside the page.

### Chapter II · A Bedtime Story

Choose either end of the bed by its jade or red mark. Drag to orbit, hold to magnify and double-tap to reset. Unfold the frame, inspect its feet and fit the six loose pieces. Tap an installed piece to lift it out. A mat can cover the socket of a missing brace. Try a bolster on each end and watch which part moves. The two sides can be built in either order. The morning brings an optional challenge to pack the bed back up.

Easy matches pieces to their ends. In Hard, choose the end and turn each part by quarter turns. Check the mortises, painted edges and outward faces. Try a hint once for an observation or again for a specific move.

### Interlude · A Fine Balance

Remember packing the tea and other parcels for the move. Choose a numbered mark or slide the counterweight, then test the beam. In Hard, choose the weight too, then deduce the parcel's mass when the beam is level. The parcel hangs three divisions from the pivot. The game compares mass times distance on either side, with the pan and beam tared. The angle illustrates the direction of the imbalance.

### Chapter I · Hard · Find your own order

The crate holds eight pieces in scrambled orientations. Only the rear frame is assembled. Drag the large view to examine the mortises or hold to magnify a joint. Swipe the small view or use the three turn buttons to rotate the wood by a quarter turn. Choose the side the piece should come **from**, check the gold arrow and try the fit.

A red ring marks contact or the joint to inspect. A piece can fit and still block a later step. Lift just the part in the way or undo the most recent fit. The bulb offers an observation first and a specific nudge on the second tap. Your final tally counts failed fits and hints.

- X, Y and Z turn the wood. Hold Shift to reverse a turn. Arrow keys move the camera. F tests the fit, U undoes a fit, H gives a hint and Escape puts the wood back.
- On narrow screens, **Swap** returns to the crate. Each piece keeps the orientation you gave it.

### Easy · Follow Grandma’s notes

- Tap a piece and choose **Fit**, or drag it to the chair. Turn the seat if the holes face the wrong way.
- Drag an empty part of the view to rotate. Double-tap to reset. Use the light bulb for a hint and the bent arrow to undo a move.
- The mountain icon changes the scene and inlay. The language switch works mid-puzzle. The sound button controls a generative plucked-string score and wood sounds.
- Use number keys 1–5 to select a piece, R to turn the seat, H for a hint, Z to undo and Escape to deselect. Tab through buttons, then press Enter. Focus the chair and use the arrow keys to rotate it.
- Without WebGL the Hard chair workbench and the daybed use software rendering. The Easy chair has fixed views.

## 一椅归家

搬来美国的第一顿团圆饭就要开席了。外婆的老椅子还收在漂洋过海的木箱里。看看榫头的朝向和卯眼的位置，在开饭前把她的座位拼回来。

**挑战模式**只预装了后框。拖动大图看卯眼，长按放大。自己挑一件木料，滑动小窗或用三个转动键调整朝向。选择从椅子的哪一侧装入，再沿金箭头试装。手机上点「换一件」就能回到木箱，已转好的角度会保留。

有时一件木料当下能装，却封住了下一件的入口。红圈会标出受阻处或要检查的接头。你可以单独取下挡路的木料。点一下灯泡看线索，再点一次才会给出具体做法。两种难度分别存档。

**引导模式**中，点击木料再点「装入」，也可以直接拖动。椅面转反了就转半圈。提前扣上搭脑时，退一步就能腾出位置。最后，用相同的力推椅子，看看推哪儿更稳。右上角可以换景、换纹样、切换语言或关闭声音。点左上角回到首页，已装好的木件会保留在本机。

## 一榻好梦

饭后，外婆解开蓝布包，里面是小时候听故事的那张小榻。青玉、朱砂两端都可以先做。拖动看榻底，长按放大，双击复位。展开床翼，检查床足，装好六件木料。挑战模式下，自己选端、转动木件，看看榫头、席边和围屏的朝向。装早了也可以点已装好的木件取下。用枕头分别试一试两端，留心床架和席面哪里在动。第二天，还可以挑战把它收回去。

## 墨家工坊 · 权衡

回到出发前，帮外婆称三个包袱。移动秤砣或点刻度，试一试哪边下沉。挑战模式里还得自己选择秤砣，平衡后读出包袱的重量。包袱在支点左侧三格，左右两边的重量与力臂的乘积相等时，秤杆就平了。秤盘和横杆已去皮，倾角只示意偏向。

## How the chair puzzle works

The rear frame starts assembled. In Easy, five moves place four side members, the front frame, the seat, the back panel and the top rail. The chair has 15 wooden parts in total. Easy checks insertion paths through reverse extraction along the joint axis. Hard splits the two carved aprons and the two plain stretchers into four separate choices. All 24 orders for these four pieces work. Each member has 24 axis-aligned poses and six possible entry sides. Once a piece is selected, the game centres it on its assigned joint and sweeps its rotated boxes toward that joint to find the first contact. The puzzle also checks support, closure, the exposed face of the carving and the side of the tassel. Plain stretchers accept equivalent orientations. The rendered ornament, edge mouldings and tassel are cosmetic. The game combines collision checks with guided steps. It does not search arbitrary paths or simulate woodworking tolerances.

The final push compares the moment of a horizontal force at two heights against the restoring moment of an empty rigid chair. The force is 0.32 times its weight, with a notional static friction coefficient of 0.55. A loss of balance produces a short, recoverable animation. The scratch marks, story and cat are fictional. This stylised model cannot predict the strength, durability or safety of real furniture.

本关采用简化的榫卯与刚体模型。挑战模式自动对齐目标接头的中心，玩家决定先后、朝向和入榫方向。纹样和红穗有朝向要求，装饰本身不参与碰撞。空载试推只比较倾覆趋势，不能据此判断家具承重与实际安全性。

## Files and credits

The chair, daybed, scale, gilded motifs, kitten, procedural audio and story were created for this demo. The four landscape and portrait backgrounds were created with OpenAI image generation. The game includes no measured heritage scans. The design draws on the joinery principles illustrated by Lan Mu in [offset stretchers](https://chinesejoinery.com/zh/joints/gan-cheng/) and [rear posts](https://chinesejoinery.com/zh/joints/yizi-houzu/). No STL meshes from those references are included.

The daybed draws on the [Baoshan folding bed described by Zhang Hui](https://m-news.artron.net/news/20260513/n1963994.html). Its two hinged wings, locking order and load tests are game inventions. The workshop takes inspiration from a discussion of levers in the *Mozi* ([Lan Qihui on the text](https://journal.ecjtu.edu.cn/hdjtdx/article/pdf/19930213#page=2)). The workshop's scale is an original illustration. Neither chapter claims a measured reconstruction or a specific inventor.

折榻的灵感来自湖北荆门包山楚墓出土的木床。双翼、转轴和试重机制均为游戏改编，不能用于判断实物承重。墨家工坊借用了《墨子·经说下》讨论的杠杆原理。游戏没有把这张床或这杆秤归为墨家发明。

- `joinery.js` contains the procedural model and geometry checks. Run `node check.cjs` to test the joints, the inverted seat and the two push positions.
- `puzzle.js` checks Hard poses and first contact. Run `node puzzle.test.cjs` to verify all 1,152 combinations of part, orientation and entry side at their reference stages, every side-piece order and both premature closures.
- `hard.js`, `hard.css` and `benchview.js` implement the workbench. `software.js` provides the CPU renderer.
- `daybed.js`, `bedview.js` and `journey.js` model, render and control the folding bed. Run `node fold.test.cjs` to test assembly, support, packing, saves and rotations against `fold.js`.
- `balance.js` draws the scale and checks moments. Run `node balance.test.cjs` to check the available weights, marks and saves.
- `chair.js`, `inlay.js`, `kitten.js` and `scene.js` render the 3D scene. The fixed views are pre-rendered from the same model.
- `game.js` handles bilingual instructions, progress and input. `music.js` synthesises the score and effects.
- [Three.js](https://threejs.org/) r160 is distributed under its [MIT license](assets/three.LICENSE.txt). That license applies to Three.js. This repository does not grant a general reuse license for the game or its artwork.
