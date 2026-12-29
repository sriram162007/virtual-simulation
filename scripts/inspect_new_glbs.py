import bpy, os, mathutils

files = [
    r"d:\AI world reel\public\models\city_avenue.glb",
    r"d:\AI world reel\public\models\waterfront_road.glb",
    r"d:\AI world reel\public\models\packs\interiors\mansion_living_room.glb",
    r"d:\AI world reel\public\models\packs\interiors\mansion_home_cinema.glb",
    r"d:\AI world reel\public\models\packs\interiors\mansion_creator_studio.glb",
    r"d:\AI world reel\public\models\packs\interiors\mansion_master_bedroom.glb",
    r"d:\AI world reel\public\models\luxury\scenes\resort_pool.glb",
]

for f in files:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=f)
    mins = [1e9, 1e9, 1e9]
    maxs = [-1e9, -1e9, -1e9]
    tris = 0
    meshes = 0
    for obj in bpy.context.scene.objects:
        if obj.type == 'MESH':
            meshes += 1
            tris += sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
            for corner in obj.bound_box:
                wc = obj.matrix_world @ mathutils.Vector(corner)
                for i in range(3):
                    mins[i] = min(mins[i], wc[i])
                    maxs[i] = max(maxs[i], wc[i])
    size = [round(maxs[i]-mins[i], 2) for i in range(3)]
    print(f"GLB: {os.path.basename(f)} | meshes={meshes} tris={tris} | size(X,Y,Z)={size} | min={[round(x,2) for x in mins]} max={[round(x,2) for x in maxs]}")
