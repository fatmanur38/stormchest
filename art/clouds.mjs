import sharp from 'sharp'; const [a, b] = process.argv.slice(2);
for (const [n, k, o] of [['calm', 1.12, 14], ['dark', 1.5, 16], ['flash', 1.25, 10]]) await sharp(`${a}/cloud-${n}.png`).modulate({ saturation: .35 }).linear([k * .985, k, k * 1.02, 1], [o, o, o + 3, 0]).webp({ quality: 74, alphaQuality: 80 }).toFile(`${b}/cloud-${n}.webp`);
