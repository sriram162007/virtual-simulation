# SHAMEERVERSE — Complete Existing GLB Asset Inventory
*(Parsed directly from binary GLTF JSON headers inside `public/models/`)*

| Filename | Size (MB) | Meshes | Materials | Textures | Skin | Animations | Key Nodes | Status |
|---|---:|---:|---:|---:|---:|---:|---|---|
| `bike.glb` | 3.08 | 5 | 23 | 0 | 0 | 0 | `bodywork`, `engine`, `steering`, `wheel_front`, `wheel_rear` | **INTEGRATED** — Traffic + rotating wheels |
| `city_avenue.glb` | 30.32 | 1 | 15 | 41 | 0 | 0 | `city_avenue` | **HELD BACK** (30 MB — exceeds 2 GB VRAM budget) |
| `electric_suv.glb` | 8.67 | 12 | 30 | 0 | 0 | 0 | `bodywork`, `cabin`, `door_*` | **INTEGRATED** — Estate parked + Highway traffic |
| `helicopter.glb` | 2.11 | 4 | 2 | 1 | 0 | 1 | `Take 001` | **INTEGRATED** — Helipad (`Take 001` clip) |
| `hypercar.glb` | 1.60 | 51 | 17 | 0 | 0 | 0 | `RootNode`, `main`, `trim`, `lights_red` | **INTEGRATED** — Driveable (`F`) + Estate + Traffic |
| `luxury_mpv.glb` | 7.14 | 6 | 20 | 0 | 0 | 0 | `bodywork`, `cabin`, `wheel_*` | **INTEGRATED** — Highway traffic + rotating wheels |
| `npc_exec_man.glb` | 6.76 | 10 | 10 | 9 | **1** | **4** | `idle`, `run`, `talk`, `walk` | **INTEGRATED** — Rigged walkers (`SkeletonUtils.clone`) |
| `npc_exec_woman.glb` | 3.94 | 1 | 3 | 7 | **1** | **4** | `idle`, `run`, `talk`, `walk` | **INTEGRATED** — Rigged walkers (`SkeletonUtils.clone`) |
| `npc_pilot.glb` | 5.24 | 8 | 7 | 6 | **1** | **4** | `idle`, `run`, `talk`, `walk` | **INTEGRATED** — Rigged walkers (`SkeletonUtils.clone`) |
| `palm.glb` | 1.58 | 1 | 4 | 4 | 0 | 0 | `coconut_palm` | **INTEGRATED** — Beach, Marina, Park, Estate |
| `shameer.glb` | 3.52 | 1 | 1 | 2 | 0 | 0 | `world`, `textured_mesh.obj` | **INTEGRATED** — Static textured scan (no skeletal rig) |
| `skyscrapers.glb` | 0.43 | 1 | 8 | 4 | 0 | 0 | `tower_glass` | **INTEGRATED** — Downtown, Financial, Commercial, Residential |
| `tower_fins.glb` | 0.43 | 1 | 9 | 8 | 0 | 0 | `tower_fins` | **INTEGRATED** — Downtown, Financial, Commercial, Residential |
| `tower_ribbon.glb` | 0.38 | 1 | 9 | 8 | 0 | 0 | `tower_ribbon` | **INTEGRATED** — Downtown, Financial, Commercial |
| `traffic_light.glb` | 0.10 | 4 | 8 | 2 | 0 | 0 | `arm`, `pole`, `sign`, `signals` | **INTEGRATED** — 7 major boulevard intersections |
| `waterfront_road.glb` | 25.23 | 1 | 12 | 32 | 0 | 0 | `waterfront_road` | **HELD BACK** (25 MB — exceeds 2 GB VRAM budget) |
| `yacht.glb` | 30.31 | 23 | 19 | 34 | 0 | 0 | `Light`, `BluePaint`, ... | **HELD BACK** (30 MB — exceeds 2 GB VRAM budget) |

## Real PBR Ground Textures (`public/textures/`)
- `asphalt_diff.jpg` + `asphalt_nor.jpg` — **INTEGRATED** across all Mega City arterial highways
- `sand_diff.jpg` + `sand_nor.jpg` — **INTEGRATED** across Beach & Nightlife shoreline
- `marble_diff.jpg` + `marble_nor.jpg` — available on disk for plazas

## Real Outdoor HDRI Skies (`public/env/`)
- `golden_hour.hdr` (1.4 MB) — **INTEGRATED**
- `twilight.hdr` (1.6 MB) — **INTEGRATED**
- `night_city.hdr` (1.6 MB) — **INTEGRATED**
