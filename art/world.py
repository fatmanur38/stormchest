"""The whole set as one small model for the browser: board, village, chest, lid, letter, coin.
Every piece is built from the same few materials. Soft shadow (ambient occlusion) is baked into vertex colours, so the page only adds one lamp.

  blender -b --python art/world.py -- out.glb
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import scene as S
from scene import *
from mathutils import noise

def simple():
    """Only names matter here: the page gives each one its real surface."""
    M = {}
    for n in 'oak trim inner pale brass gold felt wall roof roofhome door frame glass lit paper wax leaf stone ribbon lamp'.split():
        m = D.materials.new(n); M[n] = m
    M['dark'] = M['glass']; return M

def box(name, size, loc, m, parent=None, bevel=.01):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts[:]); b = min(bevel, min(size) * .45)
    if b > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=1 if b < .0031 else 2, profile=.5, affect='EDGES', clamp_overlap=True)
    me = D.meshes.new(name); bm.to_mesh(me); bm.free(); o = obj(me, name, m, parent); o.location = loc; return o
def ring(name, R, r, m, parent=None):
    n, k = 56, 12; bm = bmesh.new(); V = [[bm.verts.new(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b))) for b in [math.tau * j / k for j in range(k)]] for a in [math.tau * i / n for i in range(n)]]
    for i in range(n):
        for j in range(k): bm.faces.new([V[i][j], V[(i + 1) % n][j], V[(i + 1) % n][(j + 1) % k], V[i][(j + 1) % k]])
    me = D.meshes.new(name); bm.to_mesh(me); bm.free(); return obj(me, name, m, parent)
S.box, S.ring = box, ring

def piece(M, m, size, at, parent, turn=(0, 0, 0), bevel=.004): o = box('p', size, at, M[m], parent, bevel); o.rotation_euler = turn; return o

# ---- houses ---------------------------------------------------------------------------------------------------
def opening(M, parent, x, z, w, h, pane, out, turn=0):
    """A window: a deep frame that stands off the wall, a cross bar, a sill and a lintel."""
    r = empty('opening', parent, (0, 0, 0)); r.rotation_euler.z = turn; f = .014
    piece(M, pane, (w, .008, h), (x, -out - .004, z), r, bevel=0)
    for s in (-1, 1): piece(M, 'frame', (f, .026, h + f), (x + s * w / 2, -out - .009, z), r, bevel=.002); piece(M, 'frame', (w + f, .026, f), (x, -out - .009, z + s * h / 2), r, bevel=.002)
    piece(M, 'frame', (.007, .016, h), (x, -out - .007, z), r, bevel=.001); piece(M, 'frame', (w, .016, .007), (x, -out - .007, z + h * .12), r, bevel=.001)
    piece(M, 'pale', (w + .05, .046, .012), (x, -out - .016, z - h / 2 - .013), r, bevel=.002)
def entrance(M, parent, x, w, h, out):
    piece(M, 'stone', (w + .09, .12, .022), (x, -out - .055, .011), parent, bevel=.004); z0 = .022
    for i in range(4): piece(M, 'door', (w / 4 - .002, .016, h), (x + (i - 1.5) * w / 4, -out - .007, z0 + h / 2), parent, bevel=.002)
    for s in (-1, 1): piece(M, 'frame', (.02, .032, h + .016), (x + s * (w / 2 + .008), -out - .011, z0 + h / 2 + .004), parent, bevel=.003)
    piece(M, 'frame', (w + .05, .038, .022), (x, -out - .012, z0 + h + .012), parent, bevel=.003)
    for z in (.24, .78): piece(M, 'brass', (w * .55, .005, .009), (x - w * .2, -out - .0165, z0 + h * z), parent, bevel=.001)
    k = lathe('knob', [(0, .016), (.007, .014), (.009, .009), (.005, .004), (.005, 0)], M['brass'], parent, 14); k.location = (x + w * .34, -out - .015, z0 + h * .46); k.rotation_euler.x = math.pi / 2
def tiles(M, m, parent, half, run, ridge, eave, over, rnd):
    """Two slopes of single shingles, each a little uneven."""
    fall = ridge - eave; slope = fall / half; L_ = math.hypot(half + over, (half + over) * slope); a = math.atan(slope); rows = max(5, round(L_ / .072)); step = L_ / rows; n = max(5, round((run + .1) / .068)); w = (run + .1) / n
    for s in (-1, 1):
        side = empty('side', parent, (0, 0, ridge)); side.rotation_euler = (0, s * a, 0)
        piece(M, 'pale', (L_ + .006, run + .07, .014), (s * L_ / 2, 0, .004), side, bevel=.002)
        for i in range(rows):
            for j in range(n + (i % 2)):
                y = -(run + .1) / 2 + w * (j + .5 - .5 * (i % 2)); ww = w
                if i % 2 and j in (0, n): y += w / 4 * (1 if j == 0 else -1); ww = w / 2
                o = piece(M, m, (step * 1.28, ww - .003, .010 + rnd.random() * .003), (s * (i + .5) * step, y, .0205 + rnd.random() * .002), side, (rnd.uniform(-.012, .012), s * (.085 + rnd.uniform(-.01, .01)), rnd.uniform(-.012, .012)), .0022)
        for e in (-1, 1): piece(M, 'frame', (L_ + .004, .016, .036), (s * L_ / 2, e * (run / 2 + .042), -.006), side, bevel=.003)
    k = max(4, round((run + .1) / .1))
    for j in range(k):
        for s in (-1, 1): o = piece(M, m, (.05, (run + .1) / k - .003, .012), (s * .027 * math.cos(a), -(run + .1) / 2 + (run + .1) / k * (j + .5), ridge + .036 - .027 * math.sin(a)), parent, (0, s * a, 0), .002)
def home(M, parent, at, w=.5, d=.5, h=.36, pitch=1.0, turn=0, paid=False, floors=1, chim=1, seed=1, doorx=0):
    r = empty('home', parent, (*at, 0)); r.rotation_euler.z = turn; rnd = random.Random(seed); half = w / 2; ridge = h + half * pitch; m = 'roofhome' if paid else 'roof'
    extrude('walls', [(-half, .03), (half, .03), (half, h), (0, ridge), (-half, h)], d, M['wall'], r, .006)
    piece(M, 'stone', (w + .024, d + .024, .05), (0, 0, .025), r, bevel=.006)
    pane = 'lit' if paid else 'glass'; ww, wh = .085, .12; f = d / 2; dw, dh = .115, .215
    base = min(.235, h - .1) if floors == 1 else .215
    for x in (-.155, .155):
        if abs(x * w / .5 - doorx) > .1: opening(M, r, x * w / .5, base, ww, wh, pane, f)
    if floors == 2: [opening(M, r, x * w / .5, .5, ww, wh, pane, f) for x in (-.13, .13)]
    opening(M, r, 0, h + half * pitch * .36, .062, .075, pane, f)
    entrance(M, r, doorx, dw, dh, f)
    for t in (math.pi / 2, -math.pi / 2):
        for lv in ([base] if floors == 1 else [base, .5]): [opening(M, r, x, lv, ww, wh, pane, half, t) for x in ((-d * .22, d * .22) if d > .4 else (0,))]
    tiles(M, m, r, half, d, ridge + .006, h + .006, .055, rnd)
    if chim:
        c = empty('chimney', r, (chim * w * .24, d * .16, 0)); top = ridge + .07
        for i in range(9):
            z = top - .024 * (i + .5); off = .5 * (i % 2)
            for q in (-1, 1): piece(M, 'stone', (.034 if i % 2 else .046, .062, .0225), (q * (.0165 if i % 2 == 0 else .02), 0, z), c, bevel=.0025)
        piece(M, 'stone', (.1, .086, .016), (0, 0, top + .008), c, bevel=.004); q = lathe('pot', [(0, .05), (.017, .05), (.021, .046), (.021, .04), (.017, .036), (.02, 0)], M['roofhome'], c, 20); q.location.z = top + .016
    return r
def lighthouse(M, parent, at):
    r = empty('light', parent, (*at, 0)); n = 48
    lathe('plinth', [(0, .06), (.2, .06), (.21, .05), (.21, 0)], M['stone'], r, n)
    R = lambda z: .165 - .062 * (z - .06) / .92
    zs = [.06 + .92 * i / 28 for i in range(29)]
    for a, b, m in ((0, 9, 'wall'), (9, 15, 'trim'), (15, 21, 'wall'), (21, 25, 'trim'), (25, 28, 'wall')): lathe('tower', [(R(zs[i]), zs[i]) for i in range(b, a - 1, -1)], M[m], r, n)
    for z in (zs[9], zs[15], zs[21], zs[25]): q = ring('hoop', R(z), .006, M['brass'], r); q.location.z = z
    lathe('deck', [(0, 1.0), (.15, 1.0), (.156, .994), (.156, .982), (.15, .976), (.12, .965), (.1, .94)], M['pale'], r, n)
    for i in range(12): a = math.tau * i / 12; q = lathe('post', [(0, .075), (.004, .075), (.004, 0)], M['brass'], r, 8); q.location = (.142 * math.cos(a), .142 * math.sin(a), 1.0)
    q = ring('rail', .142, .0055, M['brass'], r); q.location.z = 1.075; q = ring('rail', .142, .0035, M['brass'], r); q.location.z = 1.04
    lathe('lamp', [(0, 1.15), (.045, 1.14), (.055, 1.09), (.055, 1.03), (.045, 1.0)], M['lamp'], r, 28)
    for i in range(8): a = math.tau * i / 8; piece(M, 'frame', (.008, .008, .16), (.075 * math.cos(a), .075 * math.sin(a), 1.08), r, (0, 0, a), .001)
    lathe('cap', [(0, 1.285), (.012, 1.28), (.02, 1.262), (.085, 1.18), (.1, 1.165), (.1, 1.155), (.09, 1.152), (0, 1.152)], M['roofhome'], r, n); q = lathe('ball', [(0, .034), (.009, .03), (.013, .02), (.009, .009), (.004, 0)], M['brass'], r, 16); q.location.z = 1.283
    entrance(M, r, 0, .1, .2, .165)
    for z, a in ((.42, .35), (.7, -.25)): opening(M, r, 0, z, .05, .08, 'glass', R(z) + .002, a)
    return r
def tree(M, parent, at, s, seed):
    r = empty('tree', parent, (*at, 0)); lathe('trunk', [(.018, s * .5), (.02, .0)], M['inner'], r, 16)
    for i, (z, q) in enumerate(((.38, 1), (.78, .8), (1.15, .58))): lathe('leaf', [(0, s * (z + .72)), (s * .05 * q, s * (z + .66)), (s * .40 * q, s * (z + .06)), (s * .41 * q, s * (z + .02)), (s * .36 * q, s * z), (0, s * (z + .03))], M['leaf'], r, 40)
    return r

# ---- letter ---------------------------------------------------------------------------------------------------
def letter(M):
    """Lies in x,z and looks to -y. Thick card, a folded flap, a ribbon; the seal is its own node."""
    r = empty('letter'); a, b = .42, .28
    def leaf(pts, y, d, m='paper'): o = extrude('leaf', pts, d, M[m], r, .0025); o.location.y = y; return o
    c = .02; body = [(-a + c, -b), (a - c, -b), (a, -b + c), (a, b - c), (a - c, b), (-a + c, b), (-a, b - c), (-a, -b + c)]
    leaf(body, 0, .036)
    for s in (-1, 1): leaf([(s * (a - .004), -b + .012), (s * (a - .004), b - .012), (s * .05, .005), (s * .05, -.03)], -.0205, .005)
    leaf([(-a + .012, -b + .003), (a - .012, -b + .003), (.06, .02), (.03, .035), (-.03, .035), (-.06, .02)], -.0255, .005)
    f = leaf([(-a + .008, b - .002), (a - .008, b - .002), (.06, -.055), (.025, -.078), (-.025, -.078), (-.06, -.055)], -.0315, .0055); f.rotation_euler.x = .018
    leaf([(-.028, -b - .003), (.028, -b - .003), (.028, b + .003), (-.028, b + .003)], -.0375, .004, 'ribbon'); leaf([(-.028, -b - .003), (.028, -b - .003), (.028, b + .003), (-.028, b + .003)], .021, .004, 'ribbon')
    return r
def seal(M):
    r = empty('seal'); random.seed(8); n = 72; ph = [random.random() * 6 for _ in range(4)]; bm = bmesh.new(); R = []
    for q, y in ((0, -.017), (.058, -.017), (.062, -.018), (.066, -.027), (.073, -.031), (.084, -.028), (.093, -.016), (.095, 0)):
        R.append([bm.verts.new((q * w * math.cos(t), y, q * w * math.sin(t))) for t in [math.tau * i / n for i in range(n)] for w in [1 + (q / .095) ** 3 * .075 * (math.sin(3 * t + ph[0]) + .6 * math.sin(5 * t + ph[1]) + .4 * math.sin(8 * t + ph[2]))]] if q else [bm.verts.new((0, y, 0))])
    for p, q in zip(R, R[1:]):
        for i in range(n): j = (i + 1) % n; bm.faces.new([p[0], q[i], q[j]] if len(p) == 1 else [p[i], q[i], q[j], p[j]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = D.meshes.new('seal'); bm.to_mesh(me); bm.free(); obj(me, 'wax', M['wax'], r, True)
    for s in (-1, 1): piece(M, 'wax', (.0115, .008, .06), (s * .0245, -.019, 0), r, bevel=.0025); piece(M, 'wax', (.06, .008, .0115), (0, -.019, s * .0245), r, bevel=.0025)
    return r

def board(M, w, d, h, c=.3):
    pts = [(sx * (w / 2 - c) + c * math.cos(t), sy * (d / 2 - c) + c * math.sin(t)) for sx, sy, t0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for t in [math.radians(t0 + 90 * i / 12) for i in range(13)]]
    n = 7; r = empty('board')   # planks, cut to the rounded outline
    for i in range(n):
        y0, y1 = -d / 2 + d * i / n, -d / 2 + d * (i + 1) / n; bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in pts])
        for y, s in ((y0 + .0015, -1), (y1 - .0015, 1)): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, y, 0), plane_no=(0, s, 0), clear_outer=True)
        e = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:]); bmesh.ops.translate(bm, vec=(0, 0, -h), verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = D.meshes.new('plank'); bm.to_mesh(me); bm.free(); shade(obj(me, 'plank', M['pale'], r), .006, 2)
    return r

# ---- from many pieces to a few meshes ---------------------------------------------------------------------------
GRAIN = {'oak': 1.0, 'trim': 1.0, 'inner': 1.0, 'pale': .55, 'door': 1.6, 'roof': 1.6, 'roofhome': 1.6, 'frame': 1.6, 'leaf': 1.6, 'wall': 1.5, 'stone': 2.4, 'paper': 2.2, 'ribbon': 3, 'felt': 2}
VARY = {'oak': .09, 'trim': .05, 'inner': .1, 'pale': .05, 'door': .1, 'roof': .2, 'roofhome': .17, 'stone': .1, 'leaf': .06}
def gather(name, root, cell=.07, origin=None, last=True):
    """Joins everything under a root. Texture places come from each piece's own axes, so grain follows the plank."""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); random.seed(3); mats = []; out = bmesh.new(); uv = out.loops.layers.uv.new('uv'); tone = out.verts.layers.float.new('tone'); inv = Matrix.Translation(-Vector(origin or (0, 0, 0)))
    kids = [o for o in root.children_recursive if o.type == 'MESH']
    for o in kids:
        me = o.evaluated_get(dg).to_mesh(); m = o.data.materials[0]; n = m.name
        if m not in mats: mats.append(m)
        k = mats.index(m); bm = bmesh.new(); bm.from_mesh(me); sc = o.matrix_world.to_scale().x; bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4], quad_method='BEAUTY', ngon_method='EAR_CLIP')
        lo = [min(v.co[i] for v in bm.verts) for i in range(3)]; hi = [max(v.co[i] for v in bm.verts) for i in range(3)]; size = [hi[i] - lo[i] for i in range(3)]; long = size.index(max(size)); cc = cell * (.5 if n == 'wall' else 1) / sc
        if n not in ('brass', 'gold', 'glass', 'lit', 'frame', 'wax', 'lamp') and max(size) > cc * 1.6:
            for i in range(3):
                q = int(size[i] / cc)
                for j in range(1, q + 1):
                    no = [0, 0, 0]; no[i] = 1; co = [0, 0, 0]; co[i] = lo[i] + size[i] * j / (q + 1); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, dist=1e-5)
        g = GRAIN.get(n, 1) * sc; ou, ov = random.random(), random.random(); t = 1 + random.uniform(-1, 1) * VARY.get(n, 0); bm.verts.index_update(); W = inv @ o.matrix_world; flip = W.determinant() < 0; new = []
        for v in bm.verts: q = out.verts.new(W @ v.co); q[tone] = t; new.append(q)
        for f in bm.faces:
            if f.calc_area() < 1e-10: continue
            ax = max(range(3), key=lambda i: abs(f.normal[i])); r = [i for i in range(3) if i != ax]; u = long if long in r else r[0]; w = r[1] if u == r[0] else r[0]
            try: F = out.faces.new([new[v.index] for v in f.verts])
            except ValueError: continue
            F.material_index = k; F.smooth = True
            for l, v in zip(F.loops, f.verts): l[uv].uv = (v.co[u] * g + ou, v.co[w] * g + ov)
        bm.free(); o.evaluated_get(dg).to_mesh_clear()
    me = D.meshes.new(name); bmesh.ops.triangulate(out, faces=out.faces[:]); out.to_mesh(me); out.free()
    for m in mats: me.materials.append(m)
    J = D.objects.new(name, me); bpy.context.collection.objects.link(J); J.location = origin or (0, 0, 0)
    if last: J.modifiers.new('w', 'WEIGHTED_NORMAL').weight = 60
    D.batch_remove(kids + [o for o in root.children_recursive if o.type == 'EMPTY'])
    print(name, len(me.vertices), 'points', len(me.polygons), 'faces', flush=True); return J
def shadow(o, hide=(), dist=.4):
    """Soft shadow per point, worked out by Cycles against everything that is in the scene and not hidden."""
    import numpy as np
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 96; sc.world = sc.world or D.worlds.new('w'); sc.world.light_settings.distance = dist; sc.render.bake.target = 'VERTEX_COLORS'
    for q in sc.objects: q.hide_render = q in hide
    me = o.data; col = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = col; bpy.context.view_layer.objects.active = o
    for q in sc.objects: q.select_set(q == o)
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    n = len(me.vertices); c = np.empty(n * 4, 'f'); t = np.empty(n, 'f'); col = me.color_attributes['Color']; col.data.foreach_get('color', c); me.attributes['tone'].data.foreach_get('value', t)
    if o.name.startswith('letter'): c[:] = 1
    v = np.clip(c.reshape(n, 4)[:, :1], .36, 1) ** .8 * t[:, None]; c = np.ones((n, 4), 'f'); c[:, :3] = v; col.data.foreach_set('color', c.ravel()); print('shade', o.name, round(float(v.mean()), 3), flush=True); me.attributes.remove(me.attributes['tone'])

def main(out):
    import time; t0 = time.time(); say = lambda *a: print(round(time.time() - t0), *a, flush=True)
    bpy.ops.wm.read_factory_settings(use_empty=True); M = simple()
    import json
    PARTS = []; add = lambda r: PARTS.append(gather('part', r, last=False))
    PARTS.append(gather('part', board(M, 4.5, 2.7, .11), last=False)); g = None
    add(home(M, None, (-.42, -.42), .56, .52, .37, .95, -.05, True, seed=2, doorx=0, chim=1))
    add(home(M, None, (-1.16, -.62), .46, .42, .33, 1.0, .22, seed=3, chim=-1))
    add(home(M, None, (-1.82, -.3), .52, .5, .35, .95, .12, seed=4))
    add(home(M, None, (-1.2, .22), .5, .5, .62, 1.05, -.04, floors=2, seed=5, chim=-1, doorx=0))
    add(home(M, None, (-.5, .52), .54, .5, .38, 1.0, .06, seed=6))
    add(home(M, None, (.2, .42), .48, .5, .63, 1.1, -.08, floors=2, seed=7))
    add(home(M, None, (-1.88, .62), .46, .46, .36, 1.0, .3, seed=8, chim=-1))
    add(home(M, None, (.94, .66), .54, .46, .37, .95, -.12, seed=9))
    add(lighthouse(M, None, (1.72, .72)))
    for i, (x, y, s) in enumerate(((-.82, -.98, .22), (-1.52, -.92, .17), (-.05, -.02, .2), (-.82, .02, .16), (.56, .12, .18), (1.36, .34, .23), (-2.02, .16, .2), (.55, .92, .26), (-.12, .98, .22), (-.86, .98, .27), (2.04, .36, .17))): add(tree(M, None, (x, y), s, i))
    say('village'); c = chest(M, 0); K = .62; hold = empty('hold', None, (1.22, -.62, 0)); hold.scale = (K,) * 3; hold.rotation_euler.z = math.radians(-20); c.parent = hold; c.location.z = .03
    bpy.context.view_layer.update(); hinge = next(o for o in D.objects if o.name.startswith('hinge')); lid = next(o for o in hinge.children); at = hinge.matrix_world.translation.copy(); hm = hinge.matrix_world.copy()
    # the lid gets its own axes, so the page can turn it about its hinge
    keep = empty('lidroot'); lid.parent = None; lid.matrix_world = Matrix.Translation((0, 0, 0)) @ Matrix.Scale(K, 4) @ Matrix.Translation((0, -S.W / 2, 0)); lid.parent = keep; bpy.context.view_layer.update()
    L_ = gather('lid', keep, .06); add(hold)
    with bpy.context.temp_override(active_object=PARTS[0], object=PARTS[0], selected_objects=PARTS, selected_editable_objects=PARTS): bpy.ops.object.join()
    st = PARTS[0]; st.name = st.data.name = 'set'; st.modifiers.new('w', 'WEIGHTED_NORMAL').weight = 60; shadow(L_, (st,), .35)
    say('lid shaded'); heap_ = []
    hw = Matrix.Translation((1.22, -.62, 0)) @ Matrix.Rotation(math.radians(-20), 4, 'Z') @ Matrix.Scale(K, 4) @ Matrix.Translation((0, 0, .03))
    # coins stand in as plain discs while the shadow is worked out
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=.14, radius2=.14, depth=.033); dm = D.meshes.new('disc'); bm.to_mesh(dm); bm.free(); discs = []
    for m in json.load(open(f'{HERE}/heap.json')): w = hw @ Matrix(m); q = D.objects.new('disc', dm); bpy.context.collection.objects.link(q); q.matrix_world = w; discs.append(q); heap_.append(w)
    bpy.context.view_layer.update(); shadow(st, (L_,))
    say('set shaded')
    for q in discs: D.objects.remove(q)
    lt = empty('lt'); q = letter(M); q.parent = lt; lt2 = empty('ls'); s = seal(M); s.parent = lt2
    A = gather('letter', lt, .02); B = gather('seal', lt2, .05); shadow(A, (L_, st, B), .025); shadow(B, (L_, st, A), .1)
    cm = coin_low(M); ch = empty('ch'); cm.parent = ch; C = gather('coin', ch, 1); shadow(C, (L_, st, A, B), .05)
    for o in [o for o in D.objects if o.type == 'EMPTY']: D.objects.remove(o)
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True, export_texcoords=True, export_normals=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_materials='EXPORT', export_animations=False)
    Y = Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1))); rows = []
    for w in heap_: m = Y @ w @ Y.inverted(); p, r, _ = m.decompose(); rows.append([round(x, 4) for x in (*p, r.x, r.y, r.z, r.w)])
    h = Y @ hm @ Y.inverted(); p, r, _ = h.decompose(); json.dump({'scale': K, 'hinge': [round(x, 4) for x in p], 'turn': -20, 'heap': rows}, open(out.replace('.glb', '.json'), 'w'), separators=(',', ':')); print('OK', out, flush=True)
def coin_low(M):
    """Lies flat, the emblem on both faces."""
    n = 72; o = lathe('coin', [(0, .0115), (.112, .0115), (.119, .0165), (.135, .0165), (.14, .0125), (.14, -.0125), (.135, -.0165), (.119, -.0165), (.112, -.0115), (0, -.0115)], M['gold'], None, n); r = empty('c')
    o.parent = r
    for s in (-1, 1):
        for z in (.0115, -.0115): box('bar', (.0165, .068, .007), (s * .042, 0, z), M['gold'], r, .002); box('bar', (.1005, .0165, .007), (0, s * .042, z), M['gold'], r, .002)
    return r
if __name__ == '__main__': main(sys.argv[sys.argv.index('--') + 1])
