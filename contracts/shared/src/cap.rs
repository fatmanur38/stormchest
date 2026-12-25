//! Reads Common Alerting Protocol fields from canonical XML.
//!
//! Canonical XML escapes `<` inside text and attributes, expands CDATA and drops
//! comments, so a tag found in the bytes is always a real tag.
extern crate alloc;
use alloc::vec::Vec;

pub fn find(hay: &[u8], needle: &[u8], from: usize) -> Option<usize> {
    let first = *needle.first()?;
    let last = hay.len().checked_sub(needle.len())?;
    let mut i = from;
    while i <= last {
        if hay[i] == first && &hay[i..i + needle.len()] == needle {
            return Some(i);
        }
        i += 1;
    }
    None
}

fn tag(open: &[u8], prefix: &[u8], name: &[u8]) -> Vec<u8> {
    let mut out = Vec::with_capacity(open.len() + prefix.len() + name.len() + 1);
    out.extend_from_slice(open);
    out.extend_from_slice(prefix);
    out.extend_from_slice(name);
    out.push(b'>');
    out
}

/// Content of the first `name` element at or after `from`, and where it ends.
pub fn element<'a>(xml: &'a [u8], prefix: &[u8], name: &[u8], from: usize) -> Option<(&'a [u8], usize)> {
    let open = tag(b"<", prefix, name);
    let close = tag(b"</", prefix, name);
    let start = find(xml, &open, from)? + open.len();
    let end = find(xml, &close, start)?;
    Some((&xml[start..end], end + close.len()))
}

pub fn text<'a>(xml: &'a [u8], prefix: &[u8], name: &[u8]) -> Option<&'a [u8]> {
    element(xml, prefix, name, 0).map(|(t, _)| t.trim_ascii())
}

/// The part of the alert before its first `info` block.
pub fn header<'a>(xml: &'a [u8], prefix: &[u8]) -> &'a [u8] {
    let open = tag(b"<", prefix, b"info");
    &xml[..find(xml, &open, 0).unwrap_or(xml.len())]
}

fn digits(b: &[u8]) -> Option<i64> {
    let mut n = 0i64;
    for c in b {
        if !c.is_ascii_digit() {
            return None;
        }
        n = n * 10 + (c - b'0') as i64;
    }
    Some(n)
}

/// `2026-12-25T11:34:00-06:00` to Unix seconds.
pub fn time(b: &[u8]) -> Option<u64> {
    if b.len() != 25 || b[4] != b'-' || b[7] != b'-' || b[10] != b'T' || b[13] != b':' || b[16] != b':' || b[22] != b':' {
        return None;
    }
    let (y, m, d) = (digits(&b[0..4])?, digits(&b[5..7])?, digits(&b[8..10])?);
    let (hh, mm, ss) = (digits(&b[11..13])?, digits(&b[14..16])?, digits(&b[17..19])?);
    let offset = digits(&b[20..22])? * 3600 + digits(&b[23..25])? * 60;
    if !(1..=12).contains(&m) || !(1..=31).contains(&d) || hh > 23 || mm > 59 || ss > 60 {
        return None;
    }
    let offset = match b[19] {
        b'+' => offset,
        b'-' => -offset,
        _ => return None,
    };
    let y2 = if m <= 2 { y - 1 } else { y };
    let era = y2 / 400;
    let yoe = y2 - era * 400;
    let doy = (153 * (if m > 2 { m - 3 } else { m + 9 }) + 2) / 5 + d - 1;
    let days = era * 146097 + yoe * 365 + yoe / 4 - yoe / 100 + doy - 719468;
    u64::try_from(days * 86400 + hh * 3600 + mm * 60 + ss - offset).ok()
}

/// Decimal degrees to units of 1e-5 degree (about one metre).
fn degrees(b: &[u8]) -> Option<i32> {
    let (neg, b) = match b.first()? {
        b'-' => (true, &b[1..]),
        b'+' => (false, &b[1..]),
        _ => (false, b),
    };
    let dot = b.iter().position(|c| *c == b'.').unwrap_or(b.len());
    if dot == 0 || dot > 3 {
        return None;
    }
    let mut n = digits(&b[..dot])?;
    for i in 0..5 {
        let c = b.get(dot + 1 + i).copied().unwrap_or(b'0');
        n = n * 10 + digits(&[c])?;
    }
    if b.len() > dot + 6 {
        digits(&b[dot + 6..])?;
    }
    if n > 18_000_000 {
        return None;
    }
    Some(if neg { -n as i32 } else { n as i32 })
}

/// `lat,lon lat,lon ...` packed as big-endian i32 pairs.
pub fn polygon(b: &[u8]) -> Option<Vec<u8>> {
    let mut out = Vec::new();
    for pair in b.split(|c| c.is_ascii_whitespace()).filter(|p| !p.is_empty()) {
        let comma = pair.iter().position(|c| *c == b',')?;
        out.extend_from_slice(&degrees(&pair[..comma])?.to_be_bytes());
        out.extend_from_slice(&degrees(&pair[comma + 1..])?.to_be_bytes());
    }
    // CAP needs four points, the last equal to the first.
    if out.len() < 32 || out[..8] != out[out.len() - 8..] {
        return None;
    }
    Some(out)
}

fn point(ring: &[u8], i: usize) -> (i64, i64) {
    let at = |o: usize| i32::from_be_bytes([ring[o], ring[o + 1], ring[o + 2], ring[o + 3]]) as i64;
    (at(i * 8), at(i * 8 + 4))
}

/// Even-odd rule on plain latitude and longitude.
pub fn inside(ring: &[u8], lat: i32, lon: i32) -> bool {
    let (lat, lon) = (lat as i64, lon as i64);
    let mut hit = false;
    for i in 1..ring.len() / 8 {
        let (alat, alon) = point(ring, i - 1);
        let (blat, blon) = point(ring, i);
        if (alat > lat) != (blat > lat) {
            let left = (lon - alon) * (blat - alat);
            let right = (lat - alat) * (blon - alon);
            if if blat > alat { left < right } else { left > right } {
                hit = !hit;
            }
        }
    }
    hit
}
