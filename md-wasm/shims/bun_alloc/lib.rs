//! What src/md takes of bun_alloc.

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct AllocError;

/// `From<AllocError>` for an error with an `OutOfMemory` variant.
#[macro_export]
macro_rules! oom_from_alloc {
    ($t:ty) => {
        impl ::core::convert::From<$crate::AllocError> for $t {
            fn from(_: $crate::AllocError) -> Self {
                <$t>::OutOfMemory
            }
        }
    };
}
