"""
Exports D:\AI world reel\public\models\shameer.glb -> D:\AI world reel\public\models\shameer_for_mixamo.fbx
with embedded textures & clean upright human orientation ready for Mixamo auto-rigging!

Usage:
  "D:\Blender\blender-4.2.9-windows-x64\blender.exe" --background --python scripts/blender_export_shameer_fbx.py
"""
import bpy
import os

SRC = r"D:\AI world reel\public\models\shameer.glb"
DST = r"D:\AI world reel\public\models\shameer_for_mixamo.fbx"

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)

# Ensure all mesh transforms are applied and upright
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

bpy.ops.export_scene.fbx(
    filepath=DST,
    use_selection=False,
    path_mode='COPY',
    embed_textures=True,
    axis_forward='-Z',
    axis_up='Y',
    apply_unit_scale=True,
)
print(f"EXPORTED MIXAMO-READY FBX: {DST} ({os.path.getsize(DST) / (1024*1024):.2f} MB)")
