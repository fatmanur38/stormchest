//! Which hazard an alert is about, read only from text the publisher signed.
//!
//! Publishers write the event in their own language, but nearly all of them also add
//! a code from a public list. Only those codes count, so nothing is translated or guessed.
use crate::cap::{element, text};
pub use crate::hazard_codes::*;

fn mentions(text: &[u8], words: &[u8]) -> bool {
    text.windows(words.len()).any(|w| w.eq_ignore_ascii_case(words))
}

/// The hazards of one `info` block as a bit mask. 0 means unknown.
///
/// One code we do not know makes the whole block unknown. Belize sends warnings for
/// small boats under the plain wind code, and Iran has sent a marine warning under a code
/// for snow. So words for the sea in the signed title add `MARINE`. A chest must accept
/// every named hazard, so an added one can only refuse.
pub fn of(block: &[u8], prefix: &[u8]) -> u32 {
    let mut found = 0;
    let mut at = 0;
    while let Some((code, end)) = element(block, prefix, b"eventCode", at) {
        at = end;
        let table = match text(code, prefix, b"valueName") {
            Some(b"OET:v1.2") => OET,
            Some(b"profile:CAP-CP:Event:0.4") => CAP_CP,
            _ => continue,
        };
        let Some(value) = text(code, prefix, b"value") else { return 0 };
        match table.iter().find(|(c, _)| *c == value) {
            Some((_, hazard)) => found |= hazard,
            None => return 0,
        }
    }
    let title = |name| text(block, prefix, name).is_some_and(|t| SEA_WORDS.iter().any(|w| mentions(t, w.as_bytes())));
    if found != 0 && (title(b"headline") || title(b"event")) {
        found |= MARINE;
    }
    found
}

/// Whether a product that accepts `allowed` may act on an alert about `found`.
pub fn allows(allowed: u32, found: u32) -> bool {
    found != 0 && found & !allowed == 0
}

#[cfg(test)]
mod test {
    use super::*;
    use std::{format, string::String};

    fn code(scheme: &str, value: &str) -> String {
        format!("<eventCode><valueName>{scheme}</valueName><value>{value}</value></eventCode>")
    }
    fn hazards(inner: &str) -> u32 {
        of(inner.as_bytes(), b"")
    }

    #[test]
    fn every_listed_code_gives_its_hazard() {
        for (scheme, table) in [("OET:v1.2", OET), ("profile:CAP-CP:Event:0.4", CAP_CP)] {
            for (i, (value, hazard)) in table.iter().enumerate() {
                assert_eq!(hazards(&code(scheme, core::str::from_utf8(value).unwrap())), *hazard);
                assert!(hazard.is_power_of_two() && hazard & ALL != 0);
                assert!(table[..i].iter().all(|(other, _)| other != value), "listed twice");
            }
        }
    }

    #[test]
    fn unknown_general_and_missing_codes_stay_unknown() {
        assert_eq!(hazards("<event>flood</event>"), 0);
        for value in ["OET-216", "OET-000", "OET-999", "oet-081", ""] {
            assert_eq!(hazards(&code("OET:v1.2", value)), 0);
        }
        for value in ["weather", "testMessage", "other"] {
            assert_eq!(hazards(&code("profile:CAP-CP:Event:0.4", value)), 0);
        }
        // A list we have not checked, such as a later version, is not trusted.
        assert_eq!(hazards(&code("OET:v9.9", "OET-081")), 0);
        assert_eq!(hazards(&code("SAME", "FFW")), 0);
    }

    #[test]
    fn a_code_outside_event_code_does_not_count() {
        assert_eq!(hazards("<parameter><valueName>OET:v1.2</valueName><value>OET-081</value></parameter>"), 0);
        assert_eq!(hazards("<description>eventCode OET:v1.2 OET-081</description>"), 0);
    }

    #[test]
    fn several_codes_add_up_and_one_unknown_code_spoils_them() {
        let both = code("OET:v1.2", "OET-081") + &code("OET:v1.2", "OET-218");
        assert_eq!(hazards(&both), FLOOD | WIND);
        assert_eq!(hazards(&(both + &code("OET:v1.2", "OET-216"))), 0);
        assert_eq!(hazards(&(code("SAME", "FFW") + &code("OET:v1.2", "OET-079"))), FLOOD);
    }

    #[test]
    fn small_craft_in_the_title_adds_the_sea_and_never_creates_a_hazard() {
        let wind = code("OET:v1.2", "OET-218");
        assert_eq!(hazards(&format!("{wind}<headline>SMALL CRAFT WARNING</headline>")), WIND | MARINE);
        assert_eq!(hazards(&format!("<event>Small craft advisory</event>{wind}")), WIND | MARINE);
        assert_eq!(hazards(&format!("{wind}<description>small craft stay in port</description>")), WIND);
        assert_eq!(hazards("<headline>SMALL CRAFT WARNING</headline>"), 0);
    }

    #[test]
    fn words_for_the_sea_count_in_other_languages_and_bahrain_is_not_one() {
        let snow = code("OET:v1.2", "OET-182");
        for title in [
            "هشدار هواشناسی دریایی-سطح زرد",
            "Marine warning",
            "AVISO MARÍTIMO",
            "Alerte maritime",
            "تحذير للملاحة البحرية",
            "Upepo mkali baharini",
        ] {
            assert_eq!(hazards(&format!("{snow}<headline>{title}</headline>")), WINTER | MARINE, "{title}");
        }
        for title in ["هشدار هواشناسی-سطح نارنجی", "تحذير من الأمطار في البحرين", "submersion côtière"]
        {
            assert_eq!(hazards(&format!("{snow}<headline>{title}</headline>")), WINTER, "{title}");
        }
    }

    #[test]
    fn every_named_hazard_must_be_allowed() {
        assert!(allows(FLOOD | RAIN, FLOOD));
        assert!(!allows(FLOOD, FLOOD | MARINE));
        assert!(!allows(FLOOD, WIND));
        assert!(!allows(ALL, 0));
    }
}
