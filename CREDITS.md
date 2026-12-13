# 踏尘 · 雁回关 | 制作与署名

《七骑争关》是《踏尘》的竞速版本。网页中的骑手外形由代码生成，动作由关节和布料动画驱动。赛道、建筑、交互、音效和配乐由本项目制作。素材核对日期为 2026-12-13，日期采用来源记录的 UTC 日期，授权说明页未注明发布日期。首屏可查看署名。

## 马匹和动作

[Friesian Horse](https://vinish.dev/free-3d-models/horses) by [vinish.dev](https://vinish.dev/free-3d-models/)（2026-11-22），采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。[原始 GLB](https://vinish-models.pages.dev/horses/friesian-horse.glb) 对应 `assets/models/steed.glb`，内含骨骼与待机、步行、小跑、疾驰、扬蹄等动作。运行时调整马匹材质、颜色和装备，复用骨骼制作敌骑，混合动作并修正跳跃时的关节，添加原创鞍具、缰绳与人物。署名仅说明来源，不代表原作者认可本游戏。

## 环境与衣料

下列资源采用 [Poly Haven CC0](https://polyhaven.com/license)，已转为适合浏览器的 WebP。以 N 结尾的文件为相应材质的法线贴图，帮助表面呈现凹凸感。

| 文件名（assets/textures） | 原始来源 | 作者 | 日期 |
|---|---|---|---|
| dirt, dirtN | [Brown Mud Rocks 01](https://polyhaven.com/a/brown_mud_rocks_01) | Rob Tuytel | 2018-06-18 |
| leaves | [Brown Mud Leaves 01](https://polyhaven.com/a/brown_mud_leaves_01) | Rob Tuytel | 2018-06-18 |
| pave, paveN | [Cobblestone Floor 001](https://polyhaven.com/a/cobblestone_floor_001) | Rob Tuytel | 2020-07-23 |
| trunk | [Chinese Cedar Bark](https://polyhaven.com/a/chinese_cedar_bark) | Charlotte Baglioni | 2024-06-06 |
| rock, rockN | [Rock Wall 13](https://polyhaven.com/a/rock_wall_13) | Amal Kumar | 2025-02-18 |
| brick | [Castle Brick 01](https://polyhaven.com/a/castle_brick_01) | Rob Tuytel | 2019-11-01 |
| wood | [Weathered Planks](https://polyhaven.com/a/weathered_planks) | Dario Barresi, Dimitrios Savva | 2022-11-15 |
| day | [Qwantani Morning (Pure Sky)](https://polyhaven.com/a/qwantani_morning_puresky) | Jarod Guest | 2025-08-15 |
| evening | [Qwantani Sunset (Pure Sky)](https://polyhaven.com/a/qwantani_sunset_puresky) | Greg Zaal, Jarod Guest | 2025-09-12 |
| crag, cragN | [Rock Boulder Cracked](https://polyhaven.com/a/rock_boulder_cracked) | Dario Barresi, Dimitrios Savva | 2022-05-03 |
| slate | [Roof Slates 02](https://polyhaven.com/a/roof_slates_02) | Rob Tuytel | 2019-07-18 |

`spray.webp`（枫叶）、`weave.webp`（鹤纹织锦）、`reed.webp`（草叶）和 `armor.webp`（甲片、皮革与铜饰）为本项目于 2026-12-13 使用 OpenAI 图像生成工具制作。其余纹理使用程序绘制。

## 引擎与字体

- [Three.js 0.180.0](https://www.npmjs.com/package/three/v/0.180.0)（2025-09-03），含 GLTFLoader 和几何工具。[MIT](https://github.com/mrdoob/three.js/blob/r180/LICENSE) 许可与版权声明保留在 `assets/vendor/engine.js` 开头。
- [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng)，Copyright 2018 The Ma Shan Zheng Project Authors。使用 Google Fonts 字形子集，源字体[仓库记录](https://github.com/google/fonts/commit/406197b91ff39a93061c2c2eeaee67ddf2ae1f0d) 日期为 2026-07-23。[SIL Open Font License 1.1](https://github.com/google/fonts/blob/main/ofl/mashanzheng/OFL.txt) 全文保留在 `assets/fonts/OFL.txt`，字体数据为 `assets/fonts/brush.font`。

## 发布范围

公开运行包仅含上列依赖，模型、贴图、字体和引擎通过独立的 Release 提供，文件校验值见 [runtime.json](tools/runtime.json)。网页和公开运行包均未嵌入第三方商业游戏的原图、角色模型、动作文件或提取的游戏数据。

造型参考来自 S-GAME [《影之刃零》官网「媒体下载 · 概念美术」](https://pbz.s-game.cn/zh-CN/)（单图未标注发布日期）。相关角色与美术权利归原权利人所有。S-GAME 相关资料在本项目中标注为「仅供个人同人使用，禁止分发/商用」。本项目为非官方作品。
