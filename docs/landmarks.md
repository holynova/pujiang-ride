# 黄浦江骑行地标与船舶

[地标几何](../src/landmarks.js)与[江面船只](../src/boats.js)由 Three.js 在本地生成。地标定位取自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL，使用 [Geofabrik 上海快照](https://download.geofabrik.de/asia/china/shanghai.html)。下表保留 OSM 编号，方便按同一轮廓复核。文中的距离单位为米。

## 地标建模依据

| 建筑与地图编号 | 核对过的特征及出处 | 仍为近似的部分 |
| --- | --- | --- |
| 东方明珠 w40778038 | [上海市土木工程学会](https://www.cnssce.org/50/201308/1220.html)给出的三座球体直径依次为 50、45、14，三根斜撑直径 7，主柱直径 9。[解放日报](https://www.jfdaily.com/wx/detail.do?id=12785)介绍了斜撑和球体结构。 | 球面分缝、中间五座小球、天线分节和塔基 |
| 上海中心 w165792123 | [Gensler 幕墙论文](https://www.gensler.com/uploads/document/242/file/Shanghai_Tower_Facade_Design_Process_11_10_2011.pdf)与[参数化设计论文](https://global.ctbuh.org/resources/papers/download/1006-the-parametric-design-of-shanghai-towers-form-and-facade.pdf)给出 632 米、旋转 120°、顶部收至底部 55% 的参数。 | 圆角三角形截面曲率、冠部开口与玻璃 |
| 环球金融中心 w10691100 | [KPF 项目说明](https://www.kpf.com/project/shanghai-world-financial-center)与[业主设计说明](https://www.swfc-shanghai.com/up_pdf/1318565882_17134.pdf#page=8)用于设置 492 米高度、方形底面和倒梯形通风口。 | 通风口上下沿位置、折面与幕墙分格 |
| 金茂大厦 w376075961 | [SOM](https://www.som.com/projects/jin-mao-tower/)介绍 88 层、约 420 米和宝塔式退台。模型高度采用 OSM 的 420.5。 | 各段层数、檐口进深与塔尖 |
| 上海国际会议中心 w40778072 | [上海市会展业公共信息服务平台](https://expo.sww.sh.gov.cn/browser/detail.jspx?code=402881e144722a710144762b4a07000c)及[外墙项目介绍](https://www.zhongnan.com.cn/landscape3/)中的两座玻璃球、白色墙体和金属骨架。 | 球半径、裙楼高度、玻璃拼图和弧面立面 |
| 浦东美术馆 w803292747 | [馆方资料](https://museumofartpd.org.cn/en/mediadetail?id=86)给出山东白麻、长 53 米的二层廊桥、长 53 米且净高分别为 6 与 11 米的镜厅。[穿越美术馆实景](https://sghexport.shobserver.com/html/baijiahao/2022/12/26/929643.html)用于辨认立面与廊桥。 | 廊桥落点取骑行线约 933 米处，墩位、平台、台阶与净空按画面布置 |
| 艺仓美术馆 w189577232 | [和作结构](https://and-structure.com/ch/project-31)和[大舍项目说明](https://www.archina.com/index.php?a=show&g=works&id=122&m=index)介绍煤仓旧结构、屋顶桁架、悬挂楼板和交叉拉杆。 | 立面窗格、层高、悬挑尺寸、招牌与支撑间距 |
| 江海关大楼 w178407318 等 | [上海市住建委资料](https://m.thepaper.cn/newsDetail_forward_17096553)与[上海市政府新闻办介绍](https://finance.sina.cn/2022-02-13/detail-ikyakumy5753333.d.html?wm=3049_0015)用于确定 76.2 米钟楼、四向钟面和四柱门廊；钟亭顶增加阶梯式四坡攒尖塔冠与塔座壁柱。 | 旗杆、石材、塔冠细部、钟面细节和时刻 |
| 原汇丰银行大楼 r2380996 | [立面照明案例](https://www.elicht.com/view/100309.html)与[建筑讲义](https://const-infobank.org/wp-content/uploads/2020/12/SH-gen-overview.pdf#page=17)用于识别五层主体、中部七层、穹顶、六柱门面、首层三座券拱入口和内凹三角山花。 | 穹顶曲率、采光亭细部、山花浮雕、进深、窗距及屋面 |
| 南浦大桥 w729895038 | [上海市交通委](https://jtw.sh.gov.cn/jyjabljg/20210830/25d7be09072147f691a678f30f3515b4.html)和[上海市土木工程学会](https://www.cnssce.org/50/201308/1188.html)给出主桥长 846、跨径 423、塔高 154、桥宽 30.35 和扇形索面。 | 塔位依据桥面中心线推定，拉索为远景可见性加粗。螺旋匝道和引桥只表现远景走向，未还原全部互通 |

## 船与航迹

[上海发布](https://www.shio.gov.cn/TrueCMS/shxwbgs/ywts/content/7c6f1d31-46bb-4033-b8d1-af9b1a6398d9.html)介绍双层客渡的客舱和观景平台。[上海市旅游行业协会](https://www.shtour.org/OO0711)、[人民网](https://sh.people.com.cn/n2/2024/0823/c134768-40953884.html)和[中国航海学会](https://www.cinnet.cn/zh-hans/xsjl/hhkp/kpzsc/133-ge-chong-chuan-bo-shi-yong-jie-shao.htm)提供游船、渡船、货船形态参考。

模型有观光游船、双层客渡、散货船、集装箱驳船四种。外观、船长、吃水、速度和尾流为模拟值。沿 [course.json](../data/course.json) 的江岸多边形选取控制点，生成两条相反方向的平滑路径。游戏中的客渡也沿江行驶，现实中的[东金线等航线](https://www1.meet-in-shanghai.net/cn/traffic/dock-112479/)横渡黄浦江。这里没有使用实时船位、航道测深或班次数据。
