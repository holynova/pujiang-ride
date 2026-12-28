# 东岸骑行道分段核对

本次按[实骑视频](https://www.youtube.com/watch?v=Z2wpS-8cDXQ)中的可辨特征校正。视频从塘桥往陆家嘴，和游戏默认骑行方向相反。表中里程从游戏起点沿中心线累计，表示调整范围。视频有剪辑和转头，取景时间没有按恒速换算成 GPS 里程。

| 游戏里程（米） | 参考画面 | 主要调整 |
| --- | --- | --- |
| 0–475 | [17分32秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=1052s)、[18分00秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=1080s) | 红色跑道、灰色骑行道、纵向修补痕、内侧局部黑色矮栅 |
| 944–1169 | [14分53秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=893s)、[15分15秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=915s) | 分设不锈钢玻璃护栏、木扶手横杆护栏 |
| 1301–1544 | [14分21秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=861s) | 两侧花池挡墙、江侧斜头路灯 |
| 1545–1957 | [13分08秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=788s)、[12分20秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=740s)、[11分50秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=710s) | 窄坡道深色竖栏与银扶手、餐饮外摆区石材铺地、内侧反光隔离柱，取消并排红道 |
| 1965–2491 | [11分23秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=683s)、[10分57秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=657s)、[9分40秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=580s) | 东昌环道下穿与上跨段连续双道，浅绿密排竖板、内置木扶手、排水槽、桥下腹板和支墩；渡口侧补平台 |
| 2491–3218 | [9分10秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=550s)、[8分41秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=521s)、[7分44秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=464s)、[6分40秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=400s) | 红道向江侧分流，2541–3218 米主要保留灰色骑行道，杨家渡增隔离柱和铺地 |
| 3218–4015 | [5分19秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=319s)、[4分49秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=289s)、[3分36秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=216s) | 局部分道、白色挡墙和金属横栏、监控杆、限速提示、双联垃圾箱 |
| 4174–4236 | [2分37秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=157s) | 艺仓广场石材错缝、纵横排水沟和木面长凳 |
| 4277–4330 | [2分19秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=139s)、[2分14秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=134s) | 月亮桥白拱和冲孔侧板、内侧扶手、加宽灰色桥面，南端弯道布置摄像头、急弯牌、两盆绿植、垃圾箱和锥筒 |
| 4386–终点 | [1分31秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=91s)、[37秒](https://www.youtube.com/watch?v=Z2wpS-8cDXQ&t=37s) | 连续红灰双道、渡口前场铺地 |

在 `src/trail.js` 中定义分段、车道、场地和街具，在 `src/trail-detail.js` 中生成桥栏、桥面、沥青与排水槽。灰道宽 3.2 米，中心圆点直径约 5.4 厘米、间距约 28.7 厘米。它们和栏板节距、拱高、路灯间距均为画面估值。东昌渡口平台以简化侧台表示，未延伸出全部步行分支。红道离开骑行道视线后的独立走向、各街具精确桩号和未入镜的桥下结构仍待测绘核实。
