"""Soft clay objects for the Stormchest site, modelled and rendered in Blender (Cycles)."""
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, Euler
HERE = os.path.dirname(os.path.abspath(__file__))

def lin(h):
    v = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v] + [1]
MATS = {}
def mat(name, col, rough=.62, sss=.12, bump=.06, glow=0, coat=0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough
    b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.5, .35, .25); b.inputs['Subsurface Scale'].default_value = .12
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    if glow: b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = glow
    if bump:
        co = nt.nodes.new('ShaderNodeTexCoord'); prev = None
        for scale, dist in ((70, .0035), (3.2, .03)):
            n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 3
            u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump * 5; u.inputs['Distance'].default_value = dist
            nt.links.new(co.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs[0], u.inputs['Height'])
            if prev: nt.links.new(prev.outputs[0], u.inputs['Normal'])
            prev = u
        nt.links.new(prev.outputs[0], b.inputs['Normal'])
    MATS[name] = m; return m
CREAM = lambda: mat('cream', '#efe8dc'); NAVY = lambda: mat('navy', '#22335a', .55); BLUE = lambda: mat('blue', '#4a6dc4', .6)
HONEY = lambda: mat('honey', '#f7c052', .36, .12, .03, coat=.25); CORAL = lambda: mat('coral', '#e2745a'); LEAF = lambda: mat('leaf', '#7fb58f'); DARK = lambda: mat('dark', '#141d33', .18, 0, 0, coat=.6)
WHITE = lambda: mat('white', '#ffffff', .4, 0, 0, glow=.35); INNER = lambda: mat('inner', '#dcb68e', .75); LIT = lambda: mat('lit', '#ffcf6e', .5, 0, 0, glow=1.5); PANE = lambda: mat('pane', '#9db9ea', .3, 0, 0)

def link(me, name, m, parent=None):
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    for p in me.polygons: p.use_smooth = True
    if parent: o.parent = parent
    return o
def bake(o):
    """Applies the modifiers without operators, so it also works in the background."""
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
    for p in me.polygons: p.use_smooth = True
    return o
def soft(o, voxel=.03, smooth=8):
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    if smooth: s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = smooth
    return bake(o)
def pillow(name, a, b, c, m, n=5, k=None, low=None, div=48, parent=None, loc=(0, 0, 0)):
    """A box so round that it reads as a cushion: |x|^n + (|y|^k + |z|^k)^(n/k) = 1."""
    k = k or n; low = low or c; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=div, use_grid_fill=True)
    for v in bm.verts:
        d = v.co; f = abs(d.x / a) ** n + (abs(d.y / b) ** k + abs(d.z / (c if d.z > 0 else low)) ** k) ** (n / k); v.co = d * f ** (-1 / n)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(me, name, m, parent); o.location = loc; return o
def boolean(o, cut, op='DIFFERENCE'):
    q = o.modifiers.new('b', 'BOOLEAN'); q.object = cut; q.operation = op; q.solver = 'EXACT'; bake(o); bpy.data.objects.remove(cut); return o
def block(size, loc):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); me = bpy.data.meshes.new('cut'); bm.to_mesh(me); bm.free(); o = link(me, 'cut', None); o.scale = size; o.location = loc; bpy.context.view_layer.update(); return o
def tube(name, pts, r, m, parent=None, res=10):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = False; s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1); s.resolution_u = res
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    c.materials.append(m); o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); o.parent = parent
    for q in (pts[0], pts[-1]): ball(name + 'c', (r,) * 3, q, m, parent)
    return o
def ball(name, s, loc, m, parent=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=1); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(me, name, m, parent); o.scale = s; o.location = loc; return o
def prism(name, outline, depth, m, voxel=.03, smooth=8, parent=None):
    """An outline in x and z, given thickness along y and softened."""
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, -depth / 2, z)) for x, z in outline]); e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, depth, 0), verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(me, name, m, parent); soft(o, voxel, smooth); o.data.materials.clear(); o.data.materials.append(m); return o
def empty(name='root', parent=None):
    o = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(o); o.parent = parent; return o

# ---- coin -------------------------------------------------------------------------------------------------
COIN = None
def coin_mesh():
    global COIN
    if COIN: return COIN
    prof = [(0, .058), (.24, .058), (.30, .058), (.335, .066), (.36, .088), (.40, .096), (.445, .088), (.475, .06), (.485, 0)]
    prof = prof + [(r, -z) for r, z in prof[-2::-1]]; bm = bmesh.new(); n = 72; rings = []
    for r, z in prof: rings.append([bm.verts.new((r * math.cos(t * math.tau / n), r * math.sin(t * math.tau / n), z)) for t in range(n)] if r else [bm.verts.new((0, 0, z))])
    for p, q in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new([p[0], q[i], q[j]] if len(p) == 1 else [p[i], q[0], p[j]] if len(q) == 1 else [p[i], q[i], q[j], p[j]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = bpy.data.meshes.new('coin'); bm.to_mesh(me); bm.free(); o = link(me, 'coin', HONEY()); o.modifiers.new('s', 'SUBSURF').render_levels = 1; o.modifiers['s'].levels = 1; bake(o)
    for z in (.058, -.058):   # a raised square ring, our own mark
        for w, d, cut in ((.15, .035, .075),):
            p = pillow('m', w, w, d, None, 6, div=14); p.location.z = z; bpy.context.view_layer.update(); hole = block((cut * 2, cut * 2, .4), (0, 0, z)); boolean(p, hole)
            bm = bmesh.new(); bm.from_mesh(o.data); q = p.data.copy(); q.transform(Matrix.Translation(p.location)); bm.from_mesh(q); bm.to_mesh(o.data); bm.free(); bpy.data.objects.remove(p)
    bpy.context.collection.objects.unlink(o)
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.clear(); o.data.materials.append(HONEY()); COIN = o.data; return COIN
def coin(loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new('coin', coin_mesh()); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.parent = parent; return o

# ---- chest ------------------------------------------------------------------------------------------------
A, B, SEAM, FLOOR = 1.32, .98, .42, -.86
def depth(x, z, a=A, b=B, low=-FLOOR, n=5.5, k=4.2):
    """How far the front of the body stands out at x, z."""
    f = max(0, 1 - abs(x / a) ** n) ** (k / n) - abs(z / (1.5 if z > 0 else low)) ** k; return b * max(0, f) ** (1 / k)
def paint(o, inside, inner):
    o.data.materials.append(inner)
    for p in o.data.polygons:
        if inside(p.center): p.material_index = 1
def strap(x0, w, prof, m, parent, h=.075, mid=0):
    """A soft band laid around a cross-section given as a list of (y, z) points."""
    bm = bmesh.new(); T = 14; rows = []; n = len(prof)
    for i, (y, z) in enumerate(prof):
        p, q = prof[max(0, i - 1)], prof[min(n - 1, i + 1)]; t = Vector((q[0] - p[0], q[1] - p[1])).normalized(); nr = Vector((t.y, -t.x)); nr = -nr if nr.dot(Vector((y, z - mid))) < 0 else nr; row = []
        for j in range(T + 1):
            u = -1 + 2 * j / T; e = h * (1 - abs(u) ** 4) ** .5 - .03; end = min(i, n - 1 - i); e -= .07 * max(0, 1 - end / 1.5); row.append(bm.verts.new((x0 + w * u, y + nr.x * e, z + nr.y * e)))
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for j in range(T): bm.faces.new([a[j], a[j + 1], b[j + 1], b[j]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = bpy.data.meshes.new('strap'); bm.to_mesh(me); bm.free(); o = link(me, 'strap', m, parent); s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = 2; return o
def pile(root):
    """Coins that the physics engine dropped into the chest. Plain cylinders fall; the real coins take their places."""
    import json
    path = f'{HERE}/pile.json'
    if not os.path.exists(path): json.dump(drop(), open(path, 'w'))
    for m in json.load(open(path)):
        o = coin(); o.matrix_world = Matrix(m)
def drop(count=58, s=.62):
    sc = bpy.context.scene; random.seed(7); bpy.ops.rigidbody.world_add(); w = sc.rigidbody_world; w.substeps_per_frame = 12; w.solver_iterations = 20
    def rb(o, kind, shape):
        bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.rigidbody.object_add(type=kind); q = o.rigid_body
        q.collision_shape = shape; q.friction = .7; q.restitution = 0; q.use_margin = True; q.collision_margin = .003; q.linear_damping = .2; q.angular_damping = .4
    walls = [block(z, l) for z, l in (((3, 3, .2), (0, 0, -.12)), ((.6, 3, 16), (-A - .13, 0, 7.6)), ((.6, 3, 16), (A + .13, 0, 7.6)), ((3, .6, 16), (0, -B - .13, 7.6)), ((3, .6, 16), (0, B + .13, 7.6)))]
    for o in walls: rb(o, 'PASSIVE', 'BOX')
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1); bmesh.ops.scale(bm, vec=(.85, .6, .42), verts=bm.verts[:]); me = bpy.data.meshes.new('dome'); bm.to_mesh(me); bm.free(); dome = link(me, 'dome', None); rb(dome, 'PASSIVE', 'CONVEX_HULL'); walls.append(dome)
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=.485 * s, radius2=.485 * s, depth=.19 * s); me = bpy.data.meshes.new('puck'); bm.to_mesh(me); bm.free(); cs = []
    for i in range(count):
        o = bpy.data.objects.new('puck', me); bpy.context.collection.objects.link(o); o.location = (random.uniform(-.55, .55), random.uniform(-.28, .28), .7 + i * .13); o.rotation_euler = (random.uniform(-.5, .5), random.uniform(-.5, .5), random.random() * 6); rb(o, 'ACTIVE', 'CONVEX_HULL'); cs.append(o)
    sc.frame_end = w.point_cache.frame_end = 200
    for f in range(1, 201): sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get(); ms = [o.evaluated_get(dg).matrix_world.copy() for o in cs]
    for o in walls + cs: bpy.data.objects.remove(o)
    bpy.ops.rigidbody.world_remove(); sc.frame_set(1); ok = [m for m in ms if -.1 < m.translation.z < 1.5 and abs(m.translation.x) < A and abs(m.translation.y) < B]
    print('coins', len(ok), 'top', max(m.translation.z for m in ok)); return [[list(r) for r in m @ Matrix.Scale(s, 4)] for m in ok]
def chest(face='calm', open_=False, coins=False):
    root = empty('chest'); wall = .13
    body = pillow('body', A, B, 1.5, BLUE(), 5.5, 4.2, low=-FLOOR, div=70, parent=root); boolean(body, block((4, 4, 3), (0, 0, SEAM + 1.5)))
    if open_: boolean(body, pillow('in', A - wall, B - wall, 1.5, None, 5.5, 4.2, low=-FLOOR - wall, div=40))
    soft(body, .024, 6); body.data.materials.clear(); body.data.materials.append(BLUE())
    if open_: paint(body, lambda c: c.z > SEAM - .02 and False or (abs(c.x / (A - wall * .55)) ** 5.5 + (abs(c.y / (B - wall * .55)) ** 4.2 + abs(min(c.z, 0) / (-FLOOR - wall * .55)) ** 4.2) ** (5.5 / 4.2)) < 1 and c.z < SEAM - .03, INNER())
    hinge = empty('hinge', root); hinge.location = (0, B - .1, SEAM + .03); top, lift = .92, .035
    lid = pillow('lid', A + .05, B + .05, top, CREAM(), 5.5, 2.7, low=.1, div=70)
    if open_: boolean(lid, pillow('in', A + .05 - wall, B + .05 - wall, top - wall, None, 5.5, 2.7, low=.5, div=40))
    soft(lid, .024, 16); lid.data.materials.clear(); lid.data.materials.append(CREAM())
    if open_: paint(lid, lambda c: (abs(c.x / (A + .05 - wall * .55)) ** 5.5 + (abs(c.y / (B + .05 - wall * .55)) ** 2.7 + abs(c.z / (top - wall * .55)) ** 2.7) ** (5.5 / 2.7)) < 1 and c.z > .02, INNER())
    lid.parent = hinge; lid.location = (0, -B + .1, lift)
    if open_: hinge.rotation_euler.x = math.radians(-68)
    for s in (-1, 1):
        x = s * .86; f = (1 - (.86 / (A + .05)) ** 5.5) ** (1 / 5.5); g = (1 - (.86 / A) ** 5.5) ** (1 / 5.5)
        L = [((B + .05) * f * -math.copysign(abs(math.cos(t)) ** (2 / 2.7), math.cos(t)), top * f * abs(math.sin(t)) ** (2 / 2.7)) for t in [math.pi * i / 60 for i in range(61)]]
        strap(x, .15, L, NAVY(), hinge).location = (0, -B + .1, lift)
        k = 4.2; low = -FLOOR; T = [math.pi * i / 90 for i in range(91)]; Y = [(-B * g * math.copysign(abs(math.cos(t)) ** (2 / k), math.cos(t)), -low * g * abs(math.sin(t)) ** (2 / k)) for t in T]
        strap(x, .15, [(B * g * (1 - (max(0, SEAM - .03 - i * .08) / 1.5) ** k), SEAM - .03 - i * .08) for i in range(5)] + Y[::-1] + [(-B * g, .02 + i * .075) for i in range(1, 6)], NAVY(), root)
        for y in (-1, 1): pillow('foot', .2, .2, .13, NAVY(), 3, div=16, parent=root, loc=(s * .86, y * .58, FLOOR - .03))
    # the lock, which is also a nose
    ly = -B - .02; lock = pillow('lock', .2, .1, .2, HONEY(), 4, div=26, parent=root, loc=(0, ly, .02 if not open_ else -.02)); lz = lock.location.z
    ball('key', (.052, .03, .052), (0, ly - .095, lz + .03), DARK(), root); pillow('slot', .024, .03, .06, DARK(), 3, div=10, parent=root, loc=(0, ly - .088, lz - .04))
    if not open_: pillow('hasp', .13, .07, .2, HONEY(), 4, div=20, parent=root, loc=(0, -B - .035, SEAM + .1))
    for s in (-1, 1):
        x, z = s * .43, .06; y = -depth(x, z)
        if face in ('happy', 'blink'):
            up = .15 if face == 'happy' else -.05
            tube('lid', [(x + t * .155, -depth(x + t * .155, z) - .012, z + up * (1 - t * t) - .03) for t in (-1, -.5, 0, .5, 1)], round(.044, 3), DARK(), root)
        else:
            big = 1.36 if face == 'wow' else 1.24; dx, dz = (-.02, .05) if face == 'up' else (0, 0)
            ball('eye', (.135 * big, .06, .17 * big), (x + dx, y + .005, z + dz), DARK(), root); ball('shine', (.042, .02, .05), (x + dx + (-.045 if face != 'up' else -.05), y - .05, z + dz + .075), WHITE(), root); ball('shine', (.02, .012, .022), (x + dx + .05, y - .05, z + dz - .06), WHITE(), root)
            if face in ('up',): tube('brow', [(x - s * .13, y - .02, z + .29), (x, y - .025, z + .285), (x + s * .13, y - .02, z + .235)][::1], .026, NAVY(), root)
        cx = s * .6; ball('cheek', (.085, .02, .055), (cx, -depth(cx, -.2) - .001, -.2), mat('cheek', '#e2745a', .6, .1, 0), root)
    if coins: pile(root)
    return root

# ---- houses, cloud, letter ---------------------------------------------------------------------------------
def house(roof, lit=False, loc=(0, 0, 0), s=1):
    r = empty('house'); wall = CREAM(); W, H, D = .78, .62, .66
    b = prism('walls', [(-W, 0), (W, 0), (W, H * 1.55), (0, H * 2.55), (-W, H * 1.55)], D * 2, wall, .016, 36, r); m = roof()
    p = [(-1.06, .74), (0, 1.66), (1.06, .74), (1.17, .88), (.07, 1.86), (-.07, 1.86), (-1.17, .88)]; prism('roof', p, D * 2 + .36, m, .011, 45, r)
    c = pillow('chimney', .13, .13, .3, wall, 5, div=16, parent=r, loc=(.52, .15, 1.62)); pillow('cap', .165, .165, .06, NAVY(), 4, div=14, parent=r, loc=(.52, .15, 1.9))
    dy = -D - .0; door = prism('door', [(-.17, 0), (.17, 0), (.17, .4)] + [(.17 * math.cos(t), .4 + .17 * math.sin(t)) for t in [math.pi * i / 12 for i in range(1, 12)]] + [(-.17, .4)], .12, NAVY(), .014, 4, r); door.location = (-.3, dy - .01, .02); ball('knob', (.026,) * 3, (-.19, dy - .085, .3), HONEY(), r)
    f = pillow('frame', .205, .06, .205, wall, 5, div=18, parent=r, loc=(.33, dy - .01, .5)); g = pillow('pane', .15, .05, .15, LIT() if lit else PANE(), 5, div=16, parent=r, loc=(.33, dy - .035, .5))
    for a in ((.018, .03, .15), (.15, .03, .018)): pillow('bar', *a, wall, 4, div=10, parent=r, loc=(.33, dy - .075, .5))
    pillow('step', .26, .14, .045, m, 4, div=14, parent=r, loc=(-.3, dy - .1, .03))
    r.location = loc; r.scale = (s,) * 3; return r
def cloud(storm=False):
    r = empty('cloud'); m = mat('slate', '#6f7f9f') if storm else mat('fog', '#f7f6f3', .7, .25)
    bm = bmesh.new()
    for x, y, z, q in ((-1.02, 0, 0, .46), (-.5, .05, .28, .62), (.18, 0, .5, .76), (.86, .05, .16, .56), (1.3, 0, -.06, .38), (-.2, -.25, -.02, .56), (.45, -.28, -.02, .54), (0, .1, -.1, .5), (-.65, -.1, -.1, .42), (.95, -.1, -.14, .4)):
        bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=q, matrix=Matrix.Translation((x, y, z)))
    me = bpy.data.meshes.new('cloud'); bm.to_mesh(me); bm.free(); o = link(me, 'cloud', m, r)
    for v in o.data.vertices:
        if v.co.z < -.34: v.co.z = -.34 + (v.co.z + .34) * .25
    soft(o, .035, 22); o.data.materials.clear(); o.data.materials.append(m)
    if storm:
        z = prism('bolt', [(.02, .1), (.42, .1), (.2, -.32), (.46, -.32), (-.12, -1.12), (.04, -.52), (-.22, -.52)], .3, mat('spark', '#ffca55', .4, .1, 0, glow=.25), .02, 12, r); z.location = (.1, -.12, -.42)
    return r
def letter():
    r = empty('letter'); W, H = 1.35, .9; pillow('paper', W, .13, H, CREAM(), 7, div=50, parent=r)
    f = prism('flap', [(-W * .93, H * .9), (W * .93, H * .9), (.14, -.12), (-.14, -.12)], .1, mat('paper2', '#f8f3ea'), .024, 9, r); f.location.y = -.125
    s = pillow('seal', .33, .09, .33, CORAL(), 2.4, div=30, parent=r, loc=(0, -.2, -.1)); tube('tick', [(-.13, -.295, -.1), (-.035, -.3, -.195), (.15, -.295, .02)], .036, CREAM(), r)
    for p in bpy.data.curves['tick'].splines[0].bezier_points: p.handle_left_type = p.handle_right_type = 'VECTOR'
    r.rotation_euler = (math.radians(-6), math.radians(-5), math.radians(8)); return r
def stack():
    r = empty('stack'); random.seed(3)
    for x, y, n in ((0, 0, 7), (.98, -.18, 4), (1.86, -.05, 2)):
        for i in range(n): coin((x + random.uniform(-.035, .035), y + random.uniform(-.035, .035), .1 + i * .185), (0, 0, random.random() * 6), r)
    coin((-.83, -.42, .485), (math.radians(80), 0, math.radians(14)), r); return r

# ---- studio ------------------------------------------------------------------------------------------------
def studio(target, size, az=18, el=11, res=(1000, 1000), ground=None, samples=64):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.samples = samples; cy.use_denoising = True; cy.use_adaptive_sampling = True; sc.render.film_transparent = True
    try:
        if not os.environ.get('GPU'): raise RuntimeError('asked for the processor')
        pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
        for d in pr.devices: d.use = d.type == 'METAL'
        cy.device = 'GPU'
    except Exception as e: print('cpu', e)
    sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = lin('#dfe8f7'); bg.inputs[1].default_value = .55
    t = Vector(target); a, e = math.radians(az), math.radians(el); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    cam = bpy.data.cameras.new('c'); cam.lens = 110; cam.sensor_width = 36; o = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(o); dist = size * 110 / 36 * (max(res) / res[0] if res[1] <= res[0] else 1) if res[0] >= res[1] else size * 110 / 36 * res[0] / res[0] * (res[1] / res[0]) ; cam.sensor_fit = 'HORIZONTAL'; dist = size * 110 / 36
    o.location = t + d * dist; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    def area(p, q, power, col):
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'DISK'; l.size = q; l.energy = power; l.color = lin(col)[:3]; ob = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(ob); ob.location = t + Vector(p); ob.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    area((-3.6, -3.4, 5.2), 3.2, 420, '#fff3e2'); area((4.5, -3.5, 1.6), 5, 170, '#dbe6ff'); area((2.6, 4.2, 3.8), 2.4, 260, '#ffffff')
    if ground is not None and os.environ.get('FLOOR'):
        bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=30); me = bpy.data.meshes.new('g'); bm.to_mesh(me); bm.free(); g = link(me, 'g', mat('ground', '#ffffff', .9, 0, 0)); g.location.z = ground; g.is_shadow_catcher = True
CH = dict(target=(.02, 0, .56), size=3.4, az=20, el=12, ratio=1.2, ground=FLOOR - .16)
HO = dict(target=(0, 0, .93), size=3.1, az=-20, el=10, ratio=.88, ground=0)
JOBS = {
 'chest': (lambda: chest('calm'), CH), 'chest-blink': (lambda: chest('blink'), CH), 'chest-up': (lambda: chest('up'), CH),
 'chest-open': (lambda: chest('wow', True, True), CH), 'chest-happy': (lambda: chest('happy', True, True), CH),
 'house': (lambda: house(CORAL), HO), 'house-lit': (lambda: house(CORAL, True), HO), 'house-blue': (lambda: house(BLUE), HO), 'house-leaf': (lambda: house(LEAF), HO),
 'homes': (lambda: (house(LEAF, True, (-1.75, .5, 0), .82), house(CORAL, True, (0, 0, 0), 1.05), house(BLUE, True, (1.85, .45, 0), .86)), dict(target=(0, 0, .95), size=6.1, az=-14, el=10, ratio=.44, ground=0)),
 'cloud': (lambda: cloud(), dict(target=(.13, 0, -.02), size=3.3, az=-8, el=4, ratio=.95)), 'cloud-storm': (lambda: cloud(True), dict(target=(.13, 0, -.02), size=3.3, az=-8, el=4, ratio=.95)),
 'letter': (letter, dict(target=(0, 0, 0), size=3.15, az=16, el=8, ratio=.72)),
 'stack': (stack, dict(target=(.55, 0, .62), size=3.9, az=0, el=17, ratio=.5, ground=0)),
 'coin-front': (lambda: coin((0, 0, 0), (math.radians(90), 0, 0)), dict(target=(0, 0, 0), size=1.02, az=0, el=0, ratio=1)),
}
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]; px, spp = int(args[0]), int(args[1])
    for name in args[2:]:
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
        MATS.clear(); COIN = None
        make, v = JOBS[name]; make(); studio(v['target'], v['size'], v['az'], v['el'], (px, round(px * v['ratio'])), v.get('ground'), spp)
        bpy.context.scene.render.filepath = f'{HERE}/png/{name}.png'; bpy.ops.render.render(write_still=True); print('DONE', name, flush=True)
        if name == 'chest-open': bpy.ops.wm.save_as_mainfile(filepath=f'{HERE}/chest.blend')
