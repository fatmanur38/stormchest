"""The single pieces for the rest of the page, from the same set, on a clear background."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scene import *
def letter(M):
    r = empty('letter'); paper = plaster('paper2', '#ece5d8', .9, 2.2, .55); inner = plaster('paper3', '#dcd3c3', .9, 2.2, .55); wax = flat('wax', '#a8412c', .28); b = next(n for n in wax.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Subsurface Weight'].default_value = .25; b.inputs['Subsurface Radius'].default_value = (.1, .03, .02); b.inputs['Coat Weight'].default_value = .3
    W2, H2 = 1.5, 1.0; box('back', (W2 * 2, .03, H2 * 2), (0, 0, 0), paper, r, .012)
    for s in (-1, 1): e = extrude('side', [(s * W2, -H2), (s * W2, H2), (s * .1, .02), (s * .1, -.1)], .012, paper, r, .003); e.location.y = -.022
    e = extrude('low', [(-W2, -H2), (W2, -H2), (.16, .1), (-.16, .1)], .012, paper, r, .003); e.location.y = -.034; e.rotation_euler.x = .006
    e = extrude('flap', [(-W2, H2), (W2, H2), (.2, -.2), (.1, -.27), (-.1, -.27), (-.2, -.2)], .014, paper, r, .004); e.location.y = -.05; e.rotation_euler.x = -.012
    random.seed(8); n = 96; ph = [random.random() * 6 for _ in range(4)]; bm = bmesh.new(); R = []
    for q, y in ((0, -.05), (.2, -.05), (.235, -.055), (.255, -.085), (.29, -.1), (.335, -.085), (.36, -.04), (.365, 0)):
        R.append([bm.verts.new((q * w * math.cos(a), y, q * w * math.sin(a))) for a in [math.tau * i / n for i in range(n)] for w in [1 + (q / .36) ** 3 * .07 * (math.sin(3 * a + ph[0]) + .6 * math.sin(5 * a + ph[1]) + .4 * math.sin(8 * a + ph[2]))]] if q else [bm.verts.new((0, y, 0))])
    for p, q in zip(R, R[1:]):
        for i in range(n): j = (i + 1) % n; bm.faces.new([p[0], q[i], q[j]] if len(p) == 1 else [p[i], q[i], q[j], p[j]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = D.meshes.new('seal'); bm.to_mesh(me); bm.free(); s = obj(me, 'seal', wax, r, True); s.location = (0, -.06, -.16)
    k = extrude('tick', [(-.12, .0), (-.085, .035), (-.03, -.02), (.09, .1), (.125, .065), (-.03, -.09)], .03, wax, r, .008); k.location = (0, -.12, -.17)
    r.rotation_euler = (math.radians(-10), math.radians(-7), math.radians(16)); return r
def stacks(M):
    r = empty('stacks'); random.seed(9)
    for x, y, n in ((0, 0, 15), (.36, -.1, 9), (.66, .06, 5), (.2, -.36, 3), (.9, -.2, 2)):
        for i in range(n): put(M, Matrix.Translation((x + random.uniform(-.009, .009), y + random.uniform(-.009, .009), .0165 + i * .0335)) @ Matrix.Rotation(random.random() * 6, 4, 'Z'), r)
    put(M, Matrix.Translation((-.2, -.2, .136)) @ Matrix.Rotation(.35, 4, 'Z') @ Matrix.Rotation(math.radians(76), 4, 'X'), r); put(M, Matrix.Translation((-.42, -.05, .017)), r); return r
def light_on(M): b = next(n for n in M['lit'].node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Emission Strength'].default_value = 5
def one(M): light_on(M); return house(M, (0, 0, 0), .56, .5, .48, 'terra', .0, True)
def dark(M): return house(M, (0, 0, 0), .56, .5, .48, 'terra', .0, False)
def full(M): c = chest(M, 72, True); c.rotation_euler.z = math.radians(-22); return c
def coin(M): return put(M, Matrix.Rotation(math.radians(90), 4, 'X'))
JOBS = {'chest-open': (full, (.02, .1, .78), 2.75, 0, 11, (900, 830)), 'homes': (lambda M: (light_on(M), village(M, True)), (0, 0, .72), 4.0, -8, 9, (1100, 560)), 'letter': (letter, (0, 0, 0), 3.5, 0, 4, (900, 660)), 'house-lit': (one, (0, 0, .43), 1.0, 24, 9, (760, 860)), 'stack': (stacks, (.23, 0, .23), 1.75, 0, 16, (900, 400)), 'coin-front': (coin, (0, 0, 0), .29, 0, 0, (300, 300))}
if __name__ == '__main__':
    a = sys.argv[sys.argv.index('--') + 1:]; S_ = int(a[0]); os.makedirs(f'{HERE}/obj', exist_ok=True)
    for n in a[1:]:
        bpy.ops.wm.read_factory_settings(use_empty=True); make, target, w, az, el, res = JOBS[n]; make(materials()); studio(res, S_, target, w, az, el, 80, 16)
        bpy.context.scene.camera.data.dof.use_dof = False
        D.objects.remove(next(o for o in D.objects if o.name.startswith('sweep'))); bpy.context.scene.render.film_transparent = True; bpy.context.scene.render.image_settings.color_mode = 'RGBA'; bpy.context.scene.view_settings.exposure = .45
        bpy.context.scene.render.filepath = f'{HERE}/obj/{n}.png'; bpy.ops.render.render(write_still=True); print('DONE', n, flush=True)
