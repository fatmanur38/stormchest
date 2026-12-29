"""Writes fixtures/made-up/: invented alerts signed with two throwaway keys, and one with a key a bit too short.

Real alerts cannot show one agency trying to withdraw another's, so these do.
The private keys are never saved. usage: python3 -I scripts/made_up.py
"""
import base64, hashlib, os, subprocess, tempfile

out = "fixtures/made-up"
os.makedirs(out, exist_ok=True)
before = open("fixtures/issuer-1.before", "rb").read()
after = open("fixtures/issuer-1.after", "rb").read()

def alert(sender, name, kind, references="", polygon="0,0 0,10 10,10 10,0 0,0", expires="2026-12-05T00:00:00+00:00"):
    area = f"<polygon>{polygon}</polygon>" if polygon else "<geocode><valueName>place</valueName><value>1</value></geocode>"
    return f"""<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2"><identifier>{name}</identifier><sender>{sender}</sender><sent>2026-12-01T00:00:00+00:00</sent><status>Actual</status><msgType>{kind}</msgType><scope>Public</scope><references>{references}</references><info><event>invented</event><urgency>Immediate</urgency><severity>Extreme</severity><certainty>Observed</certainty><expires>{expires}</expires><area>{area}</area></info></alert>""".encode()

target = "a@example.org,storm,2026-12-01T00:00:00+00:00"
documents = {
    "storm": alert("a@example.org", "storm", "Alert"),
    "cancel-own": alert("a@example.org", "c1", "Cancel", target),
    "cancel-other": alert("b@example.org", "c2", "Cancel", target),
    # A sender whose name merely starts the same way.
    "cancel-lookalike": alert("a@example.or", "c3", "Cancel", target),
    # An agency often ends an alert with an update that expires at once or names no area.
    "over": alert("a@example.org", "u1", "Update", target, expires="2026-12-01T00:00:00+00:00"),
    "no-area": alert("a@example.org", "u2", "Update", target, polygon=""),
    # Names only the update before it, as some agencies do.
    "after-no-area": alert("a@example.org", "u3", "Update", "a@example.org,u2,2026-12-01T00:00:00+00:00"),
    "no-area-alone": alert("a@example.org", "u4", "Update", polygon=""),
    "open-area": alert("a@example.org", "open", "Alert", polygon="0,0 0,10 10,10 10,0"),
}
with tempfile.TemporaryDirectory() as tmp:
    for key in ("a", "b", "short"):
        pem = f"{tmp}/{key}.pem"
        subprocess.run(["openssl", "genrsa", "-out", pem, "2047" if key == "short" else "2048"], check=True, capture_output=True)
        n = subprocess.run(["openssl", "rsa", "-in", pem, "-noout", "-modulus"], check=True, capture_output=True).stdout
        open(f"{out}/{key}.key", "wb").write(bytes.fromhex(n.decode().strip().split("=")[1].zfill(512)))
        for name, doc in documents.items():
            if key == "short" and name != "storm":
                continue
            open(f"{out}/{name}.xml", "wb").write(doc)
            info = before + base64.b64encode(hashlib.sha256(doc).digest()) + after
            sig = subprocess.run(["openssl", "dgst", "-sha256", "-sign", pem], input=info, check=True, capture_output=True).stdout
            open(f"{out}/{name}.{key}.sig", "wb").write(sig)
