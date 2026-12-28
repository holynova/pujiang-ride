# 浦江骑行 · Pujiang Ride (`v1.0.0`)

[English](README.en.md) · [在线试玩](https://pujiang-ride.xiaosang.cc/) · [18 处外滩江景图集](https://pujiang-ride.xiaosang.cc/Bund.html) · [GitHub 仓库](https://github.com/holynova/pujiang-ride)

基于 **Three.js** 与 **上海 GIS 数据** 构建的黄浦江东岸滨江 3D 骑行体验，从陆家嘴沿东岸绿道骑行约 **4.67 公里** 至塘桥渡口，隔江眺望外滩万国建筑群、北外滩与南外滩天际线。支持浏览器在线畅玩，也可直接双击单文件 [Pujiang.html](Pujiang.html) 离线运行。

![浦江骑行实时 3D 场景截图](assets/screenshot.png)

| 在线体验 | 手机扫码体验 |
| --- | --- |
| **在线地址**：<https://pujiang-ride.xiaosang.cc/><br>**外滩图集**：<https://pujiang-ride.xiaosang.cc/Bund.html><br>**源码仓库**：<https://github.com/holynova/pujiang-ride><br>**当前版本**：`v1.0.0`（建议使用开启硬件加速的 Chrome / Edge） | <img src="assets/qr.png" alt="浦江骑行在线体验二维码" width="140"> |

## 骑行时看外滩

开始页点 **看外滩**，从和平饭店对岸（910 米处）开始自动巡航。骑行时按 **B** 或点 **望江**，镜头从当前位置转向浦西；点 **车上看** 可从骑行道 1.62 米眼高望向对岸，点 **江面看** 可越过树木与护栏。点两侧箭头切换 **18 处沿江机位**，点倍率或滚动滚轮放大，再次按 **B** 返回车道正前方。

[18 处机位图集（本地）](Bund.html) · [在线图集](https://pujiang-ride.xiaosang.cc/Bund.html) · [车上视线与地图资料](docs/west.md)

[![隔江看外滩四联视图](docs/bund.jpg)](https://pujiang-ride.xiaosang.cc/Bund.html)

## 骑行与取景

点 **开始骑行** 后按住 `W` 踩踏，或点 **自动巡航** 沿江南行。系统自动跟随绿道弯道并在急弯前减速，支持道内横移、滑行与刹车，对向骑手会主动让行。到达塘桥渡口后结算里程与用时。车辆沿绿道前进，无自由驶离绿道、逆行或碰撞惩罚。

| 操作 | 按键 |
| --- | --- |
| 踩踏、刹车 | `W`、`S` 或上下方向键 |
| 左右移动车身 | `A`、`D` 或左右方向键 |
| 暂停或继续，切换巡航 | `空格`，`C` |
| 骑手、观景、俯瞰、江上跟拍 | `V`（后两种视角支持滚轮缩放） |
| 望江 / 返回车道正前方 | `B`（支持箭头切换 18 处机位与滚轮变焦） |
| 环顾、回正 | 鼠标或手指拖动，双击回正 |
| 跳到取景点，返回起点 | `M`，`R` |
| 隐藏界面，导出无车把照片 | `H`，`P` |
| 全屏，查看说明 | `F`，`?` |

触屏可按住屏幕下方的左右、刹车和踩踏按钮。点击 **路线** 可跳至 10 处沿线节点，并附带相近路段的外部实拍参考时间点（需联网）。

| [陆家嘴起点](docs/ride.jpg) | [东昌路回旋桥](docs/ramp.jpg) | [张家浜月亮桥](docs/moon.jpg) |
| --- | --- | --- |
| ![陆家嘴骑行视角](docs/ride.jpg) | ![东昌路回旋桥视角](docs/ramp.jpg) | ![张家浜月亮桥视角](docs/moon.jpg) |

## 还原范围与数据来源

起点取陆家嘴北侧、东方明珠东北方向的滨江骑行道，终点取塘桥渡口旁绿道弯口，依次经过浦东美术馆、东昌路渡口、杨家渡、老白渡、艺仓美术馆与张家浜。可从 [路线总览图](docs/route.jpg) 与 [WGS84 路线文件](data/route.geojson) 核对。

- **路线与投影**：采用 15 段东岸绿道自行车道按共享节点拼接，原线长 4,683.30 米，平滑后平面长 4,669.66 米（离散 Hausdorff 距离约 2.19 米）。采用 WGS84 横轴墨卡托本地米制投影（原点 121.5°E, 31.23°N，X 向东、Z 向南、Y 向上）。
- **浦西外滩补充层**：收录 1,009 条建筑分体、4 段岸线与 21 条码头线/面；重点地标按 OSM 编号替换通用楼体，涵盖江海关大楼、原汇丰银行大楼、和平饭店北楼、中国银行大楼、外滩 1–33 号、外白渡桥、上海大厦、白玉兰广场、人民英雄纪念塔、外滩信号台、外滩金融中心与复星艺术中心。详见 [浦西地图资料](docs/west.md)、[外滩北段](docs/bund-north.md)、[外滩南段](docs/bund-south.md)、[北外滩与苏州河口](docs/bund-creek.md)。
- **浦东基础建筑与地标**：包含 5,479 个建筑分体与 1,176 段地图街道，另建东方明珠、上海中心、环球金融中心、金茂大厦、上海国际会议中心、浦东美术馆、艺仓美术馆、南浦大桥、三座轮渡站、望江驿 6/7/8 号与滨江露台。详见 [建筑来源](docs/city.md)、[地标与船舶](docs/landmarks.md)、[立面](docs/facade-detail.md)、[绿化](docs/green-detail.md)、[道路与街具](docs/trail-detail.md)。
- **地图与素材署名**：
  - 绿道、岸线、路网及部分建筑来自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)（ODbL，[Geofabrik 上海快照](https://download.geofabrik.de/asia/china/shanghai.html)，2026-12-25）。
  - 建筑补充高度参考 Zheng 等人 [CBMF](https://doi.org/10.5281/zenodo.18595960)（CC BY 4.0，含 [3D-GloBFP](https://doi.org/10.5281/zenodo.11397014)）；远景树冠参考 [Meta / WRI CHMv2](https://registry.opendata.aws/dataforgood-fb-forestsv2/)（CC BY 4.0，源影像 © Vantor）。
  - [天空](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky)、[沥青](https://polyhaven.com/a/asphalt_02)、[草地](https://polyhaven.com/a/leafy_grass)、[混凝土](https://polyhaven.com/a/concrete_wall_004)与[灰泥](https://polyhaven.com/a/grey_plaster)材质来自 Poly Haven（CC0）。
- **实景对照说明**：本地勘景与 20 组机位参数见 [勘景笔记](docs/scouting.md) 与 [复拍相机参数](docs/comparison/cameras.json)。原视频截帧版权归原作者，仅限本地对照，未随本公开仓库或线上站点分发。

## 限制说明

- 楼体平面轮廓取自开放地图，部分楼高、立面细节、窗格、桥坡、防汛墙标高与树位为视觉估建。
- 浦西仅作隔江远景观赏，未开放独立可骑行路网。
- 参考影像年代（2021–2022）与地图快照（2026）存在时间差，场景仅供互动体验，不可用于现实导航或工程测量。

## 本地构建与验证

需 Node.js 22 及本机 Chrome（验证脚本使用 `playwright-core`）：

```powershell
npm.cmd ci
npm.cmd run build        # 构建单文件离线版 Pujiang.html
npm.cmd run build:web    # 构建 Cloudflare 静态发布目录 dist/
npm.cmd test             # 路线连续性、控制与全程巡航单测
npm.cmd run clearance    # 65,387 处三维静态净空扫描
npm.cmd run qa           # Chrome 桌面与模拟触屏端到端骑行验证
npm.cmd run bank         # 渲染 18 处江景 + 7 处车上视图并生成 Bund.html
npm.cmd run test:bank    # 望江跟随视角、缩放、触屏与返回车道验证
```

历史决策与逐次验证记录见 [decisions.tsv](decisions.tsv)。
