# 外滩南段与南外滩的地图复核

[bundSouth.js](../src/bundSouth.js) 直接读取 [地图建筑层](../data/city.json) 的投影外环。坐标沿用 [原有空间基准与数据来源](../README.md)，地图由 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 提供。临江面选取具体边段，以边长排布门窗、石柱和檐口。31 个建筑轮廓合为三组，实体与玻璃各占一个网格。

## 外滩历史街区

按 [上海市民政局的逐号建筑介绍](https://mzj.sh.gov.cn/lnb-wsws/20200518/MZ_LNB12_9104.html) 辨认风格和临江轮廓。以下高度是主体檐口的游戏设定，未计上方风亭、女儿墙和穹顶。原始楼层标签与历史资料不完全一致，按外观可见分层处理。

| 中山东一路 | 地图编号 | 檐口估高 | 沿江可见特征 |
|---|---|---|---|
| 1 号亚细亚大楼 | w178410323 | 33.5 米 | 七层、四根石柱、入口与压顶 |
| 2 号上海总会 | w178410325 | 23.2 米 | 中部六柱、两端风亭 |
| 3 号原有利大楼 | w178408816 | 32.8 米 | 端部塔亭、浅褐分层石材 |
| 5 号原日清大楼 | w178408821 | 29.5 米 | 横向挑檐和上层窗带 |
| 6 号原中国通商银行 | w178408827 | 20 米 | 尖顶、浅色边框及深色砖墙 |
| 7 号原大北电报公司 | w178408810 | 25.5 米 | 双侧暗色穹顶和分段石材 |
| 9 号轮船招商局 | w178408820 | 15.3 米 | 三层红墙、浅色券拱 |

街区后方的外滩中心 w10726438 采用地图标高 198.9 米。参考 [外滩中心年报照片](https://www.bundcenter.com/uploads/BCI_Annual_Report_2022_27edadb18a.pdf#page=14) 和[金顶皇冠介绍](https://www.chinaqw.com/news/2005/1018/68/2395.shtml) 搭建竖向窗带、退台和分瓣冠顶。瓣数和折面角度为远景估计。

## 外滩金融中心及十六铺

- 双塔 w447024809、w447024817 依据 [BFC 官网](https://www.bfcsh.com/) 取 180 米。北区 w447024801、802、808、813、814、815 与商业裙房 w520214805、806 沿用地图层的推算高度，参考 [建筑摄影与材料介绍](https://worldarchitecture.org/architecture-news/cvepm/foster_partners_and_heatherwick_studio_wrap_bund_finance_centre_in_shanghai_with_bronze_fins.html) 增加铜色竖肋、横向腰线和深色玻璃。
- 复星艺术中心 w520214798 带有负图层标签，原有地面建筑索引过滤了此轮廓。此处从同一份 OSM 缓存提取原始投影外环，单独恢复地面体量，移除遮挡该处的邻近 CBMF 分体 c492478、c492483。[馆方](https://www.fosunfoundation.com/zh/fosun-foundation-shanghai) 说明地上有四层，三层金色幕帘可转动。场景截取静止状态，幕帘曲线和高度为估计。
- 久事大厦 w206160228 按 [项目说明](https://he-fa.com.cn/cases/111.html) 调整至 168 米，沿弧形外墙布置通透玻璃和三段空中花园窗带。外滩英迪格酒店 w142741996 与上海供销大厦 w447126698 沿用地图层的楼层估高，补齐竖向装饰和层间带。

## 老码头与董家渡

老码头周边按 w859488820 至 w859488827 八个沿岸分体布置砖色仓栈立面。[解放日报](https://www.jfdaily.com/wx/detail.do?id=414831) 记载当地历史仓库与改造情况。这里按街区质感表现，未把八个地图分体逐一对应到历史仓库编号。

董家渡天主堂 w206159773 参考 [上海市文旅推广网](https://www.meet-in-shanghai.net/cn/shanghai-cultural-relics-protection-unit/dongjiadu-catholic-church-616977/) 恢复山墙、双塔和中央钟面。南向正立面从浦东岸部分角度受其他建筑遮挡。建筑内部、钟面文字、窗雕和机械装置没有逐一建模。
