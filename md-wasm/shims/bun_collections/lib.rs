//! What src/md takes of bun_collections.
use bun_alloc::AllocError;
use std::collections::HashMap;

#[derive(Clone, Copy)]
pub struct ByteSet([u64; 4]);

impl ByteSet {
    pub const fn init_empty() -> Self {
        ByteSet([0; 4])
    }
    pub const fn of(bytes: &[u8]) -> Self {
        let mut s = ByteSet([0; 4]);
        let mut i = 0;
        while i < bytes.len() {
            s.0[(bytes[i] >> 6) as usize] |= 1 << (bytes[i] & 63);
            i += 1;
        }
        s
    }
    pub const fn with_range(mut self, from: u8, to: u8) -> Self {
        let mut b = from as usize;
        while b <= to as usize {
            self.0[b >> 6] |= 1 << (b & 63);
            b += 1;
        }
        self
    }
    pub fn set(&mut self, b: usize) {
        self.0[b >> 6] |= 1 << (b & 63);
    }
    pub const fn has(&self, b: u8) -> bool {
        self.0[(b >> 6) as usize] & (1 << (b & 63)) != 0
    }
}

/// Keys in the order they were first inserted.
#[derive(Default)]
pub struct IndexMap {
    index: HashMap<Box<[u8]>, usize>,
}

impl IndexMap {
    pub fn get_index(&self, key: &[u8]) -> Option<usize> {
        self.index.get(key).copied()
    }
}

#[derive(Default)]
pub struct StringSet {
    pub map: IndexMap,
}

impl StringSet {
    pub fn new() -> Self {
        Self::default()
    }
    pub fn contains(&self, key: &[u8]) -> bool {
        self.map.index.contains_key(key)
    }
    pub fn insert(&mut self, key: &[u8]) -> Result<(), AllocError> {
        let n = self.map.index.len();
        self.map.index.entry(key.into()).or_insert(n);
        Ok(())
    }
}

pub struct GetOrPut<'a, V> {
    pub found_existing: bool,
    pub value_ptr: &'a mut V,
}

#[derive(Default)]
pub struct StringHashMap<V>(HashMap<Box<[u8]>, V>);

impl<V: Default> StringHashMap<V> {
    pub fn new() -> Self {
        StringHashMap(HashMap::new())
    }
    pub fn get_or_put(&mut self, key: &[u8]) -> Result<GetOrPut<'_, V>, AllocError> {
        let found_existing = self.0.contains_key(key);
        let value_ptr = self.0.entry(key.into()).or_default();
        Ok(GetOrPut { found_existing, value_ptr })
    }
}
