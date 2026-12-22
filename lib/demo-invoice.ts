import type { LineItem } from "@/app/stores/invoice.store";
import { newTaxLine, TaxLine } from "@/lib/invoice-totals";

// What the landing page demo starts with. Real invoices never use this.
// Built on each call, so every visit gets its own ids.
export function createDemoContent(): { items: LineItem[], taxes: TaxLine[] } {
    const item = (name: string, description: string, quantity: number, rate: number): LineItem => ({
        id: crypto.randomUUID(),
        name,
        description,
        quantity,
        discountType: "percentage",
        discount: 0,
        rate,
    });

    return {
        items: [
            item("Logo design", "3 concepts", 1, 5000000),
            item("Landing page", "5 sections", 1, 7500000),
            item("Extra revision", "Per round", 2, 500000),
        ],
        taxes: [newTaxLine({ name: "PPN", rate: 11, type: "add" })],
    };
}
