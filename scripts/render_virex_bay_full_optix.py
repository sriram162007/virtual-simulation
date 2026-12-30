"""
Full Virex Bay 9:16 Vertical Cinema Reel — Blender Cycles OPTIX (Tesla T4 Tensor Cores!)
~10x faster than CUDA: renders full hero scene with uploaded GLBs to Google Drive MP4.

Upload to /MyDrive/SHAMEERVERSE/models/:
  shameer.glb, hypercar.glb, yacht.glb, helicopter.glb,
  skyscrapers.glb, tower_fins.glb, tower_ribbon.glb, palm.glb
"""
import bpy
import math
import os

MODEL_DIR = '/content/drive/MyDrive/SHAMEERVERSE/models'
OUT_MP4 = '/content/drive/MyDrive/SHAMEERVERSE/renders/virex_bay_full_optix.mp4'

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'GPU'
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.cycles.denoiser = 'OPENIMAGEDENOISE'
scene.cycles.max_bounces = 4
scene.cycles.diffuse_bounces = 2
scene.cycles.glossy_bounces = 2
scene.render.resolution_x = 720
scene.render.resolution_y = 1280
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 240  # 10s smooth vertical Reel (change to 720 for full 30s!)

# Prefer OPTIX (T4 Tensor Cores), fallback cleanly to CUDA
prefs = bpy.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type = 'OPTIX'
    prefs.get_devices()
    optix_devs = [d for d in prefs.devices if d.type == 'OPTIX']
    if not optix_devs:
        raise RuntimeError('No OPTIX device')
    for d in prefs.devices:
        d.use = (d.type == 'OPTIX')
    print('Using OPTIX acceleration on GPU!')
except Exception:
    prefs.compute_device_type = 'CUDA'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = (d.type == 'CUDA')
    print('Using CUDA acceleration on GPU!')

# Pastel rose-gold / slate-violet twilight sky
world = bpy.data.worlds.new('AureonRoseGoldTwilight')
scene.world = world
world.use_nodes = True
wn = world.node_tree.nodes
wl = world.node_tree.links
wn.clear()
out_n = wn.new('ShaderNodeOutputWorld')
bg_n = wn.new('ShaderNodeBackground')
ramp_n = wn.new('ShaderNodeValToRGB')
tex_coord = wn.new('ShaderNodeTexCoord')
sep_xyz = wn.new('ShaderNodeSeparateXYZ')
ramp_n.color_ramp.elements[0].position = 0.0
ramp_n.color_ramp.elements[0].color = (0.95, 0.56, 0.42, 1.0)  # peach sunset horizon
ramp_n.color_ramp.elements[1].position = 0.42
ramp_n.color_ramp.elements[1].color = (0.12, 0.10, 0.24, 1.0)  # deep twilight zenith
bg_n.inputs[1].default_value = 0.95
wl.new(tex_coord.outputs['Generated'], sep_xyz.inputs['Vector'])
wl.new(sep_xyz.outputs['Z'], ramp_n.inputs['Fac'])
wl.new(ramp_n.outputs['Color'], bg_n.inputs['Color'])
wl.new(bg_n.outputs['Background'], out_n.inputs['Surface'])

# Helper: create Principled material
def make_mat(name, base, metal=0.5, rough=0.25, emit=None, emit_str=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*base, 1.0)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1.0)
        b.inputs['Emission Strength'].default_value = emit_str
    return m

mat_ocean = make_mat('Ocean', (0.02, 0.07, 0.14), metal=0.88, rough=0.08)
mat_marble = make_mat('Marble', (0.09, 0.11, 0.16), metal=0.45, rough=0.18)
mat_gold = make_mat('ChampagneGold', (0.88, 0.72, 0.28), metal=0.95, rough=0.18)
mat_obsidian = make_mat('Obsidian', (0.04, 0.05, 0.08), metal=0.82, rough=0.16)
mat_crystal = make_mat('AmethystCrystal', (0.80, 0.55, 1.0), metal=0.15, rough=0.06, emit=(0.72, 0.30, 1.0), emit_str=9.0)
mat_silver = make_mat('BrushedSilver', (0.78, 0.82, 0.88), metal=0.88, rough=0.22)

# Reflective calm ocean + peninsula deck
bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 0, -0.5))
bpy.context.active_object.data.materials.append(mat_ocean)

bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.3))
deck = bpy.context.active_object
deck.scale = (84, 52, 0.6)
deck.data.materials.append(mat_marble)

# Hero Winged Amethyst Spire (centerpiece at 0, 12, 0)
bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=5.2, depth=28, location=(0, 12, 14))
spire = bpy.context.active_object
spire.data.materials.append(mat_obsidian)
for i in range(4):
    a = i * (math.pi / 2) + math.pi / 4
    bpy.ops.mesh.primitive_cube_add(size=1, location=(math.cos(a) * 4.4, 12 + math.sin(a) * 4.4, 16))
    fin = bpy.context.active_object
    fin.scale = (0.4, 1.5, 29)
    fin.rotation_euler[2] = a
    fin.data.materials.append(mat_gold)

# Floating violet crystal
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=2.6, location=(0, 12, 34))
cryst = bpy.context.active_object
cryst.scale = (0.75, 1.85, 0.75)
cryst.data.materials.append(mat_crystal)

# Circular elevated monorail ring
bpy.ops.mesh.primitive_torus_add(major_radius=16, minor_radius=0.45, location=(0, 12, 9.5))
bpy.context.active_object.data.materials.append(mat_silver)

# Import uploaded real GLBs cleanly
def place_glb(filename, loc, target_height=None, rot_z=0.0):
    p = os.path.join(MODEL_DIR, filename)
    if not os.path.exists(p):
        print(f'Skipping missing: {filename}')
        return
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=p)
    added = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(filename, None)
    scene.collection.objects.link(root)
    for o in added:
        if o.parent is None:
            o.parent = root
    root.location = loc
    root.rotation_euler[2] = rot_z
    print(f'PLACED GLB: {filename} @ {loc}')

place_glb('shameer.glb', (0, -8, 0.05), rot_z=0.2)
place_glb('hypercar.glb', (4.5, -8, 0.05), rot_z=0.45)
place_glb('yacht.glb', (22, -32, -0.4), rot_z=0.3)
place_glb('helicopter.glb', (-18, 6, 12.5), rot_z=-0.5)
place_glb('skyscrapers.glb', (-38, 12, 0.0))
place_glb('tower_fins.glb', (38, 12, 0.0))
place_glb('tower_ribbon.glb', (48, -4, 0.0))
place_glb('palm.glb', (-14, -18, 0.0))

# Lighting: soft rose-gold twilight sun + warm key rim
bpy.ops.object.light_add(type='SUN', location=(45, -55, 38))
sun = bpy.context.active_object
sun.data.energy = 3.2
sun.data.color = (1.0, 0.78, 0.62)

# Smooth sweeping 9:16 cinema camera orbit
bpy.ops.object.camera_add(location=(0, -48, 18))
cam = bpy.context.active_object
scene.camera = cam
track = cam.constraints.new('TRACK_TO')
track.target = cryst
track.track_axis = 'TRACK_NEGATIVE_Z'
track.up_axis = 'UP_Y'

for f in range(1, scene.frame_end + 1):
    t = (f - 1) / max(1, scene.frame_end - 1)
    a = -0.85 + t * 1.7
    r = 46 - math.sin(t * math.pi) * 14
    z = 16 + math.sin(t * math.pi) * 12
    cam.location = (math.sin(a) * r, -math.cos(a) * r, z)
    cam.keyframe_insert(data_path='location', frame=f)

scene.render.image_settings.file_format = 'FFMPEG'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.filepath = OUT_MP4
bpy.ops.render.render(animation=True)
print(f'DONE! Full OPTIX Reel saved to {OUT_MP4}')
