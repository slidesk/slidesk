//! What src/md takes of bun_core, copied from Bun 1.4.5 where the output
//! depends on it (escaping, UTF-8, Unicode spaces, hex).

pub use bun_alloc::oom_from_alloc;

/// ponytail: no stack probe in WebAssembly; a nesting deep enough to blow
/// the stack traps, and the render fails instead of degrading as Bun does
pub struct StackCheck;
impl StackCheck {
    pub fn init() -> Self {
        StackCheck
    }
    pub fn is_safe_to_recurse(&self) -> bool {
        true
    }
}

pub mod strings {
    pub fn index_of_char_usize(s: &[u8], c: u8) -> Option<usize> {
        s.iter().position(|&b| b == c)
    }
    pub fn index_of_char_pos(s: &[u8], c: u8, start: usize) -> Option<usize> {
        if start >= s.len() {
            return None;
        }
        index_of_char_usize(&s[start..], c).map(|i| i + start)
    }
    pub fn index_of_any(s: &[u8], set: &[u8]) -> Option<usize> {
        s.iter().position(|b| set.contains(b))
    }
    pub fn contains_char(s: &[u8], c: u8) -> bool {
        s.contains(&c)
    }
    pub fn index_of(s: &[u8], needle: &[u8]) -> Option<usize> {
        if needle.is_empty() {
            return Some(0);
        }
        s.windows(needle.len()).position(|w| w == needle)
    }
    pub const fn html_escape_entity(c: u8) -> Option<&'static [u8]> {
        match c {
            b'&' => Some(b"&amp;"),
            b'<' => Some(b"&lt;"),
            b'>' => Some(b"&gt;"),
            b'"' => Some(b"&quot;"),
            b'\'' => Some(b"&#x27;"),
            _ => None,
        }
    }
    fn eql_case_insensitive_ascii(a: &[u8], b: &[u8], check_len: bool) -> bool {
        if check_len {
            if a.len() != b.len() {
                return false;
            }
        } else if b.len() < a.len() {
            return false;
        }
        a.eq_ignore_ascii_case(&b[..a.len()])
    }
    pub fn eql_case_insensitive_ascii_check_length(a: &[u8], b: &[u8]) -> bool {
        eql_case_insensitive_ascii(a, b, true)
    }
    pub fn eql_case_insensitive_ascii_ignore_length(a: &[u8], b: &[u8]) -> bool {
        eql_case_insensitive_ascii(a, b, false)
    }
    pub const fn is_unicode_space_separator(cp: u32) -> bool {
        matches!(
            cp,
            0x0020 | 0x00A0 | 0x1680 | 0x2000..=0x200A | 0x202F | 0x205F | 0x3000
        )
    }
    pub const fn utf8_byte_sequence_length(first_byte: u8) -> u8 {
        match first_byte {
            0x00..=0x7F => 1,
            0xC0..=0xDF => 2,
            0xE0..=0xEF => 3,
            0xF0..=0xF7 => 4,
            _ => 0,
        }
    }
    /// For u32 only, the one type src/md decodes to.
    pub fn decode_wtf8_rune_t<T: From<u32>>(p: [u8; 4], len: u8, zero: u32) -> u32 {
        if len == 0 {
            return zero;
        }
        if len == 1 {
            return p[0] as u32;
        }
        let s1 = p[1];
        if (s1 & 0xC0) != 0x80 {
            return zero;
        }
        if len == 2 {
            let cp = ((p[0] & 0x1F) as u32) << 6 | (s1 & 0x3F) as u32;
            return if cp < 0x80 { zero } else { cp };
        }
        let s2 = p[2];
        if (s2 & 0xC0) != 0x80 {
            return zero;
        }
        if len == 3 {
            let cp = ((p[0] & 0x0F) as u32) << 12 | ((s1 & 0x3F) as u32) << 6 | (s2 & 0x3F) as u32;
            return if cp < 0x800 { zero } else { cp };
        }
        let s3 = p[3];
        if (s3 & 0xC0) != 0x80 {
            return zero;
        }
        let cp = ((p[0] & 0x07) as u32) << 18
            | ((s1 & 0x3F) as u32) << 12
            | ((s2 & 0x3F) as u32) << 6
            | (s3 & 0x3F) as u32;
        if !(0x10000..=0x10FFFF).contains(&cp) { zero } else { cp }
    }
    pub fn encode_wtf8_rune(out: &mut [u8; 4], cp: u32) -> usize {
        if cp < 0x80 {
            out[0] = cp as u8;
            1
        } else if cp < 0x800 {
            out[0] = 0xC0 | (cp >> 6) as u8;
            out[1] = 0x80 | (cp & 0x3F) as u8;
            2
        } else if cp < 0x10000 {
            out[0] = 0xE0 | (cp >> 12) as u8;
            out[1] = 0x80 | ((cp >> 6) & 0x3F) as u8;
            out[2] = 0x80 | (cp & 0x3F) as u8;
            3
        } else {
            out[0] = 0xF0 | (cp >> 18) as u8;
            out[1] = 0x80 | ((cp >> 12) & 0x3F) as u8;
            out[2] = 0x80 | ((cp >> 6) & 0x3F) as u8;
            out[3] = 0x80 | (cp & 0x3F) as u8;
            4
        }
    }
}

pub mod fmt {
    const UPPER_HEX: &[u8; 16] = b"0123456789ABCDEF";
    pub const fn hex_byte_upper(b: u8) -> [u8; 2] {
        [UPPER_HEX[(b >> 4) as usize], UPPER_HEX[(b & 0x0F) as usize]]
    }
    pub const fn hex_digit_value(b: u8) -> Option<u8> {
        match b {
            b'0'..=b'9' => Some(b - b'0'),
            b'a'..=b'f' => Some(b - b'a' + 10),
            b'A'..=b'F' => Some(b - b'A' + 10),
            _ => None,
        }
    }
    pub struct ItoaBuf([u8; 20]);
    impl ItoaBuf {
        pub fn new() -> Self {
            ItoaBuf([0; 20])
        }
    }
    pub fn itoa<T: Into<u64>>(buf: &mut ItoaBuf, n: T) -> &[u8] {
        let mut n: u64 = n.into();
        let mut i = buf.0.len();
        loop {
            i -= 1;
            buf.0[i] = b'0' + (n % 10) as u8;
            n /= 10;
            if n == 0 {
                break;
            }
        }
        &buf.0[i..]
    }
}
