"""Writes fixtures/ from converted alerts: issuers once, then one folder per alert."""
import json, os, re, sys
src = sys.argv[1]
pick = dict(zip(["paraguay-storm", "canada-winter-storm", "canada-wildfire", "test-message", "cancel", "cancelled"], ["x_py-dmh-es_04c3879187", "x_ca2", "x_2026-07-03_69EA5299", "x_test", "x_cancel", "x_orig"]))
def inside(r, a, o):
    h = False
    for (x1, y1), (x2, y2) in zip(r, r[1:]):
        if (x1 > a) != (x2 > a) and o < (a - x1) * (y2 - y1) / (x2 - x1) + y1: h = not h
    return h
issuers, order = [], {}
for name, d in pick.items():
    p = f"{src}/{d}"
    if not os.path.exists(p + "/signatures.json"): continue
    doc = open(p + "/document.xml", "rb").read()
    sigs = []
    for s in json.load(open(p + "/signatures.json")):
        k = s["modulus"] + s["before"] + s["after"]
        if k not in order:
            order[k] = len(issuers)
            issuers.append(dict(modulus=s["modulus"], before=s["before"], after=s["after"], prefix="cap:" if b"<cap:alert" in doc else ""))
        sigs.append(dict(issuer=order[k], value=s["signature"]))
    os.makedirs(f"fixtures/{name}", exist_ok=True)
    open(f"fixtures/{name}/document.xml", "wb").write(doc)
    m = re.search(rb"polygon>([^<]+)", doc); home = None
    if m:
        r = [tuple(map(float, q.split(","))) for q in m[1].decode().split()]
        la, lo = [q[0] for q in r], [q[1] for q in r]
        home = next(([round(a * 1e5), round(o * 1e5)] for i in range(1, 20) for j in range(1, 20) for a, o in [(min(la) + (max(la) - min(la)) * i / 20, min(lo) + (max(lo) - min(lo)) * j / 20)] if inside(r, a, o)), None)
    json.dump(dict(signatures=sigs, inside=home), open(f"fixtures/{name}/alert.json", "w"), indent=1)
    # Rust tests read this: issuer byte + 256-byte signature, repeated.
    open(f"fixtures/{name}/signatures.bin", "wb").write(b"".join(bytes([s["issuer"]]) + bytes.fromhex(s["value"]) for s in sigs))
    f = lambda t: re.findall((r"<(?:cap:)?%s>([^<]*)" % t).encode(), doc)[:2]
    print(name, len(doc), [s["issuer"] for s in sigs], home, {t: f(t) for t in ("sent", "expires", "status", "msgType", "severity", "urgency", "certainty")})
json.dump(issuers, open("fixtures/issuers.json", "w"), indent=1)
for i, s in enumerate(issuers):
    open(f"fixtures/issuer-{i}.key", "wb").write(bytes.fromhex(s["modulus"])); open(f"fixtures/issuer-{i}.before", "w").write(s["before"]); open(f"fixtures/issuer-{i}.after", "w").write(s["after"])
print("issuers", len(issuers))
