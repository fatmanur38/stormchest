"""Writes web/src/towns.json: towns in the countries we read alerts from.

Usage: python3 scripts/towns.py cities1000.zip
Data: GeoNames (https://www.geonames.org), CC BY 4.0, https://download.geonames.org/export/dump/cities1000.zip
"""
import json, re, sys, zipfile

feeds = json.load(open("relayer/feeds.json"))["world"]
countries = {re.search(r"com/([a-z]{2})-", f).group(1).upper() for f in feeds} | {"CA"}
rows = zipfile.ZipFile(sys.argv[1]).read("cities1000.txt").decode().splitlines()
towns = []
for r in rows:
    c = r.split("\t")
    # Section of a town (PPLX), abandoned and historical places are left out.
    if c[8] in countries and c[7] not in ("PPLX", "PPLQ", "PPLH", "PPLW") and int(c[14]) >= (1000 if c[8] == "CA" else 5000):
        towns.append([c[1], c[8], round(float(c[4]), 3), round(float(c[5]), 3)])
towns.sort()
with open("web/src/towns.json", "w") as f:
    f.write("[\n" + ",\n".join(json.dumps(t, ensure_ascii=False, separators=(",", ":")) for t in towns) + "\n]\n")
print(len(towns), "towns in", len({t[1] for t in towns}), "countries")
