"""Writes fixtures/wycheproof/rsa-2048-sha256.txt, the published RSA test cases our own RSA code is checked with.

Usage: python3 scripts/wycheproof.py rsa_signature_2048_sha256_test.json
Data: Project Wycheproof (https://github.com/C2SP/wycheproof), Apache-2.0, commit cb2308fa, testvectors_v1.
"""
import json, sys

data = json.load(open(sys.argv[1]))
lines = ["# Project Wycheproof, https://github.com/C2SP/wycheproof, Apache-2.0, commit cb2308fa, testvectors_v1/rsa_signature_2048_sha256_test.json",
         "# The key, then one case a line: number, verdict, signature, message."]
# The contract knows only the exponent 65537, which every publisher we read uses.
for g in data["testGroups"]:
    if g["publicKey"]["publicExponent"] != "010001":
        continue
    lines.append("key " + g["publicKey"]["modulus"].removeprefix("00"))
    lines += [f'{t["tcId"]} {t["result"]} {t["sig"] or "-"} {t["msg"] or "-"}' for t in g["tests"]]
open("fixtures/wycheproof/rsa-2048-sha256.txt", "w").write("\n".join(lines) + "\n")
print(len(lines) - 3, "cases")
