"""The cloud, calm and dark, on a clear background: blender -b --python clouds.py -- outdir"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scene import *
out = sys.argv[sys.argv.index('--') + 1]
for name, col, dens, flash in (('calm', '#ffffff', 10, 0), ('dark', '#8f9bb0', 24, 0), ('flash', '#8f9bb0', 24, 26)):
    bpy.ops.wm.read_factory_settings(use_empty=True); M = materials(); cloud((0, 0, 0), .95, col, dens, 0, M, flash); studio((1000, 640), 48, (0, 0, .02), 3.5, 0, 5, 85, 16)
    bpy.context.scene.camera.data.dof.use_dof = False; D.objects.remove(next(o for o in D.objects if o.name.startswith('sweep'))); sc = bpy.context.scene; sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.exposure = .55; sc.render.filepath = f'{out}/cloud-{name}.png'; bpy.ops.render.render(write_still=True); print('DONE', name, flush=True)
