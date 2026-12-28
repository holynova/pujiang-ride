# 苏州河口及北外滩

[场景文件](../src/bundCreek.js)在游戏坐标系内生成桥梁与建筑，单位为米，X 轴向东，Z 轴向南。位置和外轮廓取自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 的 [Geofabrik 上海 PBF](https://download.geofabrik.de/asia/china/shanghai.html)。其中北纬 31.25° 以北的楼体超出原先建筑数据裁剪范围，本次直接从同一快照读取。塔楼轮廓在平面投影后以约 1 至 2 米容差简化，历史建筑保留朝向与外接尺寸，采用分段体块重建。

## 苏州河入江口

- [外白渡桥 w27498117](https://www.openstreetmap.org/way/27498117) 的南北端分别是 (−1373.1, −1645.7) 和 (−1344.4, −1750.2)。沿中心线算得约 108.37 米，该线包括接岸段。[虹口区桥梁档案](https://www.shhk.gov.cn/zjhk/001003/001003002/20140902/a423fff6-23fd-48a8-bf5d-ba5bf6a06a0e.html)给出的钢桥长 104.24 米、车行道宽 14 米、两侧步道各宽 3.6 米。模型采用地图中点与轴线，并按档案设置桥身尺寸。按[上海档案馆](https://www.shda.gov.cn/archives/gdxw/202601/t20260120_76430.html)记录的两跨不等高钢桁架布置变高度上弦、斜腹杆和桥顶交叉撑。桥面相对游戏地面高 4.8 米，接坡、腹杆数量、截面与桥墩形状按远景估算。
- [上海大厦 w488961017](https://www.openstreetmap.org/way/488961017) 据[虹口区《百老汇大厦》](https://www.shhk.gov.cn/zjhk/001003/001003002/20140602/3d312042-56de-4e7b-bd93-fe1e1647f4a7.html)设高 76.7 米，以砖色竖带、暗红首层、两翼外凸和中部连续退台体现轮廓。资料层数与 OSM 不完全一致，窗排与退台高度为模型分段。
- [浦江饭店 w293504494](https://www.openstreetmap.org/way/293504494) 和[俄罗斯领事馆 w24476069](https://www.openstreetmap.org/way/24476069) 按路口地块分别制作转折长翼和坡屋顶。参考[上海市文旅局北外滩建筑介绍](https://whlyj.sh.gov.cn/wbzx/20210812/aa63c88c3f6d446b877271735b2887a8.html)和[虹口区滨江线路介绍](https://www.shhk.gov.cn/xwzx/002008/002008040/20221128/95afb073-94c4-436c-9a28-d604e4599891.html)。背街面、角部构造、窗间距与屋面曲率为近似。

## 北外滩天际线

- [白玉兰广场办公塔 w442978949](https://www.openstreetmap.org/way/442978949) 采用 [SOM 项目资料](https://www.som.com/projects/sinar-mas-centre-formerly-white-magnolia-plaza/)的 319.5 米、66 层。[塔冠与幕墙设计介绍](https://www.haoersai.com/index.php/home/solution_detail/?id=51&pid=12)提及的七瓣钢构和上部曲面以弧形围护和逐段内收的楼层轮廓表示。[W 酒店 w442978944](https://www.openstreetmap.org/way/442978944) 按地图所列 172 米、39 层建模。裙房 w1318376929、w1318376930 的高度和分缝仅作视效估计。
- [上海港国际客运中心](https://gkzx.portshanghai.com.cn/gsgk/index.jhtml)的港务楼和沿江玻璃楼采用 OSM w534041306、w534041358、w534041361、w534041354、w534041351、w534041348、w534041345 的底面。依据[虹口区滨江介绍](https://www.shhk.gov.cn/xwzx/002006/20130717/d3e87b87-1e79-451e-b17d-18cb8ce5d02d.html)，把 w534041320、w534041323 两侧窄体与 w534041326 跨中体量拟作音乐之门，增加横架和三处悬吊舱。具体单体对应、净跨、舱形、楼层高度和颜色有待现场复核。
- 场景内按 OSM 编号剔除 17 个对应的通用楼体或楼体分段。幕墙反光取游戏天空与近似地平线，未逐窗反射真实邻楼。所有建筑服务于浦东岸的隔江骑行和取景，未制作楼内空间或独立可骑行的浦西路网。

