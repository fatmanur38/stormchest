# The model

Every page shows one live model: a village, a chest, a cloud and a letter on one table. The pieces are modelled in code with Blender and drawn in the browser with three.js (`web/src/world.js`). `web/src/scenes.js` says what each section shows, and `web/src/stage.js` moves the camera and the model there as the page scrolls.

```sh
blender -b --python world.py -- world.glb     # every piece, with soft shadow baked in; also writes world.json (coins and hinge)
blender -b --python clouds.py -- clouds       # the cloud: calm, dark and lit by lightning
node pack.mjs world.glb out tex               # shrinks the model and its textures for web/art/world
node clouds.mjs clouds out
```

The two `.mjs` files need `@gltf-transform/core`, `@gltf-transform/extensions`, `@gltf-transform/functions`, `meshoptimizer` and `sharp`. The site itself does not. `world.json` goes to `web/src`.

`scene.py` holds the shared shapes, such as the chest. `heap.json` holds where each coin came to rest. `web/art/*.webp` are pictures of the same live model, for browsers without WebGL and for the smaller sections.

The scripts expect free (CC0) files from [Poly Haven](https://polyhaven.com) in `art/tex/`: the textures "Ash Veneer" and "White Plaster 02" as 2K JPG (`ash_veneer_diff.jpg`, `ash_veneer_nor_gl.jpg`, `white_plaster_02_nor_gl.jpg`), and an indoor environment saved as `hall.hdr`.
