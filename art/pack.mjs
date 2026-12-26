// Shrinks the exported set and prepares its textures. node pack.mjs world.glb outdir texdir
import { NodeIO, PropertyType } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, meshopt, simplify } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'; import fs from 'node:fs'; import sharp from 'sharp';
const [src, out, tex] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(src);
let tris = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) tris += (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount()) / 3;
// Texture places run past 1; the page multiplies them back by SPAN.
const SPAN = 12; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const a = p.getAttribute('TEXCOORD_0'); if (!a) continue; if (['brass','gold','glass','lit','wax','lamp','frame','felt','ribbon'].includes(p.getMaterial().getName())) { p.setAttribute('TEXCOORD_0', null); continue; } const v = Float32Array.from(a.getArray(), (x) => (x + 4) / SPAN); if (v.some((x) => x < 0 || x > 1)) throw new Error('span'); a.setArray(v); }
await doc.transform(dedup({ keepUniqueNames: true }), weld(), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12, quantizeColor: 8 }));
await io.write(`${out}/world.glb`, doc);
if (tex) {
  await sharp(`${tex}/ash_veneer_diff.jpg`).resize(1024).greyscale().normalise().linear(.17, 212).webp({ quality: 60 }).toFile(`${out}/grain.webp`);
  await sharp(`${tex}/white_plaster_02_nor_gl.jpg`).resize(768).webp({ quality: 74 }).toFile(`${out}/plaster-bump.webp`);
}
console.log('triangles', Math.round(tris)); for (const f of fs.readdirSync(out)) console.log(f, Math.round(fs.statSync(`${out}/${f}`).size / 1024) + ' kB');
