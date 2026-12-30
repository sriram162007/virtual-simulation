"""
Unreal Engine 5 Editor Python Script — Automated Virex Bay Master Layout Blockout
Run inside UE5 Editor: Tools -> Execute Python Script -> ue5_build_virex_bay_blockout.py

Creates:
  - Organized Outliner folders (00_Lighting, 01_Hero_Landmarks, 02_Districts, 03_Waterfront)
  - Real-world meter-scale anchor actors for every SHAMEERVERSE district
  - Rose-gold twilight Directional Sun + Sky Atmosphere + Volumetric Clouds + Height Fog
"""
import unreal

editor_actor_sub = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)

def spawn_marker(label, folder, x_m, y_m, z_m=0.0):
    # UE5 uses centimeters (1 meter = 100 cm)
    loc = unreal.Vector(x_m * 100.0, y_m * 100.0, z_m * 100.0)
    actor = editor_actor_sub.spawn_actor_from_class(unreal.TargetPoint, loc, unreal.Rotator(0, 0, 0))
    actor.set_actor_label(label)
    actor.set_folder_path(folder)
    return actor

# 1. Hero Landmarks & District Anchors (real-world meters)
anchors = [
    ("ANCHOR_AmethystSpire", "01_Hero_Landmarks", 0, 0, 0),
    ("ANCHOR_MonorailRing_Center", "01_Hero_Landmarks", 0, 0, 14),
    ("ANCHOR_ZCloudHQ", "01_Hero_Landmarks", -90, 120, 0),
    ("ANCHOR_ShameerSpawn", "01_Hero_Landmarks", -90, 138, 1.8),
    ("ANCHOR_CurrencyVault", "01_Hero_Landmarks", 110, 40, 0),
    ("ANCHOR_FlagOfAureon", "01_Hero_Landmarks", -140, 20, 0),
    ("ANCHOR_SaucerHelipad", "01_Hero_Landmarks", 180, -40, 22),
    ("DISTRICT_PrivateMegaMansion", "02_Districts", -420, 260, 0),
    ("DISTRICT_VirexBeachAndPub", "03_Waterfront", -180, 460, 0),
    ("DISTRICT_MarinaHarbor", "03_Waterfront", 220, 480, 0),
    ("DISTRICT_CentralPark", "02_Districts", 100, 220, 0),
    ("DISTRICT_FinancialSkyline", "02_Districts", 420, -180, 0),
    ("DISTRICT_ResidentialVillas", "02_Districts", -420, -220, 0),
]
for label, folder, xm, ym, zm in anchors:
    spawn_marker(label, folder, xm, ym, zm)

# 2. Rose-Gold Twilight Lighting Rig
sun = editor_actor_sub.spawn_actor_from_class(
    unreal.DirectionalLight,
    unreal.Vector(0, 0, 2000),
    unreal.Rotator(-14.0, 138.0, 0.0),
)
sun.set_actor_label("SUN_AureonTwilight")
sun.set_folder_path("00_Lighting")
sun.light_component.set_intensity(6.5)
sun.light_component.set_light_color(unreal.LinearColor(1.0, 0.78, 0.62, 1.0))

sky_atmo = editor_actor_sub.spawn_actor_from_class(unreal.SkyAtmosphere, unreal.Vector(0, 0, 0))
sky_atmo.set_actor_label("SkyAtmosphere_Aureon")
sky_atmo.set_folder_path("00_Lighting")

clouds = editor_actor_sub.spawn_actor_from_class(unreal.VolumetricCloud, unreal.Vector(0, 0, 0))
clouds.set_actor_label("VolumetricCloud_Aureon")
clouds.set_folder_path("00_Lighting")

fog = editor_actor_sub.spawn_actor_from_class(unreal.ExponentialHeightFog, unreal.Vector(0, 0, 0))
fog.set_actor_label("HeightFog_VirexBay")
fog.set_folder_path("00_Lighting")
fog.component.set_fog_density(0.008)

unreal.log("SHAMEERVERSE UE5 Virex Bay blockout anchors & twilight lighting created!")
