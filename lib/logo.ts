// Rules for company logo images, shared by every place a logo can be picked.

// Keep this in step with the "logo" bucket's file size limit in Supabase Storage,
// so a too-large file is refused when picked instead of failing on save.
export const MAX_LOGO_MB = 2;

export const LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Value for a file input's `accept`, so the picker only offers these types.
export const LOGO_ACCEPT = LOGO_TYPES.join(",");

// Returns an error message for a file that can't be used as a logo, or null if it is fine.
export function validateLogoFile(file: File): string | null {
    if (!LOGO_TYPES.includes(file.type)) {
        return "Please upload a valid image file (JPEG, PNG, or WebP)";
    }

    if (file.size > MAX_LOGO_MB * 1024 * 1024) {
        return `The logo must be ${MAX_LOGO_MB} MB or smaller`;
    }

    return null;
}
