# 滨江建筑与街道

[建筑数据](../data/city.json)由 [city.py](../tools/city.py) 裁剪、匹配、过滤，[city.js](../src/city.js) 在浏览器中生成立面和屋面。场景以东经 121.5°、北纬 31.23° 为原点，用 WGS84 横轴墨卡托投影计算米制坐标，X 向东、Z 向南。

## 本段数据

建筑层包含 5,479 个分体，3,520 个来自 OSM，1,959 个来自 CBMF。分体可以是塔楼或裙房，同一栋楼可由多个分体组成。另有 1,176 段街道。单独制作的地标和三处渡口未计入本表。

| 高度字段 | 分体数 | 依据 |
| --- | ---: | --- |
| CBMF | 4,011 | 空间重叠匹配的模型高度或 CBMF 本身的估算高度 |
| levels | 740 | 地图楼层乘以估计层高 |
| model | 660 | 根据类别、面积、岸线距离和周边层高估建，含裙房和校正过的异常高度 |
| height | 63 | OSM 高度标签 |
| reference | 5 | 万豪侯爵酒店参考工程总高，汤臣一品按最高楼高度与层数推算四栋 |

道路使用 OSM 道路线和标签，缺失宽度时按道路等级估宽。为了避开水面与骑行道，地面街道在岸线和骑行道附近裁短。幕墙、窗格、反光、屋顶设备与门面按类型生成。塔楼形体和立面细节仍有误差，年代不同的数据也会出现错位。该模型适合从骑行视角看方向、街区尺度和轮廓，不能用来测量建筑或判断是否通行。

## 来源与参考

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。来自 [Geofabrik 上海快照](https://download.geofabrik.de/asia/china/shanghai.html)。
- Zheng 等人，[CBMF](https://doi.org/10.5281/zenodo.18595960) 上海数据，CC BY 4.0。高度包含 [3D-GloBFP](https://doi.org/10.5281/zenodo.11397014)。
- [上海市政府有关和平饭店的资料](https://www.shanghai.gov.cn/nw5827/20200905/0001-5827_632318.html)用于还原北楼的 19 米铜皮攒尖顶。[震旦大楼外观资料](https://www.biwuke.com/zdgjdl/)用于判断弧形金色幕墙。高度保留 OSM 分体标签。
- [汤臣集团公告](https://www.tomson.com.hk/file/announcement/tc/C_Ann_20060703.pdf)记载四栋住宅为 40 至 44 层。[瑞好项目资料](https://www.rehau.com/cn-zh/shanghaitangchenyipin)记载最高楼 153 米。[新鸿基楼盘资料](https://www.shkp.com/zh-CN/our-business/mainland-and-other-properties/shanghai-arch)与[季度刊](https://www.shkp.com/Content/Uploads/SHKPQuarterly/2020q2/sc/PDF/qty2020q2sc.pdf#page=17)用于判断滨江凯旋门的框架装饰。
- 万豪侯爵酒店用 OSM 裙房和 CBMF 的临江塔楼轮廓，按 [SOM 设计说明](https://www.somchina.cn/projects/%E4%B8%8A%E6%B5%B7jw%E4%B8%87%E8%B1%AA%E4%BE%AF%E7%88%B5%E9%85%92%E5%BA%97/)制作折面幕墙。高度与层数参照[中建八局工程资料第 2 页](https://damassets.autodesk.net/content/dam/autodesk/www/apac/zh-cn/images/aec-bim/pdf/2015-08.pdf#page=2)所述的总高 157.5 米、地上 39 层。

## 复现

工程自带裁好的数据，运行游戏无需 GIS 工具。更新线路后，可从项目根目录用本机已有的 GIS 环境执行以下命令。

```powershell
../huamu/.venv/Scripts/python.exe -X utf8 tools/city.py
```

依赖同级 huamu/cache 中的 shanghai-latest.osm.pbf 与 Shanghai.gdb。脚本排除已有独立模型、离岸或离线过近且无 OSM 佐证的 CBMF 轮廓，并对远景作简化。最后检查每个导出的建筑外环与路线中心线的间距，本版最小值为 4.31 米。此检查只覆盖建筑层的平面外环。

数据中 b 的记录依次为来源 ID、立面类型、高度、底部标高、显示楼层、估高方式、到路线的大致距离、平面轮廓。轮廓最外环在前，内部孔洞在后，每个环为交替排列的 X、Z 分米整数。r 保存估宽（米）与折线（分米）。ID 首字母 w、r 分别表示 OSM 线与关系，c 表示 CBMF。
