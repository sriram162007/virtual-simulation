import bpy
import os
import sys
from mathutils import Vector

# Usage: blender --background --python scripts/blender_optimize_glbs.py
MODELS_DIR = r"d:\AI world reel\public\models"
TARGETS = [
    {"file": "yacht.glb", "out": "yacht_opt.glb", "decimate": 0.35, "max_tex": 1024},
    {"file": "city_avenue.glb", "out": "city_avenue_opt.glb", "decimate": 0.45, "max_tex": 1024},
    {"file": "waterfront_road.glb", "out": "waterfront_road_opt.glb", "decimate": 0.45, "max_tex": 1024},
]

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def downscale_images(max_size=1024):
    for img in bpy.data.images:
        if img.size[0] == 0 or img.size[1] == 0:
            continue
        w, h = img.size[0], img.size[1]
        if w > max_size or h > max_size:
            scale = max_size / float(max(w, h))
            new_w = max(64, int(w * scale))
            new_h = max(64, int(h * scale))
            try:
                img.scale(new_w, new_h)
            except Exception as e:
                print(f"  [warn] could not scale {img.name}: {e}")

def ground_scene_objects():
    min_z = float("inf")
    depsgraph = bpy.context.evaluated_depsgraph_get()
    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    for obj in mesh_objs:
        eval_obj = obj.evaluated_get(depsgraph)
        for corner in eval_obj.bound_box:
            wc = eval_obj.matrix_world @ Vector(corner)
            if wc.z < min_z:
                min_z = wc.z
    if mesh_objs and min_z != float("inf") and abs(min_z) > 0.001:
        for obj in bpy.data.objects:
            if obj.parent is None and obj.type in ("MESH", "EMPTY"):
                obj.location.z -= min_z

def process_target(cfg):
    src = os.path.join(MODELS_DIR, cfg["file"])
    dst = os.path.join(MODELS_DIR, cfg["out"])
    if not os.path.exists(src):
        print(f"[SKIP] Missing {src}")
        return

    src_mb = os.path.getsize(src) / (1024 * 1024)
    print(f"\n=== Optimizing {cfg['file']} ({src_mb:.2f} MB) ===")
    reset_scene()

    bpy.ops.import_scene.gltf(filepath=src)

    # Remove leftover Camera/Light nodes embedded inside exported GLBs (e.g. yacht.glb!)
    removed = 0
    for obj in list(bpy.data.objects):
        if obj.type in ("CAMERA", "LIGHT"):
            bpy.data.objects.remove(obj, do_unlink=True)
            removed += 1
    if removed:
        print(f"  Removed {removed} stray Camera/Light nodes.")

    # Safe decimation on dense meshes only (> 8,000 faces)
    ratio = cfg["decimate"]
    for obj in bpy.data.objects:
        if obj.type == "MESH" and obj.data and len(obj.data.polygons) > 8000:
            mod = obj.modifiers.new(name="OptDecimate", type="DECIMATE")
            mod.ratio = ratio
            bpy.context.view_layer.objects.active = obj
            try:
                bpy.ops.object.modifier_apply(modifier=mod.name)
            except Exception as e:
                print(f"  [warn] decimate skipped on {obj.name}: {e}")

    # Cap embedded textures to max_tex for 2 GB VRAM integrated GPUs
    downscale_images(cfg["max_tex"])

    # Cleanly align bounding-box bottom to ground z=0
    ground_scene_objects()

    # Export Draco-compressed GLB
    bpy.ops.export_scene.gltf(
        filepath=dst,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
        export_draco_texcoord_quantization=12,
    )

    dst_mb = os.path.getsize(dst) / (1024 * 1024)
    pct = (1.0 - (dst_mb / src_mb)) * 100.0 if src_mb > 0 else 0
    print(f"[DONE] {cfg['out']}: {src_mb:.2f} MB -> {dst_mb:.2f} MB ({pct:.1f}% smaller)")

if __name__ == "__main__":
    for t in TARGETS:
        process_target(t)
    print("\nAll Blender GLB optimizations complete!")
