"""Turns a published CAP file into what the contract takes: canonical XML and signatures.

usage: python3 -I scripts/fixture.py alert.xml out-directory
"""
import base64, hashlib, json, os, re, subprocess, sys

def canonical(xml, exclusive):
    cmd = ["xmllint", "--nonet", "--exc-c14n" if exclusive else "--c14n", "-"]
    return subprocess.run(cmd, input=xml, capture_output=True, check=True).stdout

def modulus(cert):
    out = subprocess.run(["openssl", "x509", "-inform", "DER", "-noout", "-modulus"], input=cert, capture_output=True, check=True).stdout
    return bytes.fromhex(out.decode().strip().split("=")[1])

raw = open(sys.argv[1], "rb").read()
out = sys.argv[2]
os.makedirs(out, exist_ok=True)
found = [m[0] for m in re.finditer(rb"<((?:\w+:)?)Signature[ >].*?</\1Signature>", raw, re.S)]
bare = raw
for s in found:
    bare = bare.replace(s, b"")
result = []
for s in found:
    si = re.search(rb"<((?:\w+:)?)SignedInfo.*?</\1SignedInfo>", s, re.S)[0]
    ns = re.search(rb'xmlns(:\w+)?="http://www.w3.org/2000/09/xmldsig#"', s)[0]
    if ns not in si:
        si = si.replace(b"SignedInfo", b"SignedInfo " + ns, 1)
    exclusive = b"exc-c14n" in si
    si = canonical(si, exclusive)
    digest = base64.b64decode(re.search(rb"DigestValue>([^<]+)", si)[1])
    docs = {n: canonical(b, exclusive) for n, b in (("bare", bare), ("own-removed", raw.replace(s, b"")))}
    over = [n for n, d in docs.items() if hashlib.sha256(d).digest() == digest]
    before, after = re.split(rb"(?<=DigestValue>)[^<]+", si, maxsplit=1)
    n = modulus(base64.b64decode(re.search(rb"X509Certificate>([^<]+)", s)[1]))
    sig = base64.b64decode(re.search(rb"SignatureValue[^>]*>([^<]+)", s)[1])
    ok = pow(int.from_bytes(sig, "big"), 65537, int.from_bytes(n, "big")).to_bytes(len(n), "big").endswith(hashlib.sha256(si).digest())
    result.append(dict(over=over, exclusive=exclusive, valid=ok, modulus=n.hex(), before=before.decode(), after=after.decode(), signature=sig.hex()))
    if over:
        open(f"{out}/document.xml", "wb").write(docs[over[0]])
json.dump(result, open(f"{out}/signatures.json", "w"), indent=1)
print(out, [(r["over"], r["valid"], len(r["modulus"]) // 2, hashlib.sha256((r["modulus"] + r["before"] + r["after"]).encode()).hexdigest()[:8]) for r in result], os.path.getsize(f"{out}/document.xml"))
