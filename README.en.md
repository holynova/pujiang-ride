# Pujiang Ride · 浦江骑行 (`v1.0.0`)

[中文](README.md) · [Play Online](https://pujiang-ride.xiaosang.cc/) · [18 Bund Views](https://pujiang-ride.xiaosang.cc/Bund.html) · [GitHub Repo](https://github.com/holynova/pujiang-ride)

An offline-capable **Three.js + GIS** 3D cycling experience along Shanghai's Huangpu River East Bank, covering **4.67 km** from Lujiazui to Tangqiao Ferry with live views across the river to the historic Bund, North Bund, and South Bund skylines. Play directly in the browser or open the self-contained [Pujiang.html](Pujiang.html) offline.

![Pujiang Ride real-time 3D scene screenshot](assets/screenshot.png)

| Live Demo | Scan on Mobile |
| --- | --- |
| **Live App**: <https://pujiang-ride.xiaosang.cc/><br>**Bund Gallery**: <https://pujiang-ride.xiaosang.cc/Bund.html><br>**Repository**: <https://github.com/holynova/pujiang-ride><br>**Version**: `v1.0.0` (hardware-accelerated Chrome / Edge recommended) | <img src="assets/qr.png" alt="Pujiang Ride live demo QR code" width="140"> |

## Cross-River Bund Views

Click **看外滩** on the title screen to start cruising opposite the Peace Hotel (at 910 m). While riding, press `B` or tap **望江** to swing the camera toward Puxi: switch between **车上看** (eye-level 1.62 m on the bike lane, keeping real trees and railings in the foreground) and **江面看** (elevated river camera clearing shoreline obstacles). Use the arrows to jump across **18 curated waterfront viewpoints**, zoom with the scroll wheel or multiplier button, and press `B` again to return to the bike lane.

[Bund Gallery (Live)](https://pujiang-ride.xiaosang.cc/Bund.html) · [Local Gallery](Bund.html) · [West Bank GIS Notes](docs/west.md)

[![Four cross-river Bund views rendered in-engine](docs/bund.jpg)](https://pujiang-ride.xiaosang.cc/Bund.html)

## Riding & Controls

Click **开始骑行** and hold `W` to pedal, or select **自动巡航** for automatic southbound cruise. Steering follows the mapped greenway curves with automatic slowing on tight bends, lateral lane shifting, braking, and yielding oncoming riders. The ride follows the cycleway centerline with no off-path riding or collision penalties.

| Action | Key |
| --- | --- |
| Pedal / Brake | `W`, `S` or Up / Down arrows |
| Shift laterally in lane | `A`, `D` or Left / Right arrows |
| Pause or resume / Toggle cruise | `Space`, `C` |
| Cycle cameras (Rider, Scenic, Overhead, River Follow) | `V` (scroll wheel adjusts overhead/river distance) |
| Toggle Bund cross-river view | `B` (arrow buttons jump 18 stops, scroll zooms) |
| Look around / Recenter | Drag with mouse or touch, double-click to reset |
| Open route map (10 stops) / Restart | `M`, `R` |
| Toggle HUD / Save clean photo | `H`, `P` |
| Fullscreen / Help | `F`, `?` |

Touch devices get on-screen steer, brake, and pedal controls. The route sheet lists 10 jump points along the corridor alongside reference timestamps to real-world cycling/walking footage (external links).

| [Lujiazui Start](docs/ride.jpg) | [Dongchang Spiral Ramp](docs/ramp.jpg) | [Zhangjiabang Moon Bridge](docs/moon.jpg) |
| --- | --- | --- |
| ![Lujiazui start rider view](docs/ride.jpg) | ![Dongchang spiral ramp view](docs/ramp.jpg) | ![Zhangjiabang moon bridge view](docs/moon.jpg) |

## Scope & Data Provenance

The route starts northeast of the Oriental Pearl Tower in Lujiazui and runs south past the Museum of Art Pudong, Dongchang Road Ferry, Yangjiadu, Laobaidu, Modern Art Museum Shanghai, and Zhangjiabang to Tangqiao Ferry. See [route overview](docs/route.jpg) and [WGS84 GeoJSON](data/route.geojson).

- **Route & Projection**: 15 contiguous OpenStreetMap cycleway segments stitched by shared nodes (4,683.30 m raw; 4,669.66 m smoothed, ~2.19 m discrete Hausdorff delta) in a local WGS84 Transverse Mercator meter grid centered at 121.5°E, 31.23°N (X east, Z south, Y up).
- **Puxi Bund Layer**: 1,009 supplemental building footprints, 4 shoreline quays, and 21 piers/pontoons, with custom procedural models replacing generic blocks by OSM ID—including Customs House, Former HSBC Building, Peace Hotel, Bank of China, Bund Nos. 1–33, Waibaidu Bridge, Broadway Mansions, Sinar Mas Plaza, Monument to the People's Heroes, Bund Signal Tower, BFC Twin Towers, and Fosun Foundation. Details in [docs/west.md](docs/west.md), [docs/bund-north.md](docs/bund-north.md), [docs/bund-south.md](docs/bund-south.md), and [docs/bund-creek.md](docs/bund-creek.md).
- **Pudong Base City & Landmarks**: 5,479 building footprints, 1,176 street segments, plus custom landmarks (Oriental Pearl Tower, Shanghai Tower, SWFC, Jin Mao Tower, Shanghai International Convention Center, MAP, Modern Art Museum, Nanpu Bridge, three ferry stations, and riverside pavilions). Details in [docs/city.md](docs/city.md) and [docs/landmarks.md](docs/landmarks.md).
- **Attribution**:
  - Cycleway, shorelines, roads, and building footprints: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL, Geofabrik Shanghai extract, 2026-12-25).
  - Building heights supplemented by [CBMF](https://doi.org/10.5281/zenodo.18595960) (Zheng et al., CC BY 4.0, including [3D-GloBFP](https://doi.org/10.5281/zenodo.11397014)); distant canopy from [Meta / WRI CHMv2](https://registry.opendata.aws/dataforgood-fb-forestsv2/) (CC BY 4.0, source imagery © Vantor).
  - Sky and surface textures (`asphalt_02`, `leafy_grass`, `concrete_wall_004`, `grey_plaster`, `kloofendal_38d_partly_cloudy_puresky`) from [Poly Haven](https://polyhaven.com/) (CC0).
- **Field Scouting**: Scouting notes and camera parameters live in [docs/scouting.md](docs/scouting.md) and [docs/comparison/cameras.json](docs/comparison/cameras.json). Third-party reference video frames remain strictly local and are excluded from the public repository and web deployment.

## Limitations

- Building footprints follow open map data, while many heights, facade details, bridge grades, floodwall elevations, and tree placements are visually estimated.
- Puxi is modeled as a cross-river skyline and does not have a rideable road network.
- Reference footage (2021–2022) predates the 2026 map snapshot and 2025 pavement maintenance; the scene is for interactive exploration only and must not be used for navigation or surveying.

## Build & Verification

Requires Node.js 22 and local Chrome (`playwright-core` is used for visual & geometry tests):

```powershell
npm.cmd ci
npm.cmd run build        # Build self-contained offline Pujiang.html
npm.cmd run build:web    # Stage Cloudflare static bundle into dist/
npm.cmd test             # Route continuity, physics, and cruise unit tests
npm.cmd run clearance    # 65,387-probe 3D static mesh clearance scan
npm.cmd run qa           # Offline Chrome desktop + 375/430px touch QA
npm.cmd run bank         # Render 18 river + 7 on-path views and Bund.html
npm.cmd run test:bank    # Bund camera follow, zoom, touch, and return-to-ride QA
```

See [decisions.tsv](decisions.tsv) for the engineering and verification log.
