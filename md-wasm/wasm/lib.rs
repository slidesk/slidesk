//! Bun.markdown.html for WebAssembly: `html(ptr, len, flags)` renders the
//! UTF-8 text at `ptr` and returns where the HTML is, its length at `out_len()`.
use bun_md::root::{Options, render_to_html_with_options};

/// The options of Bun.markdown.html, one bit each, in this order.
const TABLES: u32 = 1;
const STRIKETHROUGH: u32 = 1 << 1;
const TASKLISTS: u32 = 1 << 2;
const AUTOLINKS: u32 = 1 << 3;
const HEADINGS: u32 = 1 << 4;
const UNDERLINE: u32 = 1 << 5;
const LATEX_MATH: u32 = 1 << 6;

static mut OUT: Vec<u8> = Vec::new();

#[unsafe(no_mangle)]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    let mut buf = Vec::<u8>::with_capacity(len);
    let ptr = buf.as_mut_ptr();
    core::mem::forget(buf);
    ptr
}

/// # Safety
/// `ptr` is a buffer `alloc(len)` gave, not freed yet.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn free(ptr: *mut u8, len: usize) {
    // SAFETY: a buffer alloc gave, of `len` bytes
    unsafe { drop(Vec::from_raw_parts(ptr, 0, len)) }
}

/// The HTML, or null when the text cannot be rendered.
///
/// # Safety
/// `len` bytes are readable at `ptr`.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn html(ptr: *const u8, len: usize, flags: u32) -> *const u8 {
    // SAFETY: `len` bytes the caller wrote at `ptr`
    let text = unsafe { core::slice::from_raw_parts(ptr, len) };
    // set as Bun.markdown sets them: by name, `autolinks` and `headings`
    // standing for two fields each
    let mut o = Options::default();
    for (snake, _, set) in Options::BOOL_FIELD_SETTERS {
        let bit = match *snake {
            "tables" => TABLES,
            "strikethrough" => STRIKETHROUGH,
            "tasklists" => TASKLISTS,
            "permissive_autolinks" => AUTOLINKS,
            "heading_ids" | "autolink_headings" => HEADINGS,
            "underline" => UNDERLINE,
            "latex_math" => LATEX_MATH,
            _ => continue,
        };
        if flags & bit != 0 {
            set(&mut o, true);
        }
    }
    let out = render_to_html_with_options(text, o).map(Vec::from).ok();
    // SAFETY: WebAssembly runs one thread
    unsafe {
        let ok = out.is_some();
        OUT = out.unwrap_or_default();
        if ok { (*core::ptr::addr_of!(OUT)).as_ptr() } else { core::ptr::null() }
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn out_len() -> usize {
    // SAFETY: WebAssembly runs one thread
    unsafe { (*core::ptr::addr_of!(OUT)).len() }
}
