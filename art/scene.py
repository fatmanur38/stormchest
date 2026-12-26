"""A tabletop model of Stormchest: a brass-bound wooden chest, a small village and a real little cloud. Blender, Cycles."""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); D = bpy.data
def lin(h): return [(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i+2], 16) / 255 for i in (1, 3, 5))] + [1]
def nodes(name):
    m = D.materials.new(name); m.use_nodes = True; t = m.node_tree; return m, t, next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
def image(t, file, scale, data=False):
    co = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); oi = t.nodes.new('ShaderNodeObjectInfo'); i = t.nodes.new('ShaderNodeTexImage'); i.image = D.images.load(f'{HERE}/tex/{file}', check_existing=True); i.projection = 'BOX'; i.projection_blend = .15
    if data: i.image.colorspace_settings.name = 'Non-Color'
    ml = t.nodes.new('ShaderNodeVectorMath'); ml.operation = 'SCALE'; ml.inputs[0].default_value = (7.3, 3.1, 5.7); t.links.new(oi.outputs['Random'], ml.inputs['Scale'])
    mp.inputs['Scale'].default_value = (scale,) * 3; t.links.new(co.outputs['Object'], mp.inputs[0]); t.links.new(ml.outputs[0], mp.inputs['Location']); t.links.new(mp.outputs[0], i.inputs[0]); return i
def wood(name, tint, scale=.9, gain=1, rough=.0, vary=.1):
    m, t, b = nodes(name); c = image(t, 'ash_veneer_diff.jpg', scale); hs = t.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 0; t.links.new(c.outputs[0], hs.inputs['Color'])
    ct = t.nodes.new('ShaderNodeBrightContrast'); ct.inputs['Contrast'].default_value = .9 * gain; ct.inputs['Bright'].default_value = .42; t.links.new(hs.outputs[0], ct.inputs[0])
    mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = lin(tint); t.links.new(ct.outputs[0], mx.inputs[6])
    oi = t.nodes.new('ShaderNodeObjectInfo'); mr = t.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value = 1 - vary; mr.inputs[4].default_value = 1 + vary; h2 = t.nodes.new('ShaderNodeHueSaturation'); t.links.new(oi.outputs['Random'], mr.inputs[0]); t.links.new(mr.outputs[0], h2.inputs['Value']); t.links.new(mx.outputs[2], h2.inputs['Color']); t.links.new(h2.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .5 + rough; n = image(t, 'ash_veneer_nor_gl.jpg', scale, True); nm = t.nodes.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = .7; t.links.new(n.outputs[0], nm.inputs[1]); t.links.new(nm.outputs[0], b.inputs['Normal']); return m
def plaster(name, col, rough=.85, scale=.8, s=.5):
    m, t, b = nodes(name); b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough; n = image(t, 'white_plaster_02_nor_gl.jpg', scale, True); nm = t.nodes.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = s; t.links.new(n.outputs[0], nm.inputs[1]); t.links.new(nm.outputs[0], b.inputs['Normal']); return m
def metal(name, col, rough):
    m, t, b = nodes(name); b.inputs['Base Color'].default_value = lin(col); b.inputs['Metallic'].default_value = 1; n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; n.inputs['Detail'].default_value = 5; r = t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = rough - .06; r.inputs[4].default_value = rough + .12; c = t.nodes.new('ShaderNodeTexCoord'); t.links.new(c.outputs['Object'], n.inputs[0]); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Roughness']); return m
def flat(name, col, rough=.6, glow=0):
    m, t, b = nodes(name); b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough
    if glow: b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = glow
    return m
def obj(me, name, m=None, parent=None, smooth=False):
    o = D.objects.new(name, me); bpy.context.collection.objects.link(o); o.parent = parent
    if m: me.materials.append(m)
    for p in me.polygons: p.use_smooth = smooth
    return o
def shade(o, bevel=0, seg=3, angle=35):
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(angle); b.harden_normals = True
    for p in o.data.polygons: p.use_smooth = True
    w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; return o
def box(name, size, loc, m, parent=None, bevel=.01):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts[:]); me = D.meshes.new(name); bm.to_mesh(me); bm.free(); o = obj(me, name, m, parent); o.location = loc; return shade(o, bevel)
def extrude(name, pts, depth, m, parent=None, bevel=.008, axis='y', smooth=True):
    """pts lie in x,z (axis y) or y,z (axis x)."""
    f3 = (lambda a, b, d: (a, d, b)) if axis == 'y' else (lambda a, b, d: (d, a, b)); bm = bmesh.new(); f = bm.faces.new([bm.verts.new(f3(a, b, -depth / 2)) for a, b in pts]); e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=f3(0, 0, depth), verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = D.meshes.new(name); bm.to_mesh(me); bm.free(); return shade(obj(me, name, m, parent), bevel)
def lathe(name, prof, m, parent=None, n=64):
    bm = bmesh.new(); R = [[bm.verts.new((r * math.cos(i * math.tau / n), r * math.sin(i * math.tau / n), z)) for i in range(n)] if r else [bm.verts.new((0, 0, z))] for r, z in prof]
    for p, q in zip(R, R[1:]):
        for i in range(n):
            j = (i + 1) % n; bm.faces.new([p[0], q[i], q[j]] if len(p) == 1 else [p[i], q[0], p[j]] if len(q) == 1 else [p[i], q[i], q[j], p[j]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = D.meshes.new(name); bm.to_mesh(me); bm.free(); return obj(me, name, m, parent, True)
def ring(name, R, r, m, parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=16); o = bpy.context.object; o.data.materials.append(m); o.parent = parent
    for p in o.data.polygons: p.use_smooth = True
    return o
def empty(name, parent=None, loc=(0, 0, 0)): o = D.objects.new(name, None); bpy.context.collection.objects.link(o); o.parent = parent; o.location = loc; return o
def cut(o, c):
    b = o.modifiers.new('c', 'BOOLEAN'); b.object = c; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; dg = bpy.context.evaluated_depsgraph_get()
    for q in list(o.modifiers):
        if q.type != 'BOOLEAN': o.modifiers.remove(q)
    dg = bpy.context.evaluated_depsgraph_get(); me = D.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; D.objects.remove(c)

def materials():
    return dict(oak=wood('oak', '#263a62', .75, 1.6, -.08, .07), trim=wood('trim', '#1d2b48', .75, 1.4, -.08), inner=wood('inner', '#b98a5c', .75, 1.2), pale=wood('pale', '#e9e2d5', 1.6, .5, .15, .04), brass=metal('brass', '#c9a15a', .27), gold=metal('gold', '#e2b04c', .24), iron=metal('iron', '#3b3a3c', .45), felt=plaster('felt', '#1f3158', .95, 2, .8),
        wall=plaster('wall', '#e6e1d8', .9, 1.4, .35), slate=plaster('slate', '#8c97a6', .8, 1.6, .5), terra=plaster('terra', '#b4573a', .8, 1.6, .5), dark=flat('dark', '#2a3040', .5), lit=flat('lit', '#ffc36b', .5, 5), wire=flat('wire', '#f3f6fa', .35))

# ---- chest: L long, W deep, H high; every board, band and rivet is its own piece ------------------------------
L, W, H, R = 2.05, 1.2, .82, .6
def rivet(p, d, M, parent, r=.021):
    o = lathe('rivet', [(0, r * .75), (r * .5, r * .66), (r * .87, r * .36), (r, 0)], M['brass'], parent, 20); o.location = p; o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); return o
def chest(M, angle, coins=None):
    root = empty('chest'); n = 4; h = H / n
    for i in range(n):
        for s in (-1, 1): box('board', (L, .06, h - .006), (0, s * (W / 2 - .03), h * (i + .5)), M['oak'], root, .008)
        for s in (-1, 1): q = box('end', (W - .13, .055, h - .006), (s * (L / 2 - .035), 0, h * (i + .5)), M['oak'], root, .008); q.rotation_euler.z = math.pi / 2
    box('floor', (L - .1, W - .1, .05), (0, 0, .03), M['felt'], root); box('plinth', (L + .07, W + .07, .1), (0, 0, .02), M['trim'], root, .014); q = box('fill', (L - .1, W - .1, .02), (0, 0, .22), M['felt'], root)
    for s in (-1, 1): box('lip', (L + .03, .085, .04), (0, s * (W / 2 - .03), H + .002), M['trim'], root, .01); q = box('lip', (W - .14, .085, .04), (s * (L / 2 - .03), 0, H + .002), M['trim'], root, .01); q.rotation_euler.z = math.pi / 2
    hinge = empty('hinge', root, (0, W / 2, H + .03)); lid = empty('lid', hinge, (0, -W / 2, 0)); k = 11; sp = .5
    # the lid is a shallow barrel: staves on an arc
    half = W / 2; rise = .43; rad = (half * half + rise * rise) / (2 * rise); th = math.asin(half / rad); zc = rise - rad
    P = lambda a, r=0: (math.sin(a) * (rad + r), zc + math.cos(a) * (rad + r))
    for i in range(k):
        a, b = -th + 2 * th * i / k + .004, -th + 2 * th * (i + 1) / k - .004; extrude('stave', [P(a), P(b), P(b, -.055), P(a, -.055)], L, M['oak'], lid, .008, 'x')
    for s in (-1, 1):
        arc = [P(-th + 2 * th * i / 24, -.05) for i in range(25)]; e = extrude('cap', arc, .055, M['oak'], lid, .006, 'x'); e.location.x = s * (L / 2 - .045)
    for s in (-1, 1): box('rail', (L + .02, .07, .07), (0, s * (half - .02), .02), M['trim'], lid, .012); 
    for s in (-1, 1): q = box('rail', (W - .1, .07, .07), (s * (L / 2 - .025), 0, .02), M['trim'], lid, .012); q.rotation_euler.z = math.pi / 2
    for i in range(k):
        a, b = -th + 2 * th * i / k + .004, -th + 2 * th * (i + 1) / k - .004; extrude('lining', [P(a, -.056), P(b, -.056), P(b, -.062), P(a, -.062)], L - .13, M['inner'], lid, .002, 'x')
    for i in range(n):
        for s in (-1, 1): box('lining', (L - .13, .006, h - .006), (0, s * (W / 2 - .064), h * (i + .5)), M['inner'], root, .002)
    # brass bands and rivets
    for x in (-.68, .68):
        A = [-th + 2 * th * i / 40 for i in range(41)]; out = [P(a, .014) for a in A]; inn = [P(a, -.004) for a in A][::-1]; b = extrude('band', out + inn, .13, M['brass'], lid, .004, 'x'); b.location.x = x
        for a in (-.9, -.55, -.2, .2, .55, .9):
            for d in (-.043, .043): y, z = P(a * th, .014); rivet((x + d, y, z), (0, math.sin(a * th), math.cos(a * th)), M, lid, .015)
        for s in (-1, 1):
            box('band', (.13, .018, H - .03), (x, s * (W / 2 + .004), H / 2 + .02), M['brass'], root, .004); box('band', (.13, .02, .085), (x, s * (half + .02), .02), M['brass'], lid, .004)
            for z in (.16, .34, .52, .7):
                for d in (-.043, .043): rivet((x + d, s * (W / 2 + .013), z), (0, s, 0), M, root, .015)
    for sx in (-1, 1):
        for sy in (-1, 1):
            for z in (.13, H - .07):
                box('corner', (.2, .016, .16), (sx * (L / 2 - .092), sy * (W / 2 + .004), z), M['brass'], root, .004); box('corner', (.016, .2, .16), (sx * (L / 2 + .004), sy * (W / 2 - .092), z), M['brass'], root, .004)
                for d in (.05, .15): rivet((sx * (L / 2 - d), sy * (W / 2 + .012), z), (0, sy, 0), M, root, .013)
        hn = ring('handle', .13, .017, M['brass'], root); hn.location = (sx * (L / 2 + .035), 0, .47); hn.rotation_euler = (0, math.pi / 2 + sx * -.14, 0); box('mount', (.03, .16, .07), (sx * (L / 2 + .012), 0, .6), M['brass'], root, .008)
    # lock plate and hasp
    pl = [(.15 * math.cos(t) * (1 if math.sin(t) > 0 else .92), .17 * math.sin(t) - (.05 if math.sin(t) < 0 else 0)) for t in [math.tau * i / 48 for i in range(48)]]
    e = extrude('plate', pl, .02, M['brass'], root, .005); e.location = (0, -W / 2 - .008, .56); kh = lathe('key', [(0, .004), (.026, .004), (.026, 0)], M['dark'], root, 24); kh.location = (0, -W / 2 - .0185, .575); kh.rotation_euler.x = math.pi / 2; box('slot', (.018, .006, .07), (0, -W / 2 - .0185, .535), M['dark'], root, 0)
    for t in (.6, 2.54, 3.9, 5.5): rivet((.115 * math.cos(t), -W / 2 - .018, .55 + .135 * math.sin(t)), (0, -1, 0), M, root, .012)
    box('hasp', (.1, .022, .19), (0, -half - .022, -.0), M['brass'], lid, .006); rivet((0, -half - .033, .055), (0, -1, 0), M, lid, .018)
    hinge.rotation_euler.x = -math.radians(angle)
    if coins: heap(M, root)
    return root
def coin_mesh(M):
    if 'coin' in D.meshes: return D.meshes['coin']
    o = lathe('coin', [(0, .012), (.115, .012), (.121, .0165), (.136, .0165), (.14, .013), (.14, -.013), (.136, -.0165), (.121, -.0165), (.115, -.012), (0, -.012)], M['gold'], None, 180); me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    for v in bm.verts:   # reeded edge
        r = math.hypot(v.co.x, v.co.y)
        if r > .139 and int(round(math.atan2(v.co.y, v.co.x) / math.tau * 180)) % 2: v.co.x *= .988; v.co.y *= .988
    def bar(cx, cy, sx, sy):
        for z in (.012, -.012): g = bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(sx, sy, .008), verts=g['verts']); bmesh.ops.translate(bm, vec=(cx, cy, z), verts=g['verts'])
    for s in (-1, 1): bar(s * .042, 0, .016, .0679); bar(0, s * .042, .1, .016)
    bm.to_mesh(me); bm.free(); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(40); dg = bpy.context.evaluated_depsgraph_get(); m2 = D.meshes.new_from_object(o.evaluated_get(dg)); D.objects.remove(o); D.meshes.remove(me); m2.name = 'coin'; return m2
def put(M, m, parent=None): o = D.objects.new('coin', coin_mesh(M)); bpy.context.collection.objects.link(o); o.parent = parent; o.matrix_local = m; return o
def heap(M, root):
    import json
    f = f'{HERE}/heap.json'
    if not os.path.exists(f): json.dump(drop(), open(f, 'w'))
    for m in json.load(open(f)): put(M, Matrix(m), root)
def drop(count=230):
    sc = bpy.context.scene; random.seed(5); bpy.ops.rigidbody.world_add(); w = sc.rigidbody_world; w.substeps_per_frame = 16; w.solver_iterations = 20
    def rb(o, kind, shape):
        bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(type=kind); q = o.rigid_body; q.collision_shape = shape; q.friction = .6; q.restitution = 0; q.use_margin = True; q.collision_margin = .0015; q.linear_damping = .15; q.angular_damping = .35
    wl = []
    for s, l in (((3, 3, .4), (0, 0, .03)), ((.6, 3, 9), (-L / 2 - .23, 0, 4.4)), ((.6, 3, 9), (L / 2 + .23, 0, 4.4)), ((3, .6, 9), (0, -W / 2 - .23, 4.4)), ((3, .6, 9), (0, W / 2 + .23, 4.4))): bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=bm.verts[:]); me = D.meshes.new('w'); bm.to_mesh(me); bm.free(); o = obj(me, 'w'); o.location = l; rb(o, 'PASSIVE', 'BOX'); wl.append(o)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1); bmesh.ops.scale(bm, vec=(.92, .5, .62), verts=bm.verts[:]); me = D.meshes.new('d'); bm.to_mesh(me); bm.free(); o = obj(me, 'd'); o.location.z = .22; rb(o, 'PASSIVE', 'CONVEX_HULL'); wl.append(o)
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=18, radius1=.14, radius2=.14, depth=.033); me = D.meshes.new('p'); bm.to_mesh(me); bm.free(); cs = []
    for i in range(count): o = D.objects.new('p', me); bpy.context.collection.objects.link(o); o.location = (random.uniform(-.75, .75), random.uniform(-.35, .35), 1 + i * .03); o.rotation_euler = (random.uniform(-.6, .6), random.uniform(-.6, .6), random.random() * 6); rb(o, 'ACTIVE', 'CYLINDER'); cs.append(o)
    sc.frame_end = w.point_cache.frame_end = 200
    for f in range(1, 201): sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get(); ms = [o.evaluated_get(dg).matrix_world.copy() for o in cs]
    for o in wl + cs: D.objects.remove(o)
    bpy.ops.rigidbody.world_remove(); sc.frame_set(1); hi = lambda m: H + .03 + .36 * max(0, 1 - (m.translation.x / .95) ** 2) * max(0, 1 - (m.translation.y / .56) ** 2) ** .5
    ok = [m for m in ms if abs(m.translation.x) < L / 2 and abs(m.translation.y) < W / 2 and .1 < m.translation.z < hi(m)]; print('coins', len(ok)); return [[list(r) for r in m] for m in ok]

# ---- village --------------------------------------------------------------------------------------------------
def house(M, loc, w, d, h, roof='slate', turn=0, lit=False, pitch=.72, windows=2, floors=1, chim=True):
    r = empty('house'); r.location = loc; r.rotation_euler.z = turn; p = w / 2 * pitch * 1.25
    body = extrude('walls', [(-w / 2, 0), (w / 2, 0), (w / 2, h), (0, h + p), (-w / 2, h)], d, M['wall'], r, 0)
    ww, wh = w * .15, h * .3 / max(1, floors * .7); xs = [-w * .24, w * .24]
    holes = [(x, h * (.62 if floors == 1 else .74), ww, wh) for x in xs] + ([(w * .24, h * .3, ww, wh)] if floors == 2 else []); door = (0 if floors == 1 else -w * .24, h * .2 if floors == 1 else h * .19, w * .17, h * .44 if floors == 1 else h * .38)
    for i, (x, z, a, b) in enumerate(holes + [door]):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(a, .1, b), verts=bm.verts[:]); bmesh.ops.translate(bm, vec=(x, -d / 2, z + (0 if i < len(holes) else 0)), verts=bm.verts[:]); me = D.meshes.new('h'); bm.to_mesh(me); bm.free(); c = obj(me, 'h', None, r); bpy.context.view_layer.update(); cut(body, c)
        box('glass', (a, .008, b), (x, -d / 2 + .044, z), M['lit'] if lit and i < len(holes) else M['dark'], r, 0)
        if i < len(holes): box('bar', (a * .09, .012, b), (x, -d / 2 + .03, z), M['wall'], r, 0); box('sill', (a * 1.3, .03, .012), (x, -d / 2 - .006, z - b / 2 - .006), M['wall'], r, .002)
    shade(body, .004, 2); t = .022; o = .055; sl = p / (w / 2)
    for s in (-1, 1): extrude('roof', [(0, h + p + .004), (s * (w / 2 + o), h - o * sl + .004), (s * (w / 2 + o), h - o * sl + .004 + t * 1.4), (0, h + p + .004 + t * 1.4)], d + .1, M[roof], r, .003)
    if chim: box('chimney', (.07, .07, .2), (w * .24, d * .12, h + p * .72), M['wall'], r, .004); box('pot', (.09, .09, .018), (w * .24, d * .12, h + p * .72 + .105), M[roof], r, .003)
    return r
def village(M, lit):
    base = empty('village')
    box('board', (3.6, 1.75, .07), (0, .15, .035), M['pale'], base, .012)
    for a in [((-1.42, .1, .07), .46, .5, .5, 'slate', .12), ((-.86, .42, .07), .44, .5, .82, 'slate', -.05, False, .8, 2, 2), ((-.72, -.32, .07), .5, .46, .4, 'slate', .06), ((-.16, .35, .07), .56, .52, .62, 'slate', 0), ((.4, .58, .07), .42, .46, .95, 'slate', .04, False, .85, 2, 2), ((.92, .3, .07), .5, .52, .52, 'slate', -.1), ((1.42, .5, .07), .42, .46, .7, 'slate', .08, False, .8, 2, 2), ((1.36, -.3, .07), .46, .42, .4, 'slate', -.16)]:
        q = house(M, *a); q.parent = base
    q = house(M, (.28, -.3, .07), .56, .5, .48, 'terra', -.05, lit); q.parent = base
    random.seed(4)
    for x, y, s in ((-1.05, -.5, .2), (-.2, -.45, .15), (.86, -.38, .19), (-1.6, -.35, .15), (.68, .05, .22), (1.66, .12, .17)):   # turned wooden trees
        t = lathe('tree', [(0, s * 2.1), (s * .1, s * 2.0), (s * .33, s * 1.4), (s * .42, s * .95), (s * .3, s * .55), (0, s * .5)], M['pale'], base, 40); t.location = (x, y, .07); k = lathe('trunk', [(.012, s * .6), (.012, 0)], M['trim'], base, 12); k.location = (x, y, .07)
    return base

# ---- cloud ----------------------------------------------------------------------------------------------------
def cloud(loc, size, col='#ffffff', dens=16, rain=0, M=None, flash=0):
    m = D.materials.new('mist'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); out = t.nodes.new('ShaderNodeOutputMaterial'); v = t.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Color'].default_value = lin(col); v.inputs['Anisotropy'].default_value = .25; t.links.new(v.outputs[0], out.inputs['Volume'])
    co = t.nodes.new('ShaderNodeTexCoord'); N = []
    for sc, amp in ((1.7, .42), (5.5, .17)): n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = 4; t.links.new(co.outputs['Object'], n.inputs[0]); s = t.nodes.new('ShaderNodeVectorMath'); s.operation = 'SUBTRACT'; s.inputs[1].default_value = (.5,) * 3; t.links.new(n.outputs['Color'], s.inputs[0]); k = t.nodes.new('ShaderNodeVectorMath'); k.operation = 'SCALE'; k.inputs['Scale'].default_value = amp * 2; t.links.new(s.outputs[0], k.inputs[0]); N.append(k)
    p = co.outputs['Object']
    for k in N: a = t.nodes.new('ShaderNodeVectorMath'); a.operation = 'ADD'; t.links.new(p, a.inputs[0]); t.links.new(k.outputs[0], a.inputs[1]); p = a.outputs[0]
    prev = None
    for x, y, z, r in ((-.95, 0, -.12, .42), (-.5, .08, .1, .56), (.05, 0, .26, .68), (.58, .05, .08, .55), (1.0, 0, -.14, .4), (0, -.2, -.1, .56), (-.35, -.1, -.18, .48), (.45, -.12, -.16, .46)):
        d = t.nodes.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = (x, y, z); t.links.new(p, d.inputs[0]); q = t.nodes.new('ShaderNodeMath'); q.operation = 'DIVIDE'; q.inputs[1].default_value = r; t.links.new(d.outputs['Value'], q.inputs[0])
        if prev: mn = t.nodes.new('ShaderNodeMath'); mn.operation = 'MINIMUM'; t.links.new(prev.outputs[0], mn.inputs[0]); t.links.new(q.outputs[0], mn.inputs[1]); prev = mn
        else: prev = q
    mr = t.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs[1].default_value = 1; mr.inputs[2].default_value = .62; mr.inputs[3].default_value = 0; mr.inputs[4].default_value = dens / size; t.links.new(prev.outputs[0], mr.inputs[0]); t.links.new(mr.outputs[0], v.inputs['Density'])
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); bmesh.ops.scale(bm, vec=(1.75, 1.1, 1.15), verts=bm.verts[:]); me = D.meshes.new('cloud'); bm.to_mesh(me); bm.free(); o = obj(me, 'cloud', m); o.location = loc; o.scale = (size,) * 3
    if flash: l = D.lights.new('flash', 'POINT'); l.energy = flash; l.color = lin('#ffd9a0')[:3]; l.shadow_soft_size = .1; q = D.objects.new('flash', l); bpy.context.collection.objects.link(q); q.location = Vector(loc) + Vector((.1, -.1, -.1)) * size
    if rain:
        random.seed(11)
        for i in range(rain): x, y = random.uniform(-.95, .95) * size, random.uniform(-.2, .45) * size; a = loc[2] - .05 * size; b = random.uniform(.12, .5); w = lathe('rain', [(.0027, 0), (.0027, b - a)], M['wire'], None, 6); w.location = (loc[0] + x, loc[1] + y, a)
    return o

# ---- studio ---------------------------------------------------------------------------------------------------
def studio(res, samples, target, width, az, el, lens=70, fstop=5.6, focus=None):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = samples; c.use_denoising = True; c.volume_bounces = 5; c.max_bounces = 10
    if os.environ.get('GPU'):
        pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices(); c.device = 'GPU'
        for d in pr.devices: d.use = d.type == 'METAL'
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = float(os.environ.get('EXP', .1)); sc.render.resolution_x, sc.render.resolution_y = res
    w = D.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; bg = next(n for n in t.nodes if n.type == 'BACKGROUND'); e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = D.images.load(f'{HERE}/tex/hall.hdr'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2] = 2.2; co = t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Generated'], mp.inputs[0]); t.links.new(mp.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .27
    # paper sweep
    pts = [(-9, 0), (3.2, 0)] + [(3.2 + 2.2 * math.sin(a), 2.2 - 2.2 * math.cos(a)) for a in [math.pi / 2 * i / 24 for i in range(1, 25)]] + [(5.4, 14)]; bm = bmesh.new(); A = [bm.verts.new((-22, y, z)) for y, z in pts]; B = [bm.verts.new((22, y, z)) for y, z in pts]
    for i in range(len(pts) - 1): bm.faces.new([A[i], B[i], B[i + 1], A[i + 1]])
    me = D.meshes.new('sweep'); bm.to_mesh(me); bm.free(); obj(me, 'sweep', plaster('paper', os.environ.get('PAPER', '#a9bcd8'), .95, .35, .12), None, True)
    T = Vector(target); a, l = math.radians(az), math.radians(el); d = Vector((math.sin(a) * math.cos(l), -math.cos(a) * math.cos(l), math.sin(l))); cam = D.cameras.new('c'); cam.lens = lens; cam.sensor_width = 36; cam.sensor_fit = 'HORIZONTAL'; dist = width * lens / 36; o = D.objects.new('c', cam); bpy.context.collection.objects.link(o); o.location = T + d * dist; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    cam.dof.use_dof = True; cam.dof.aperture_fstop = fstop / 20; cam.dof.focus_distance = (o.location - Vector(focus or target)).length
    def area(p, size, power, col, at=(0, 0, .6)): q = D.lights.new('l', 'AREA'); q.shape = 'DISK'; q.size = size; q.energy = power; q.color = lin(col)[:3]; ob = D.objects.new('l', q); bpy.context.collection.objects.link(ob); ob.location = p; ob.rotation_euler = (Vector(at) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    area((-6.2, -3.6, 5.2), .9, 1500, '#ffe6c8'); area((5, 1.5, 4.5), 2.5, 260, '#d9e6ff')
FRAMES = 78
def ease(f, a, b):
    x = max(0, min(1, (f - a) / (b - a))); return x * x * (3 - 2 * x)
def spring(f, a, b):
    x = max(0, min(1, (f - a) / (b - a))); return 1 - math.exp(-5.2 * x) * math.cos(6.2 * x) * (1 - x)
HOME, CHEST = Vector((-.45, -.66, .02)), Vector((1.2, -1.2, 1.0))
def build():
    """The whole set once, and a function that puts it in the state of a frame."""
    M = materials(); c = chest(M, 0, True); c.location = (1.36, -1.25, 0); c.rotation_euler.z = math.radians(-22); hinge = next(o for o in D.objects if o.name.startswith('hinge'))
    v = village(M, True); v.location = (-.75, .2, 0); lit = next(n for n in M['lit'].node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); lit.inputs['Base Color'].default_value = lin('#2a3040')
    cl = cloud((-.55, .3, 2.45), .95, '#aab3c4', 22, 90, M, 5); mist = D.materials['mist'].node_tree.nodes; vol = next(n for n in mist if n.type == 'PRINCIPLED_VOLUME'); den = next(n for n in mist if n.type == 'MAP_RANGE'); flash = next(o for o in D.objects if o.name.startswith('flash')); wires = [o for o in D.objects if o.name.startswith('rain')]
    random.seed(2); fly = []
    for i in range(6): fly.append((put(M, Matrix()), 44 + i * 2, Vector((CHEST.x - .5 + .17 * i, CHEST.y + random.uniform(-.1, .15), .95)), HOME + Vector([(0, 0, 0), (.27, -.06, 0), (.01, .015, .035), (-.24, -.09, 0), (.26, -.05, .035), (.02, -.01, .07)][i]), random.uniform(1.0, 1.35), random.random() * 6))
    A, B = lin('#ffffff'), lin('#aab3c4')
    def at(f):
        s = ease(f, 0, 26); vol.inputs['Color'].default_value = [a + (b - a) * s for a, b in zip(A, B)]; den.inputs[4].default_value = (9 + 14 * s) / .95; cl.location.z = 2.75 - .3 * s; cl.location.x = -.2 - .35 * s; flash.data.energy = 6 * s * (1 + 5 * max(0, 1 - abs(f - 24) / 2) + 4 * max(0, 1 - abs(f - 29) / 2))
        for i, w in enumerate(wires): g = ease(f, 18 + i % 9, 30 + i % 9); w.scale.z = max(g, 1e-4); w.hide_render = g < .01
        hinge.rotation_euler.x = -math.radians(72) * (spring(f, 32, 56) if f > 32 else 0)
        for o, a, p, q, h, turn in fly:
            x = max(0, min(1, (f - a) / 17)); o.hide_render = x <= 0; e = x; z = p.z + (q.z - p.z) * e + h * 4 * e * (1 - e) * .75; o.location = (p.x + (q.x - p.x) * e, p.y + (q.y - p.y) * e, z); o.rotation_euler = ((1 - e) * 9.4, (1 - e) * 3.1, turn)
        lit.inputs['Emission Strength'].default_value = 5 * ease(f, 62, 70)
        bpy.context.view_layer.update()
    return at
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; view = a[0]; W_, H_, S_ = map(int, a[1:4]); fs = range(FRAMES) if a[4] == 'all' else [int(x) for x in a[4:]]; os.makedirs(f'{HERE}/{view}', exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True); at = build()
    if view == 'wide': studio((W_, H_), S_, (-1.52, 0, 1.62), 9.6, 0, 9.5, 75, 5.6, (.2, -.9, .6))
    else: studio((W_, H_), S_, (-.02, 0, 1.5), 5.75, 0, 9.5, 75, 5.6, (.2, -.9, .6))
    bpy.context.scene.render.use_persistent_data = True; import time
    for f in fs:
        p = f'{HERE}/{view}/{f:03d}.png'
        if len(a) > 4 and a[4] == 'all' and os.path.exists(p): continue
        t0 = time.time(); at(f); bpy.context.scene.render.filepath = p; bpy.ops.render.render(write_still=True); print('DONE', view, f, round(time.time() - t0, 1), flush=True)
