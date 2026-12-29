//! RSA-2048 PKCS#1 v1.5 SHA-256 verification with e = 65537.
const L: usize = 64;
type Num = [u32; L];

/// DER header of a SHA-256 DigestInfo.
const DIGEST_INFO: [u8; 19] =
    [0x30, 0x31, 0x30, 0x0d, 0x06, 0x09, 0x60, 0x86, 0x48, 0x01, 0x65, 0x03, 0x04, 0x02, 0x01, 0x05, 0x00, 0x04, 0x20];

fn load(bytes: &[u8; 256]) -> Num {
    let mut out = [0u32; L];
    for (i, limb) in out.iter_mut().enumerate() {
        let o = 256 - 4 * (i + 1);
        *limb = u32::from_be_bytes([bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3]]);
    }
    out
}

fn geq(a: &Num, b: &Num) -> bool {
    for i in (0..L).rev() {
        if a[i] != b[i] {
            return a[i] > b[i];
        }
    }
    true
}

fn sub(a: &mut Num, b: &Num) {
    let mut borrow = 0i64;
    for i in 0..L {
        let t = a[i] as i64 - b[i] as i64 + borrow;
        a[i] = t as u32;
        borrow = t >> 32;
    }
}

fn double_mod(a: &mut Num, n: &Num) {
    let mut carry = 0;
    for limb in a.iter_mut() {
        let next = *limb >> 31;
        *limb = (*limb << 1) | carry;
        carry = next;
    }
    if carry == 1 || geq(a, n) {
        sub(a, n)
    }
}

/// Montgomery product a * b / 2^2048 mod n.
fn mont(a: &Num, b: &Num, n: &Num, inv: u32) -> Num {
    let mut t = [0u32; L + 2];
    for &limb in a.iter() {
        let mut carry = 0u64;
        for j in 0..L {
            let x = limb as u64 * b[j] as u64 + t[j] as u64 + carry;
            t[j] = x as u32;
            carry = x >> 32;
        }
        let x = t[L] as u64 + carry;
        t[L] = x as u32;
        t[L + 1] = (x >> 32) as u32;
        let m = t[0].wrapping_mul(inv) as u64;
        let mut carry = (m * n[0] as u64 + t[0] as u64) >> 32;
        for j in 1..L {
            let x = m * n[j] as u64 + t[j] as u64 + carry;
            t[j - 1] = x as u32;
            carry = x >> 32;
        }
        let x = t[L] as u64 + carry;
        t[L - 1] = x as u32;
        t[L] = t[L + 1] + (x >> 32) as u32;
    }
    let mut out = [0u32; L];
    out.copy_from_slice(&t[..L]);
    if t[L] != 0 || geq(&out, n) {
        sub(&mut out, n)
    }
    out
}

pub fn verify(modulus: &[u8; 256], signature: &[u8; 256], hash: &[u8; 32]) -> bool {
    let n = load(modulus);
    let s = load(signature);
    if n[0] & 1 == 0 || n[L - 1] >> 31 == 0 || geq(&s, &n) {
        return false;
    }
    let mut inv = 1u32;
    for _ in 0..5 {
        inv = inv.wrapping_mul(2u32.wrapping_sub(n[0].wrapping_mul(inv)));
    }
    let inv = inv.wrapping_neg();
    let mut r2 = [0u32; L];
    r2[0] = 1;
    for _ in 0..4096 {
        double_mod(&mut r2, &n);
    }
    let mut x = mont(&s, &r2, &n, inv);
    for _ in 0..16 {
        x = mont(&x, &x, &n, inv);
    }
    x = mont(&x, &s, &n, inv);

    let mut expected = [0xffu8; 256];
    expected[0] = 0;
    expected[1] = 1;
    expected[204] = 0;
    expected[205..224].copy_from_slice(&DIGEST_INFO);
    expected[224..].copy_from_slice(hash);
    x == load(&expected)
}

#[cfg(test)]
mod test {
    extern crate std;
    use super::*;

    /// With the largest odd modulus every carry is as long as it can be. Real keys hardly ever get there.
    /// Modulo 2^2048 - 1 the Montgomery factor is 1, so (n - 1)^2 must give 1 and (n - 1) * (n - 2) must give 2.
    #[test]
    fn the_longest_carries_are_not_lost() {
        let n = [u32::MAX; L];
        let small = |x: u32| {
            let mut out = [0; L];
            out[0] = x;
            out
        };
        let less = |x: u32| {
            let mut out = n;
            out[0] -= x;
            out
        };
        assert!(mont(&less(1), &less(1), &n, 1) == small(1));
        assert!(mont(&less(1), &less(2), &n, 1) == small(2));
        assert!(mont(&less(1), &small(1), &n, 1) == less(1));
        let mut top = small(0);
        top[L - 1] = 1 << 31;
        double_mod(&mut top, &n);
        assert!(top == small(1));
        let mut most = less(1);
        double_mod(&mut most, &n);
        assert!(most == less(2));
    }

    #[test]
    fn numbers_compare_from_the_top() {
        let mut high = [0; L];
        high[L - 1] = 1;
        let mut low = [u32::MAX; L];
        low[L - 1] = 0;
        assert!(geq(&high, &low) && !geq(&low, &high) && geq(&low, &low));
    }

    fn bytes(hex: &str) -> std::vec::Vec<u8> {
        (0..hex.len() / 2).map(|i| u8::from_str_radix(&hex[2 * i..2 * i + 2], 16).unwrap()).collect()
    }

    /// Project Wycheproof collects forged and damaged signatures that real libraries once accepted.
    /// A signature of another length cannot reach this code, because the contract takes exactly 256 bytes.
    #[test]
    fn wycheproofs_forged_signatures_are_refused() {
        let env = soroban_sdk::Env::default();
        let mut key = [0u8; 256];
        let (mut accepted, mut refused, mut too_short_or_long) = (0, 0, 0);
        for line in include_str!("../../../fixtures/wycheproof/rsa-2048-sha256.txt").lines() {
            let part: std::vec::Vec<&str> = line.split(' ').collect();
            match part[0] {
                "#" => continue,
                "key" => key = bytes(part[1]).try_into().unwrap(),
                number => {
                    let Ok(signature) = <[u8; 256]>::try_from(bytes(part[2].trim_matches('-'))) else {
                        assert_eq!(part[1], "invalid", "case {number}");
                        too_short_or_long += 1;
                        continue;
                    };
                    let message = soroban_sdk::Bytes::from_slice(&env, &bytes(part[3].trim_matches('-')));
                    let hash = env.crypto().sha256(&message).to_array();
                    // "acceptable" is an old, looser encoding. We are strict.
                    assert_eq!(verify(&key, &signature, &hash), part[1] == "valid", "case {number}");
                    if part[1] == "valid" {
                        accepted += 1
                    } else {
                        refused += 1
                    }
                }
            }
        }
        std::println!("{accepted} accepted, {refused} refused, {too_short_or_long} of another length");
        assert_eq!(accepted + refused + too_short_or_long, 257);
    }
}
