# 浦江骑行项目交接

## 项目位置

本地目录为 `G:\code\pujiang-ride`。工作区根目录为 `G:\code`。先阅读根目录的 `AGENTS.md`、`PROJECTS.md` 和本项目的 `README.md`。

## 当前状态

项目是 Three.js 与 GIS 驱动的离线骑行游戏。从陆家嘴沿黄浦江东岸骑行至塘桥，路线约 4.67 公里。已加入浦西外滩、北外滩、南外滩建筑和岸线。已有 18 处沿江取景、20 组实景复拍对照及两部实机短片。

- `Pujiang.html` 是可直接双击打开的离线游戏，建议使用开启硬件加速的 Chrome 或 Edge。
- `Bund.html` 是江景图集，图片可跳转至游戏对应机位。
- `Compare.html` 是实景对照图集，原视频链接需要联网。
- `Bund.mp4` 和 `Pujiang.mp4` 是 1080p 实机勘景短片。
- `Pujiang-Field.zip` 包含游戏、图集和图片，解压后保持相对目录结构。

## 操作

开始页点「看外滩」进入巡航。骑行时按 B 切换望江，面板可切换「车上看」和「江面看」，箭头切换机位，倍率按钮或滚轮缩放。W 踩踏，S 刹车，A/D 横移，空格暂停，C 巡航，V 切换视角，P 保存照片。更多操作见 README。

## 代码和数据

- `src/route.js` 管理路线与运动，`src/game.js` 管理输入和状态，`src/world.js` 管理渲染与相机。
- `src/city.js` 生成通用建筑，`src/landmarks.js` 和 `src/bundNorth.js`、`src/bundSouth.js`、`src/bundCreek.js` 生成地标。按地图编号排除重复楼体。
- `src/west.js` 生成浦西岸线、部分地标和码头，`src/riverView.js` 定义望江相机。
- `data/course.json` 保存路线与水岸投影数据，`data/city.json` 和 `data/puxi.json` 保存建筑分体。坐标使用米制，X 向东、Z 向南、Y 向上。
- `tools/west.py` 提取浦西地图数据。数据来源及估建说明见 `docs/west.md`、`docs/bund-north.md`、`docs/bund-south.md`、`docs/bund-creek.md`。
- `tools/build.mjs` 将代码、材质和数据打包到游戏 HTML。修改源文件后重新构建，避免直接编辑生成的 HTML。

## 本地构建和验证

在项目目录使用 PowerShell。开发环境需要 Node.js 22、Chrome 和 FFmpeg。依赖缺失时先运行 `npm.cmd ci`。

```powershell
Set-Location G:\code\pujiang-ride
npm.cmd run build
npm.cmd test
npm.cmd run clearance
npm.cmd run qa
npm.cmd run test:bank
npm.cmd run test:compare
```

需要更新生成产物时，在构建后按需运行

```powershell
npm.cmd run bank
npm.cmd run compare
npm.cmd run film:bank
npm.cmd run film
node tools/portable.mjs
```

`bank` 和 `compare` 调用本机 Chrome。影片生成依赖 FFmpeg。GIS 重建还依赖相邻 `huamu` 项目的 Python 环境与原始地图缓存，详见 README。普通构建使用已有裁剪数据。

## 验证记录与限制

2026-12-28 接手并完成近景视线与外滩历史建筑轮廓修整：
- 排查全部 18 处江景机位的「车上看」视角，将原 748 / 930 / 4580 米（分别被单株远景树片、浦东美术馆廊桥楼梯墙体、塘桥渡口站房严重遮挡）调整为 765 / 910 / 4525 米，并将开始页「看外滩」默认起点改为 910 米。
- 修复 `src/plants.js` 与 `src/grove.js` 中三维乔木枝干弯折处开盖露空及 3925–4132 米涂白树干与倾斜树干错位穿模问题；为 `src/cafe.js` 1406 米黄墙山花建筑补齐两侧开窗、壁柱与勒脚。
- 细化 `src/landmarks.js` 江海关大楼阶梯式四坡攒尖塔冠与塔座壁柱、原汇丰银行大楼首层三座券拱入口、内凹山花浮雕及穹顶采光亭细部，以及 `src/bundNorth.js` 外滩 17 号原字林西报屋顶对称巴洛克双角亭与和平饭店铜顶收头。
- 重新构建 `Pujiang.html`，重新生成 `Bund.html`、25 张 `docs/west/*.jpg`、`docs/bund.jpg` 和 `Pujiang-Field.zip`（53 项校验通过）。通过 `npm.cmd test`、`npm.cmd run clearance`（65,387 探针、711 网格、6,067,810 三角形、0 实体接触）、`npm.cmd run qa`、`npm.cmd run test:bank`、`npm.cmd run test:compare`。

仍存在的限制：
- 本次未重新渲染 20 组 `docs/comparison/*.jpg` 实景对照图（`npm.cmd run compare`）和两部 1080p 短片 `Bund.mp4` / `Pujiang.mp4`（`npm.cmd run film:bank`、`npm.cmd run film`）；其中 `Bund.mp4` 片段起始里程与新机位略有差异且仍为改轮廓前画面，后续如有需要可直接按上述命令重录。
- 车上视角在 1560 米（临江餐饮与树列）、1890 米（东昌路北侧树列）、2460 米（东昌路渡口站房后方）等路段仍保留真实岸边建筑与林荫遮挡，需切换「江面看」越过前景。
- 地图来源包括 OpenStreetMap 和 CBMF。楼体平面位置来自地图数据，部分高度由模型或楼层推算，立面、树位、岸墙标高及相机目标存在估建。实景复拍缺少镜头标定，机位为近似值。浦西目前只供远景观看，没有独立骑行路网。场景不可用于导航或工程测量。

## 后续工作建议

如需同步刷新宣传与对照素材，可按需运行 `npm.cmd run compare`、`npm.cmd run film:bank`、`npm.cmd run film` 及 `node tools/portable.mjs`。后续可继续结合有授权的实景照片或测量资料微调外滩南段与北外滩局部立面材质，并在补充资料时记录来源、日期与尺度。
