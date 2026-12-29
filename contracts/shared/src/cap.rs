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

/// The country in an identifier such as `urn:oid:2.49.0.1.364.0.2026...`, where the World
/// Meteorological Organization puts the ISO 3166 number after `2.49.0.1.`. 0 when there is none.
pub fn country(identifier: &[u8]) -> u32 {
    let Some(rest) = identifier.strip_prefix(b"urn:oid:2.49.0.1.") else { return 0 };
    let end = rest.iter().position(|c| *c == b'.').unwrap_or(rest.len());
    if end == 0 || end > 3 {
        return 0;
    }
    digits(&rest[..end]).unwrap_or(0) as u32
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

#[cfg(test)]
mod test {
    use super::*;

    #[test]
    fn times_with_offsets_leap_days_and_year_ends() {
        assert_eq!(time(b"1970-01-01T00:00:00+00:00"), Some(0));
        assert_eq!(time(b"2026-12-25T11:34:00-06:00"), time(b"2026-12-25T17:34:00-00:00"));
        assert_eq!(time(b"2027-01-01T00:00:00+05:30"), time(b"2026-12-31T18:30:00+00:00"));
        assert_eq!(time(b"2028-02-29T00:00:00+00:00").unwrap() + 86400, time(b"2028-03-01T00:00:00+00:00").unwrap());
        assert_eq!(time(b"2026-12-17T20:08:14+00:00"), Some(1797538094));
        // The last minute, and a leap second, which counts as the second after it.
        assert_eq!(time(b"2026-12-31T23:59:60+00:00"), time(b"2027-01-01T00:00:00+00:00"));
    }

    #[test]
    fn broken_times_are_refused() {
        for bad in [
            &b""[..],
            b"2026-12-25",
            b"2026-12-25T11:34:00Z",
            b"2026-13-25T11:34:00+00:00",
            b"2026-00-25T11:34:00+00:00",
            b"2026-12-32T11:34:00+00:00",
            b"2026-12-25T24:34:00+00:00",
            b"2026-12-25T11:60:00+00:00",
            b"2026-12-25T11:34:61+00:00",
            b"2026-12-25 11:34:00+00:00",
            b"2026/12-25T11:34:00+00:00",
            b"2026-12/25T11:34:00+00:00",
            b"2026-12-25T11.34:00+00:00",
            b"2026-12-25T11:34.00+00:00",
            b"2026-12-25T11:34:00+00.00",
            b"2026-12-25T11:34:00*00:00",
            b"20x6-12-25T11:34:00+00:00",
            b"1969-12-31T23:59:59+00:00",
        ] {
            assert_eq!(time(bad), None);
        }
    }

    #[test]
    fn degrees_keep_five_decimals_and_the_sign() {
        assert_eq!(degrees(b"-25.61524"), Some(-2561524));
        assert_eq!(degrees(b"-0.5"), Some(-50000));
        assert_eq!(degrees(b"+7"), Some(700000));
        assert_eq!(degrees(b"51.123456789"), Some(5112345));
        assert_eq!(degrees(b"180"), Some(18000000));
        for bad in [&b""[..], b"-", b".5", b"181", b"1e5", b"12.3x", b"51.12345x", b"--1", b"1234.5", b"1.2.3"] {
            assert_eq!(degrees(bad), None);
        }
    }

    #[test]
    fn the_country_is_read_only_from_a_whole_identifier() {
        assert_eq!(country(b"urn:oid:2.49.0.1.364.0.2026.12.28.7.38.24"), 364);
        assert_eq!(country(b"urn:oid:2.49.0.1.84.0.2026"), 84);
        assert_eq!(country(b"urn:oid:2.49.0.1.124"), 124);
        for none in [
            &b""[..],
            b"storm",
            b"urn:oid:2.49.0.1.",
            b"urn:oid:2.49.0.1..5",
            b"urn:oid:2.49.0.1.3640.1",
            b"urn:oid:2.49.0.1.3x4.1",
            b"urn:oid:2.49.0.2.364.1",
            b"x urn:oid:2.49.0.1.364.1",
        ] {
            assert_eq!(country(none), 0);
        }
    }

    #[test]
    fn open_short_and_broken_polygons_are_refused() {
        assert!(polygon(b"0,0 0,10 10,10 10,0 0,0").is_some());
        assert!(polygon(b"  0,0\n0,10\t10,10 0,0 ").is_some());
        for bad in [&b""[..], b"0,0 0,10 0,0", b"0,0 0,10 10,10 10,0", b"0,0 0 10,10 0,0", b"0,0 a,b 10,10 0,0"] {
            assert!(polygon(bad).is_none());
        }
    }

    #[test]
    fn inside_follows_a_concave_shape_in_either_direction() {
        // An L: the notch at the top right is outside.
        for shape in [&b"0,0 0,10 4,10 4,4 10,4 10,0 0,0"[..], b"0,0 10,0 10,4 4,4 4,10 0,10 0,0"] {
            let ring = polygon(shape).unwrap();
            let at = |lat, lon| inside(&ring, lat * 100000, lon * 100000);
            assert!(at(2, 8) && at(8, 2) && at(2, 2));
            assert!(!at(8, 8) && !at(-1, 5) && !at(2, 11) && !at(11, 2));
        }
    }

    /// Neighbouring areas share a border. A home on it is in exactly one of them, however the publisher drew them.
    #[test]
    fn a_home_on_a_border_is_in_one_area_only() {
        for shape in [&b"0,0 0,10 10,10 10,0 0,0"[..], b"0,0 10,0 10,10 0,10 0,0"] {
            let ring = polygon(shape).unwrap();
            let at = |lat, lon| inside(&ring, lat * 100000, lon * 100000);
            assert!(at(5, 0) && at(0, 5) && at(0, 0));
            assert!(!at(5, 10) && !at(10, 5) && !at(10, 10));
        }
    }

    #[test]
    fn elements_are_found_by_their_exact_name() {
        let xml = b"<a><sent>1</sent><info><sentx>9</sentx><event> storm </event></info><info><event>flood</event></info></a>";
        assert_eq!(text(xml, b"", b"event"), Some(&b"storm"[..]));
        assert_eq!(text(header(xml, b""), b"", b"event"), None);
        let (_, end) = element(xml, b"", b"info", 0).unwrap();
        assert!(xml[..end].ends_with(b"</info>"));
        assert_eq!(text(element(xml, b"", b"info", end).unwrap().0, b"", b"event"), Some(&b"flood"[..]));
        assert_eq!(text(xml, b"cap:", b"event"), None);
        assert_eq!(text(b"<event>unclosed", b"", b"event"), None);
    }

    /// A small generator, so that every run tries the same files.
    fn dice() -> impl FnMut(usize) -> usize {
        let mut x = 88172645463325252u64;
        move |n| {
            x ^= x << 13;
            x ^= x >> 7;
            x ^= x << 17;
            (x % n as u64) as usize
        }
    }

    /// Everything the alerts contract reads, on 30,000 damaged copies of a real alert. Nobody can sign
    /// such a file, but a publisher could send one, and then it must be refused and not stop the reader.
    #[test]
    fn a_damaged_file_never_stops_the_reader() {
        let real = include_bytes!("../../../fixtures/iran-marine/document.xml");
        let mut roll = dice();
        let mut read = 0;
        for _ in 0..30_000 {
            let mut xml = real.to_vec();
            for _ in 0..=roll(4) {
                let at = roll(xml.len());
                match roll(4) {
                    0 => xml[at] = roll(256) as u8,
                    1 => xml.truncate(at + 1),
                    2 => drop(xml.drain(at..(at + roll(40)).min(xml.len()))),
                    _ => (0..roll(6)).for_each(|_| xml.insert(at, b"<>/:,.- 09"[roll(10)])),
                }
                if xml.is_empty() {
                    break;
                }
            }
            let head = header(&xml, b"cap:");
            text(head, b"cap:", b"identifier").map(country);
            text(head, b"cap:", b"sent").map(time);
            let Some((info, end)) = element(&xml, b"cap:", b"info", 0) else { continue };
            assert!(end <= xml.len());
            crate::hazard::of(info, b"cap:");
            text(info, b"cap:", b"expires").map(time);
            if let Some(ring) = text(info, b"cap:", b"polygon").and_then(polygon) {
                inside(&ring, roll(18_000_000) as i32, roll(18_000_000) as i32);
                read += 1;
            }
        }
        assert!(read > 5_000, "most damaged copies should still reach the area: {read}");
    }

    /// Numbers written out and read back, whatever they are.
    #[test]
    fn positions_and_times_survive_being_written_down() {
        extern crate std;
        let mut roll = dice();
        for _ in 0..20_000 {
            let n = roll(36_000_001) as i32 - 18_000_000;
            let sign = if n < 0 { "-" } else { "" };
            let said = std::format!("{sign}{}.{:05}", n.unsigned_abs() / 100_000, n.unsigned_abs() % 100_000);
            assert_eq!(degrees(said.as_bytes()), Some(n), "{said}");
            // A day later is a day later, also over the end of a month or a year.
            let (y, m, d) = (1971 + roll(200), 1 + roll(12), 1 + roll(27));
            let at = |d: usize, h: usize| time(std::format!("{y:04}-{m:02}-{d:02}T{h:02}:00:00+00:00").as_bytes()).unwrap();
            assert_eq!(at(d + 1, 5) - at(d, 5), 86400);
            assert_eq!(at(d, 23) - at(d, 0), 23 * 3600);
        }
    }
}
