// Invoice maths shared by the editor, the previews, the PDF and the saved total_amount.
// Keep every total in the app going through calcInvoiceTotals so they always agree.

export interface TotalsLineItem {
    quantity: number,
    rate: number,
    discountType: "percentage" | "nominal",
    discount: number,
}

// "add": charged on top of the total (PPN / VAT / GST / sales tax).
// "withhold": deducted by the client and paid to the tax office for you (PPh 23, PPh 21).
export type TaxType = "add" | "withhold";

export interface TaxLine {
    id: string,
    name: string,
    rate: number,  // percent, e.g. 11 for 11%
    type: TaxType,
}

export interface TaxPreset {
    key: string,
    name: string,
    rate: number,
    type: TaxType,
    description: string,
}

// Common Indonesian taxes. Rates change: check them with a tax consultant or the DJP.
export const TAX_PRESETS: TaxPreset[] = [
    { key: "ppn11", name: "PPN", rate: 11, type: "add", description: "VAT, effective rate for most goods and services" },
    { key: "ppn12", name: "PPN", rate: 12, type: "add", description: "VAT, full rate for luxury goods" },
    { key: "pph23", name: "PPh 23", rate: 2, type: "withhold", description: "Withheld by a company paying for services" },
];

export const newTaxLine = (preset?: Pick<TaxPreset, "name" | "rate" | "type">): TaxLine => ({
    id: crypto.randomUUID(),
    name: preset?.name ?? "Tax",
    rate: preset?.rate ?? 0,
    type: preset?.type ?? "add",
});

// Older invoices were saved without taxes, and stored JSON may be missing fields:
// always read taxes through this so the maths never sees undefined or NaN.
export function normalizeTaxes(raw: unknown): TaxLine[] {
    if (!Array.isArray(raw)) return [];
    return raw.map((t) => ({
        id: typeof t?.id === "string" ? t.id : crypto.randomUUID(),
        name: typeof t?.name === "string" ? t.name : "Tax",
        rate: Number(t?.rate) || 0,
        type: t?.type === "withhold" ? "withhold" : "add",
    }));
}

// quantity x rate minus the line's discount.
export const calcLineAmount = (item: TotalsLineItem) => {
    const gross = item.quantity * item.rate;
    if (!item.discount) return gross;
    const discount = item.discountType === "percentage" ? gross * (item.discount / 100) : item.discount;
    return gross - discount;
};

export const taxLabel = (tax: Pick<TaxLine, "name" | "rate">) => `${tax.name || "Tax"} (${tax.rate}%)`;

export interface InvoiceTotals {
    subtotal: number,                                 // before discounts
    discounts: number,
    taxableAmount: number,                            // after discounts: the base every tax uses
    taxes: (TaxLine & { amount: number })[],          // amount is always positive; type says add or deduct
    total: number,                                    // what the client pays you
}

export function calcInvoiceTotals(items: TotalsLineItem[], taxes: TaxLine[] = []): InvoiceTotals {
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.rate, 0);
    const taxableAmount = items.reduce((sum, item) => sum + calcLineAmount(item), 0);
    const discounts = subtotal - taxableAmount;

    // Each tax is a percentage of the amount after discounts, not of each other:
    // PPh 23 is withheld from the price before PPN, so PPN does not change it.
    const taxLines = taxes.map((tax) => ({ ...tax, amount: taxableAmount * (tax.rate / 100) }));

    const total = taxLines.reduce(
        (sum, tax) => (tax.type === "add" ? sum + tax.amount : sum - tax.amount),
        taxableAmount,
    );

    return { subtotal, discounts, taxableAmount, taxes: taxLines, total };
}
