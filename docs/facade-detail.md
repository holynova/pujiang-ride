# 滨江立面复核

取景依据为阿为逛世界 Wei's Travel 在 2021 年发布的[浦江东岸骑行实录](https://www.youtube.com/watch?v=Z2wpS-8cDXQ)。下表按游戏里程由北至南排列。视频骑车人向北，车头左侧通常临江。里程按游戏的路线中心线估算，主要用来重新找到观察点。视频没有给出每一帧的相机位置、焦距或畸变参数。

| 游戏观察点 | 实拍片段 | 可核对的建筑特征 | 仍有差异的部分 |
| --- | --- | --- | --- |
| 约 976 米，斜看浦东美术馆 | [15:38](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=938s) | 白色连桥、南侧通高玻璃、临江两条大镜面。桥下能见分缝、灯槽与桥墩基座。 | 片中有临时施工围挡，游戏展示开放后的廊桥。两个观察点存在横向偏移。 |
| 约 1402 米，向北看江侧 | [13:27](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=807s) · [13:36](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=816s) | 五段黄墙山花、瓦面、圆形百叶与落地门窗。 | 从坡道顺序和沿江地块宽度推定位置，山墙进深与墙边绿化间距需实测。 |
| 约 1745、1786、1800 米，向北看江侧 | [12:14](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=734s) · [12:17](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=737s) · [12:20](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=740s) · [12:28](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=748s) | 折伞、玻璃风挡、白木花箱、餐桌、格纹篷和菜单立牌。 | 按沿街总宽分店，招牌和菜单为示意。门店与展陈随年份变化。 |
| 约 2156 米，东昌栈桥向北 | [10:57](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=657s) | 右侧低楼红顶白拱廊、高层圆角玻璃、楼板边缘和内凹阳台。 | 住宅立面按轮廓分段，分户尺寸与朝向未逐户核实。 |
| 约 4192 米，馆前广场向北 | [02:37](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=157s) · [02:45](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=165s) · [03:00](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=180s) | 艺仓首层落地玻璃、红檐、黄色展览图形、浅灰墙带与细斜撑，另一侧是黑白两层展亭。 | 展览图形为按当时配色绘制的简化标识。展亭、平台、窗间距和悬挑深度按图估计。 |
| 约 4290 米，张家浜桥向北 | [02:19](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=139s) | 艺仓南端横窗、远处暗色办公楼的凹槽和酒店白色横带。 | 远处办公楼轮廓、遮挡和相对角度仍有差异。 |

## 模型与材质

三组商铺和山墙位置沿用或参照 OSM 地块 `w964420090`、`w964420091`、`w160074079`，在 `src/cafe.js` 中按路线方向搭建。住宅和办公楼细部在 `src/city.js` 中沿地块每段外墙生成，东昌白拱廊对应 `w964405396`、`w964405397`。两座美术馆及展亭在 `src/landmarks.js` 中单独建模。

`src/facades.js` 用场景天空纹理计算随视角变化的反光。玻璃下部的树色与天际线来自着色器估算，无法准确映出每棵树、车辆或对面的建筑。可配合[路线勘景记录](scouting.md)核对数据来源。
