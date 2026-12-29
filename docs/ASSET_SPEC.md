# SHAMEERVERSE — Asset Specification & Performance Budget

**Target Hardware:** AMD Radeon integrated GPU (2 GB VRAM) · ~10 GB RAM  
**Compression:** Draco geometry compression + WebP/PNG ≤ 2K textures (zero 8K textures)

## 1. Outdoor HDRI Environments (`public/env/`)
Registered in `public/env/manifest.json` — loaded via `RGBELoader` + `PMREMGenerator`:
| Mood | File | Source | License | Resolution |
|---|---|---|---|---|
| Golden Hour | `golden_hour.hdr` | Poly Haven (`alkantstrand_sunset`) | CC0 | 1K Equirectangular |
| Twilight | `twilight.hdr` | Poly Haven (`festival_island_dusk`) | CC0 | 1K Equirectangular |
| Night | `night_city.hdr` | Poly Haven (`blue_lagoon_night`) | CC0 | 1K Equirectangular |

## 2. Real 3D Models (`public/models/`)
Registered in `public/models/manifest.json` — loaded via `GLTFLoader` + `DRACOLoader`:
| Priority | File | Max Tris | Texture Cap | Notes / Rig Requirements |
|---|---|---|---|---|
| P1 | `shameer.glb` | ≤ 35K | 2K albedo/normal/ORM | Authentic Shameer likeness (curly hair, double-bridge glasses, beard, amethyst pendant, obsidian overcoat). Rigged with `Idle` & `Walk` clips. |
| P2 | `skyscrapers.glb` | ≤ 15K / tower | 1K–2K shared atlas | Modular modern glass curtain-wall towers with mullions & rooftops. |
| P3 | `hypercar.glb` | ≤ 45K | 2K | Matte-black luxury hypercar / grand tourer. |
| P4 | `helicopter.glb` | ≤ 30K | 1K | Executive helicopter with named `MainRotor` & `TailRotor` nodes. |
| P5 | `yacht.glb` | ≤ 25K | 1K | Modern curved luxury superyacht with teak deck & rails. |
| P6 | `palm.glb` | ≤ 4K | 1K alpha cutout | Coastal palm tree with realistic pinnate fronds & bark PBR map. |

## 3. Shameer Custom GLB Workflow
1. Upload `public/assets/shameer_3d_contact_sheet.jpg` & `public/assets/portraits/shameer_tier4_sovereign.jpg` to **Tripo3D / Meshy AI / MetaHuman**.
2. Export FBX/GLB → upload to **Mixamo** (free) → apply **`Idle`** & **`Walking`** animations.
3. Clean & decimate in **Blender** to ≤ 35K triangles, enable **Draco compression**, export to `public/models/shameer.glb`, and add `"shameer.glb"` to `public/models/manifest.json`.
