# Tes kandidat C: kapal layar prosedural, Blender Cycles CPU, 1 still 720x1280.
# Dijalankan headless di GitHub Actions: blender -b --factory-startup --python kapal.py -- <out.png>
import bpy
import math
import sys
import time
from mathutils import Vector

OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "kapal-blender.png"

# ---------- bersihkan scene ----------
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
for coll in (bpy.data.meshes, bpy.data.curves, bpy.data.cameras, bpy.data.lights):
    pass  # data yatim tidak masalah untuk render sekali jalan

scene = bpy.context.scene

# ---------- helper material ----------
def principled(name, color, roughness=0.6, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    return m, bsdf

def add_wave_planks(mat, bsdf, dark, light, mapping_scale, wave_scale=4.0, direction="Z"):
    """Tekstur papan kayu prosedural: Wave bands -> ColorRamp -> Base Color + Bump."""
    nt = mat.node_tree
    tex = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = mapping_scale
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = direction
    wave.inputs["Scale"].default_value = wave_scale
    wave.inputs["Distortion"].default_value = 1.6
    wave.inputs["Detail"].default_value = 3.0
    wave.inputs["Detail Scale"].default_value = 2.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[0].color = (*dark, 1.0)
    ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[1].color = (*light, 1.0)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.35
    bump.inputs["Distance"].default_value = 0.25
    nt.links.new(tex.outputs["Object"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
    nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

hull_mat, hull_bsdf = principled("LambungKayu", (0.30, 0.16, 0.07), 0.55)
add_wave_planks(hull_mat, hull_bsdf, (0.16, 0.07, 0.025), (0.42, 0.23, 0.10),
                (0.6, 0.6, 1.4), wave_scale=3.2, direction="Z")

deck_mat, deck_bsdf = principled("DekKayu", (0.45, 0.31, 0.17), 0.7)
add_wave_planks(deck_mat, deck_bsdf, (0.30, 0.19, 0.09), (0.58, 0.42, 0.24),
                (0.5, 1.6, 0.5), wave_scale=3.0, direction="Y")

dark_wood, _ = principled("KayuGelap", (0.13, 0.07, 0.035), 0.6)
mast_mat, _ = principled("TiangKayu", (0.32, 0.20, 0.10), 0.65)
rope_mat, _ = principled("Tali", (0.05, 0.04, 0.03), 0.9)
red_mat, _ = principled("BenderaMerah", (0.55, 0.06, 0.04), 0.8)

# Layar: krem, sedikit tembus cahaya matahari dari belakang (translucent)
sail_mat = bpy.data.materials.new("LayarKrem")
sail_mat.use_nodes = True
nt = sail_mat.node_tree
bsdf = nt.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.93, 0.86, 0.70, 1.0)
bsdf.inputs["Roughness"].default_value = 0.85
if "Sheen Weight" in bsdf.inputs:
    bsdf.inputs["Sheen Weight"].default_value = 0.4
trans = nt.nodes.new("ShaderNodeBsdfTranslucent")
trans.inputs["Color"].default_value = (1.0, 0.78, 0.52, 1.0)
mix = nt.nodes.new("ShaderNodeMixShader")
mix.inputs["Fac"].default_value = 0.32
out = nt.nodes["Material Output"]
nt.links.new(bsdf.outputs[0], mix.inputs[1])
nt.links.new(trans.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], out.inputs["Surface"])

# Laut: principled gelap, roughness rendah + bump noise -> jalur kilau matahari Cycles
sea_mat, sea_bsdf = principled("LautSenja", (0.008, 0.07, 0.10), 0.12)
nt = sea_mat.node_tree
tex = nt.nodes.new("ShaderNodeTexCoord")
mapping = nt.nodes.new("ShaderNodeMapping")
mapping.inputs["Scale"].default_value = (0.14, 0.14, 0.14)
noise = nt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 3.0
noise.inputs["Detail"].default_value = 6.0
noise.inputs["Roughness"].default_value = 0.72
bump = nt.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.55
bump.inputs["Distance"].default_value = 0.5
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (0.04, 0.04, 0.04, 1.0)
ramp.color_ramp.elements[1].color = (0.30, 0.30, 0.30, 1.0)
nt.links.new(tex.outputs["Object"], mapping.inputs["Vector"])
nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
nt.links.new(bump.outputs["Normal"], sea_bsdf.inputs["Normal"])
nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], sea_bsdf.inputs["Roughness"])

# ---------- helper geometri ----------
def mesh_obj(name, verts, faces, materials=None, face_mats=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    if materials:
        for m in materials:
            me.materials.append(m)
    if face_mats:
        for poly, mi in zip(me.polygons, face_mats):
            poly.material_index = mi
    if smooth:
        for poly in me.polygons:
            poly.use_smooth = True
    return ob

def cylinder_between(name, p1, p2, radius, mat, radius2=None):
    p1, p2 = Vector(p1), Vector(p2)
    mid = (p1 + p2) / 2
    length = (p2 - p1).length
    bpy.ops.mesh.primitive_cone_add(
        vertices=12, radius1=radius, radius2=radius if radius2 is None else radius2,
        depth=length, location=mid)
    ob = bpy.context.object
    ob.name = name
    ob.rotation_mode = "QUATERNION"
    ob.rotation_quaternion = Vector((0, 0, 1)).rotation_difference((p2 - p1).normalized())
    if mat:
        ob.data.materials.append(mat)
    return ob

# ---------- lambung (loft stasiun) ----------
# (x, setengah lebar, z dek, z lunas); haluan +X, buritan -X
stations = [
    (-4.2, 0.55, 2.00, 0.90),
    (-3.6, 1.05, 1.85, 0.25),
    (-2.0, 1.35, 1.70, -0.15),
    (0.0, 1.45, 1.65, -0.25),
    (2.0, 1.30, 1.70, -0.10),
    (3.4, 0.95, 1.90, 0.35),
    (4.4, 0.35, 2.25, 1.00),
    (4.9, 0.02, 2.50, 1.70),
]
N = 13  # titik penampang melintang, t=-1..1
verts, faces, face_mats = [], [], []
for (x, hw, deck_z, keel_z) in stations:
    for i in range(N):
        t = -1.0 + 2.0 * i / (N - 1)
        y = t * hw
        z = deck_z - (deck_z - keel_z) * (1.0 - t * t) ** 0.62
        verts.append((x, y, z))
S = len(stations)
for s in range(S - 1):
    for i in range(N - 1):
        a = s * N + i
        faces.append((a, a + N, a + N + 1, a + 1))
        face_mats.append(0)
# dek: strip 3 titik melintang (kiri, tengah sedikit cembung, kanan)
deck_start = len(verts)
for (x, hw, deck_z, keel_z) in stations:
    verts += [(x, -hw * 0.99, deck_z), (x, 0.0, deck_z + 0.07), (x, hw * 0.99, deck_z)]
for s in range(S - 1):
    a = deck_start + s * 3
    faces.append((a, a + 3, a + 4, a + 1)); face_mats.append(1)
    faces.append((a + 1, a + 4, a + 5, a + 2)); face_mats.append(1)
# transom buritan
faces.append(tuple(range(N - 1, -1, -1))); face_mats.append(0)

hull = mesh_obj("Lambung", verts, faces, [hull_mat, deck_mat], face_mats)
wn = hull.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")

# rel dek (kurva bevel mengikuti tepi dek, kedua sisi)
for side, sign in (("Kiri", -1), ("Kanan", 1)):
    cu = bpy.data.curves.new(f"Rel{side}", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 0.07
    cu.bevel_resolution = 3
    sp = cu.splines.new("POLY")
    sp.points.add(S - 1)
    for i, (x, hw, deck_z, keel_z) in enumerate(stations):
        sp.points[i].co = (x, sign * hw * 0.99, deck_z + 0.05, 1.0)
    ob = bpy.data.objects.new(f"Rel{side}", cu)
    scene.collection.objects.link(ob)
    cu.materials.append(dark_wood)

# kabin kecil di buritan + atap
bpy.ops.mesh.primitive_cube_add(size=1, location=(-3.1, 0, 2.25))
cabin = bpy.context.object; cabin.name = "Kabin"
cabin.scale = (1.5, 1.5, 0.85)
bpy.ops.object.transform_apply(scale=True)
cabin.data.materials.append(dark_wood)
bev = cabin.modifiers.new("Bevel", "BEVEL"); bev.width = 0.06; bev.segments = 2
bpy.ops.mesh.primitive_cube_add(size=1, location=(-3.1, 0, 2.72))
roof = bpy.context.object; roof.name = "AtapKabin"
roof.scale = (1.7, 1.7, 0.12)
bpy.ops.object.transform_apply(scale=True)
roof.data.materials.append(mast_mat)

# tong + peti di dek
for i, (x, y) in enumerate([(1.9, 0.55), (1.9, -0.45), (2.55, 0.05)]):
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.34, depth=0.85,
                                        location=(x, y, 2.15))
    b = bpy.context.object; b.name = f"Tong{i}"
    b.data.materials.append(mast_mat)
    for dz in (-0.28, 0.28):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.35, minor_radius=0.025,
                                         location=(x, y, 2.15 + dz))
        bpy.context.object.data.materials.append(dark_wood)
bpy.ops.mesh.primitive_cube_add(size=0.8, location=(-1.4, 0.6, 2.1), rotation=(0, 0, 0.4))
crate = bpy.context.object; crate.name = "Peti"
crate.data.materials.append(deck_mat)
bev = crate.modifiers.new("Bevel", "BEVEL"); bev.width = 0.04; bev.segments = 2

# ---------- tiang, boom, gaff ----------
MAST_X = 0.4
cylinder_between("Tiang", (MAST_X, 0, 1.6), (MAST_X, 0, 9.3), 0.17, mast_mat, 0.09)
cylinder_between("Boom", (MAST_X, 0, 2.85), (-4.05, 0, 3.45), 0.08, mast_mat, 0.06)
cylinder_between("Gaff", (MAST_X, 0, 8.55), (-2.65, 0, 9.45), 0.07, mast_mat, 0.05)
cylinder_between("Bowsprit", (4.55, 0, 2.35), (6.1, 0, 3.0), 0.09, mast_mat, 0.05)

# ---------- layar utama (gaff, grid bilinear + perut layar) ----------
def sail_grid(name, corners, belly=0.55, nu=24, nv=24):
    # corners: tack, clew, peak, throat (u: mast->belakang, v: bawah->atas)
    tack, clew, peak, throat = [Vector(c) for c in corners]
    verts, faces = [], []
    for j in range(nv + 1):
        v = j / nv
        for i in range(nu + 1):
            u = i / nu
            p = ((tack * (1 - u) + clew * u) * (1 - v)
                 + (throat * (1 - u) + peak * u) * v)
            p.y -= belly * math.sin(math.pi * u) * math.sin(math.pi * v)
            verts.append(tuple(p))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            faces.append((a, a + 1, a + nu + 2, a + nu + 1))
    ob = mesh_obj(name, verts, faces, [sail_mat])
    sol = ob.modifiers.new("Solidify", "SOLIDIFY"); sol.thickness = 0.02
    return ob

sail_grid("LayarUtama",
          [(MAST_X, 0, 2.95), (-3.95, 0, 3.55), (-2.6, 0, 9.35), (MAST_X, 0, 8.5)],
          belly=0.6)

# ---------- layar jib (segitiga) ----------
def sail_tri(name, a, b, c, belly=0.35, n=20):
    a, b, c = Vector(a), Vector(b), Vector(c)
    verts, faces, idx = [], [], {}
    for j in range(n + 1):
        for i in range(n + 1 - j):
            u, v = i / n, j / n
            p = a * (1 - u - v) + b * u + c * v
            p.y -= belly * math.sin(math.pi * min(1.0, u + v)) * math.sin(math.pi * u)
            idx[(i, j)] = len(verts)
            verts.append(tuple(p))
    for j in range(n):
        for i in range(n - j):
            faces.append((idx[(i, j)], idx[(i + 1, j)], idx[(i, j + 1)]))
            if i < n - j - 1:
                faces.append((idx[(i + 1, j)], idx[(i + 1, j + 1)], idx[(i, j + 1)]))
    ob = mesh_obj(name, verts, faces, [sail_mat])
    sol = ob.modifiers.new("Solidify", "SOLIDIFY"); sol.thickness = 0.02
    return ob

sail_tri("LayarJib", (0.75, 0, 2.3), (5.95, 0, 2.95), (MAST_X, 0, 8.75), belly=0.4)

# ---------- tali-temali ----------
for i, (p1, p2) in enumerate([
    ((MAST_X, 0, 9.25), (6.05, 0, 2.95)),
    ((MAST_X, 0, 9.25), (-4.15, 0, 2.1)),
    ((MAST_X, 0, 8.6), (0.2, -1.42, 1.75)),
    ((MAST_X, 0, 8.6), (0.2, 1.42, 1.75)),
    ((-2.6, 0, 9.35), (-4.0, 0, 3.55)),
]):
    cylinder_between(f"Tali{i}", p1, p2, 0.016, rope_mat)

# bendera kecil di puncak tiang
verts, faces = [], []
for j in range(5):
    for i in range(13):
        u, v = i / 12, j / 4
        verts.append((MAST_X - u * 1.15, 0.16 * math.sin(u * 9.0) * u, 9.28 - v * 0.42))
for j in range(4):
    for i in range(12):
        a = j * 13 + i
        faces.append((a, a + 1, a + 14, a + 13))
flag = mesh_obj("Bendera", verts, faces, [red_mat])
sol = flag.modifiers.new("Solidify", "SOLIDIFY"); sol.thickness = 0.015

# ---------- laut ----------
bpy.ops.mesh.primitive_plane_add(size=700, location=(0, 0, 0))
sea = bpy.context.object; sea.name = "Laut"
sea.data.materials.append(sea_mat)

# ---------- langit senja (gradient world) + cakram matahari ----------
world = bpy.data.worlds.new("Senja")
scene.world = world
world.use_nodes = True
wnt = world.node_tree
bg = wnt.nodes["Background"]
bg.inputs["Strength"].default_value = 0.65
tex = wnt.nodes.new("ShaderNodeTexCoord")
sep = wnt.nodes.new("ShaderNodeSeparateXYZ")
mapr = wnt.nodes.new("ShaderNodeMapRange")
mapr.inputs["From Min"].default_value = -0.06
mapr.inputs["From Max"].default_value = 0.55
mapr.inputs["To Min"].default_value = 0.0
mapr.inputs["To Max"].default_value = 1.0
ramp = wnt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.0
ramp.color_ramp.elements[0].color = (1.0, 0.42, 0.14, 1.0)   # oranye horizon
ramp.color_ramp.elements[1].position = 1.0
ramp.color_ramp.elements[1].color = (0.05, 0.10, 0.30, 1.0)  # biru tua atas
e = ramp.color_ramp.elements.new(0.28)
e.color = (0.98, 0.55, 0.38, 1.0)                             # merah muda
e = ramp.color_ramp.elements.new(0.58)
e.color = (0.30, 0.26, 0.52, 1.0)                             # ungu
wnt.links.new(tex.outputs["Generated"], sep.inputs["Vector"])
wnt.links.new(sep.outputs["Z"], mapr.inputs["Value"])
wnt.links.new(mapr.outputs["Result"], ramp.inputs["Fac"])
wnt.links.new(ramp.outputs["Color"], bg.inputs["Color"])

# cakram matahari emissive, searah cahaya matahari
sun_dir = Vector((-0.78, 0.52, 0.13)).normalized()  # dari kapal ke matahari
bpy.ops.mesh.primitive_uv_sphere_add(radius=9, location=tuple(sun_dir * 260))
disc = bpy.context.object; disc.name = "CakramMatahari"
dm = bpy.data.materials.new("MatahariEmissive"); dm.use_nodes = True
em = dm.node_tree.nodes.new("ShaderNodeEmission")
em.inputs["Color"].default_value = (1.0, 0.45, 0.16, 1.0)
em.inputs["Strength"].default_value = 14.0
dm.node_tree.links.new(em.outputs[0], dm.node_tree.nodes["Material Output"].inputs["Surface"])
disc.data.materials.append(dm)

# ---------- cahaya ----------
sun_data = bpy.data.lights.new("MatahariSenja", "SUN")
sun_data.energy = 5.0
sun_data.color = (1.0, 0.52, 0.26)
sun_data.angle = 0.025
sun = bpy.data.objects.new("MatahariSenja", sun_data)
scene.collection.objects.link(sun)
sun.rotation_mode = "QUATERNION"
sun.rotation_quaternion = Vector((0, 0, -1)).rotation_difference(-sun_dir)

fill_data = bpy.data.lights.new("FillBiru", "SUN")
fill_data.energy = 0.4
fill_data.color = (0.45, 0.60, 0.95)
fill_data.use_shadow = False
fill = bpy.data.objects.new("FillBiru", fill_data)
scene.collection.objects.link(fill)
fill.rotation_euler = (math.radians(55), 0, math.radians(140))

# lentera buritan
cylinder_between("TiangLentera", (-4.15, 0, 2.0), (-4.3, 0, 3.1), 0.045, dark_wood)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.14, location=(-4.3, 0, 3.25))
lamp = bpy.context.object; lamp.name = "Lentera"
lm = bpy.data.materials.new("LenteraEmissive"); lm.use_nodes = True
em = lm.node_tree.nodes.new("ShaderNodeEmission")
em.inputs["Color"].default_value = (1.0, 0.62, 0.25, 1.0)
em.inputs["Strength"].default_value = 18.0
lm.node_tree.links.new(em.outputs[0], lm.node_tree.nodes["Material Output"].inputs["Surface"])
lamp.data.materials.append(lm)
pt_data = bpy.data.lights.new("CahayaLentera", "POINT")
pt_data.energy = 26.0
pt_data.color = (1.0, 0.60, 0.28)
pt = bpy.data.objects.new("CahayaLentera", pt_data)
scene.collection.objects.link(pt)
pt.location = (-4.3, 0, 3.25)

# ---------- kamera ----------
cam_data = bpy.data.cameras.new("Kamera")
cam_data.lens = 42
cam = bpy.data.objects.new("Kamera", cam_data)
scene.collection.objects.link(cam)
cam.location = (13.0, -18.0, 5.0)
target = Vector((-0.4, 0, 3.6))
cam.rotation_mode = "QUATERNION"
cam.rotation_quaternion = (target - Vector(cam.location)).to_track_quat("-Z", "Y")
scene.camera = cam

# ---------- render Cycles CPU 32 samples ----------
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 32
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.01
scene.cycles.use_denoising = True
try:
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
except Exception as exc:
    print("Denoiser fallback:", exc)
scene.cycles.max_bounces = 6
scene.render.resolution_x = 720
scene.render.resolution_y = 1280
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = OUT
scene.view_settings.view_transform = "AgX"
try:
    scene.view_settings.look = "Medium High Contrast"
except Exception as exc:
    print("Look fallback:", exc)
scene.view_settings.exposure = 0.15

print(f"BLENDER_VERSION={bpy.app.version_string}")
print(f"OBJECTS={len(scene.objects)} OUT={OUT}")
t0 = time.time()
bpy.ops.render.render(write_still=True)
print(f"RENDER_SECONDS={time.time() - t0:.2f}")
