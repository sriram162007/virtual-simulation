"""
Merges Mixamo rigged FBX animations (Idle.fbx, Walk.fbx, Run.fbx) into a single
Draco-compressed GLB at D:\AI world reel\public\models\shameer.glb
with cleanly named NLA animation tracks: 'Idle', 'Walk', 'Run'.

Place downloaded Mixamo FBXs in:
  D:\AI world reel\public\models\mixamo\Idle.fbx  (With Skin!)
  D:\AI world reel\public\models\mixamo\Walk.fbx  (Without Skin or With Skin)
  D:\AI world reel\public\models\mixamo\Run.fbx   (Without Skin or With Skin)

Usage:
  "D:\Blender\blender-4.2.9-windows-x64\blender.exe" --background --python scripts/blender_merge_mixamo_anims.py
"""
import bpy
import os

MIXAMO_DIR = r"D:\AI world reel\public\models\mixamo"
OUT_GLB = r"D:\AI world reel\public\models\shameer.glb"

idle_fbx = os.path.join(MIXAMO_DIR, "Idle.fbx")
if not os.path.exists(idle_fbx):
    raise FileNotFoundError(f"Missing {idle_fbx}. Download 'Idle' With Skin from Mixamo first!")

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=idle_fbx)

arm = next((o for o in bpy.data.objects if o.type == 'ARMATURE'), None)
if not arm:
    raise RuntimeError("No armature found in Idle.fbx!")

def stash_action(armature, action_name):
    act = armature.animation_data.action if armature.animation_data else None
    if not act:
        return
    act.name = action_name
    track = armature.animation_data.nla_tracks.new()
    track.name = action_name
    strip = track.strips.new(action_name, int(act.frame_range[0]), act)
    strip.name = action_name
    armature.animation_data.action = None

stash_action(arm, "Idle")

for anim_name in ["Walk", "Run"]:
    path = os.path.join(MIXAMO_DIR, f"{anim_name}.fbx")
    if not os.path.exists(path):
        print(f"Skipping missing {path}")
        continue
    before_objs = set(bpy.data.objects)
    before_acts = set(bpy.data.actions)
    bpy.ops.import_scene.fbx(filepath=path)
    new_acts = [a for a in bpy.data.actions if a not in before_acts]
    if new_acts:
        act = new_acts[0]
        act.name = anim_name
        track = arm.animation_data.nla_tracks.new()
        track.name = anim_name
        track.strips.new(anim_name, int(act.frame_range[0]), act)
    # Remove duplicate imported meshes/armatures
    for obj in list(bpy.data.objects):
        if obj not in before_objs:
            bpy.data.objects.remove(obj, do_unlink=True)

bpy.ops.export_scene.gltf(
    filepath=OUT_GLB,
    export_format='GLB',
    export_animations=True,
    export_nla_strips=True,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
)
print(f"DONE! Exported rigged GLB -> {OUT_GLB} ({os.path.getsize(OUT_GLB)/(1024*1024):.2f} MB)")
