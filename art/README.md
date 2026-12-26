# Pictures

The village, the chest and the cloud are modelled in code and rendered with Blender's Cycles.

```sh
blender -b --factory-startup -P scene.py -- wide 1600 900 32 all    # the film, one picture per frame
blender -b --factory-startup -P scene.py -- tall 900 900 24 all     # the same for phones
blender -b --factory-startup -P objects.py -- 64                    # single objects
```

`heap.json` holds where each coin came to rest, so that every render is the same. The scripts expect three free (CC0) files from [Poly Haven](https://polyhaven.com) in `art/tex/`: the textures "Ash Veneer" and "White Plaster 02" as 2K JPG (`ash_veneer_diff.jpg`, `ash_veneer_nor_gl.jpg`, `white_plaster_02_nor_gl.jpg`), and an indoor environment saved as `hall.hdr`.
