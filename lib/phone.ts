// Phone numbers are stored as one string: the country prefix plus the local number,
// e.g. "+6285257375866". The form edits the two parts separately.

export const DEFAULT_PHONE_PREFIX = "+62";

// The prefix as "+" and digits only, so "+62", "62" and "+1-264" compare the same way.
const normalizePrefix = (prefix: string) => "+" + prefix.replace(/\D/g, "");

/**
 * Joins a prefix and a local number for saving.
 * Drops the leading 0 of the local form (085… → +6285…) and anything that isn't a digit.
 * An empty number saves as "" rather than a bare prefix.
 */
export function joinPhone(prefix: string, local: string): string {
    const digits = local.replace(/\D/g, "").replace(/^0+/, "");
    if (!digits) return "";
    return normalizePrefix(prefix) + digits;
}

/**
 * Splits a saved number back into prefix and local number for the form.
 * Picks the longest known prefix that matches (+1 must not win over +1264).
 * Numbers saved without a "+" are treated as local numbers.
 */
export function splitPhone(
    full: string | null | undefined,
    prefixes: string[],
    fallbackPrefix = DEFAULT_PHONE_PREFIX,
): { prefix: string, local: string } {
    const value = (full ?? "").trim();
    if (!value.startsWith("+")) {
        return { prefix: fallbackPrefix, local: value.replace(/\D/g, "") };
    }

    const digits = "+" + value.replace(/\D/g, "");
    const match = prefixes
        .map((p) => ({ original: p, normalized: normalizePrefix(p) }))
        .filter((p) => p.normalized.length > 1 && digits.startsWith(p.normalized))
        .sort((a, b) => b.normalized.length - a.normalized.length)[0];

    if (!match) return { prefix: fallbackPrefix, local: digits.slice(1) };
    return { prefix: match.original, local: digits.slice(match.normalized.length) };
}
