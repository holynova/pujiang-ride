# 滨江骑行道绿化校对

以 [Wei’s Travel 北向骑行实录](https://www.youtube.com/watch?v=Z2wpS-8cDXQ) 为参照。原片左手通常临江，游戏从陆家嘴南下时在右手。里程按游戏路线累计，表中时间是抽看画面的定位点。剪辑、骑行速度和相机朝向会改变两者的对应关系。

| 南行位置 | 实录画面 | 场景处理 |
| --- | --- | --- |
| 陆家嘴临江弯道至望江驿 6 号 | [18:24](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=1104s)、[18:06](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=1086s)、[18:00](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=1080s)、[17:47](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=1067s) | 江侧跑道旁有连续黄、红、紫花带，内侧随转弯交替出现红梢、黄绿和深绿矮篱。靠驿站改成低篱，在台阶前留出入口。 |
| 浦东美术馆与滨江露台 | [14:15](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=855s)、[13:36](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=816s) | 以浅色挡墙、木本色块、球形修剪灌木为主。建筑前收窄花坛，给楼梯、廊桥和观景面留空。 |
| 东昌路北侧街道及栈桥 | [12:08](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=728s)、[11:50](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=710s)、[10:57](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=657s) | 街侧红梢篱、落叶树池、白色花箱呈三层。另一侧为常绿乔木和修剪灌木。栈桥折返处撤掉会穿入上层桥面的树。 |
| 东昌绿地至杨家渡 | [09:20](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=560s)、[09:10](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=550s) | 弯道内侧连续红绿篱。跑道分离后，树列跟随跑道边线，分隔草地中放少数大树。 |
| 杨家渡、老白渡 | [05:41](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=341s)、[04:49](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=289s)、[04:22](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=262s)、[04:04](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=244s) | 园路上的红色、嫩绿球灌分组布置。高挡墙顶加红梢篱。老白渡陆侧以深绿色高篱遮挡，江侧改为草坡、疏林和带状地被。 |
| 艺仓广场与张家浜 | [02:45](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=165s)、[02:37](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=157s)、[02:14](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=134s)、[02:08](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=128s) | 方形树池、三脚支撑与浅黄绿篱沿广场边缘布置。桥头靠垃圾箱有常绿树，过横向步道后在另一侧补橙黄色包边的红花境。 |
| 塘桥 | [01:31](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=91s)、[01:22](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=82s)、[01:02](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=62s) | 江侧为支撑落叶树和分段绿篱，陆侧为常绿树列与橙褐色树盘。通风设施前的弯道有高草、干穗与暗色草根。 |

## 模型范围

- `src/grove.js` 管理里程、道路横向偏移、树池、花带和局部草坡。近景每 120 米一组，按骑手距离控制绘制。两条路径的分隔宽度复用道路函数 `walkOffset`。
- `src/plants.js` 生成带收分的枝干、末级细枝、曲面叶簇、三脚支撑、树盘、花朵和弧形草叶。纹理由固定随机种子绘制，视频像素没有贴进模型。较远的林带沿用原项目的交叉树片。
- 画面只能判断相对高度、形状、疏密和季节色调。树种名称用于区别模型形态，树木位置、树高、株距、修剪尺寸及草坡高度均为估计。花带色块采用重复节奏，无法据此确认当下养护状态。
