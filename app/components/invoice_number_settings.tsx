"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    formatInvoiceNumber,
    InvoiceNumberFormat,
    MAX_DIGITS,
    MAX_PREFIX_LENGTH,
    MIN_DIGITS,
    MonthStyle,
    NumberPosition,
} from "@/lib/invoice-number";

interface Props {
    format: InvoiceNumberFormat,
    onFormatChange: (patch: Partial<InvoiceNumberFormat>) => void,
    nextNumber: number | null,     // null while loading
    onNextNumberChange: (next: number) => void,
}

const DIGIT_OPTIONS = Array.from({ length: MAX_DIGITS - MIN_DIGITS + 1 }, (_, i) => MIN_DIGITS + i);

// The "Invoice Numbering" part of Settings. Controlled: Settings keeps the values
// and saves them with its "Save changes" button.
export default function InvoiceNumberSettings({ format, onFormatChange, nextNumber, onNextNumberChange }: Props) {
    const today = new Date().toISOString().split("T")[0];
    const example = formatInvoiceNumber(format, nextNumber ?? 1, today);

    return (
        <div className="flex flex-col gap-4">
            <div>
                <p className="font-bold text-sm">Invoice Numbering</p>
                <p className="text-xs text-muted-foreground">
                    New invoices are numbered automatically when first saved. You can still type your own number on any invoice.
                </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Field>
                    <FieldLabel htmlFor="invoice-prefix">Prefix</FieldLabel>
                    <Input
                        id="invoice-prefix"
                        placeholder="INV"
                        maxLength={MAX_PREFIX_LENGTH}
                        value={format.prefix}
                        // No separators inside the prefix: they would look like extra parts of the number.
                        onChange={(e) => onFormatChange({ prefix: e.currentTarget.value.replace(/[/\-\s]/g, "") })}
                    />
                </Field>

                <Field>
                    <FieldLabel>Separator</FieldLabel>
                    <Select value={format.separator} onValueChange={(v) => onFormatChange({ separator: v as "/" | "-" })}>
                        <SelectTrigger className="w-full" aria-label="Separator"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="/">Slash ( / )</SelectItem>
                            <SelectItem value="-">Dash ( - )</SelectItem>
                        </SelectContent>
                    </Select>
                </Field>

                <Field>
                    <FieldLabel>Month</FieldLabel>
                    <Select value={format.month} onValueChange={(v) => onFormatChange({ month: v as MonthStyle })}>
                        <SelectTrigger className="w-full" aria-label="Month"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="none">Don&apos;t include</SelectItem>
                            <SelectItem value="number">Number (12)</SelectItem>
                            <SelectItem value="roman">Roman (XII)</SelectItem>
                        </SelectContent>
                    </Select>
                </Field>

                <Field>
                    <FieldLabel>Running number</FieldLabel>
                    <Select value={format.position} onValueChange={(v) => onFormatChange({ position: v as NumberPosition })}>
                        <SelectTrigger className="w-full" aria-label="Running number position"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="end">At the end</SelectItem>
                            <SelectItem value="start">At the start</SelectItem>
                        </SelectContent>
                    </Select>
                </Field>

                <Field>
                    <FieldLabel>Digits</FieldLabel>
                    <Select value={String(format.digits)} onValueChange={(v) => onFormatChange({ digits: Number(v) })}>
                        <SelectTrigger className="w-full" aria-label="Digits"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {DIGIT_OPTIONS.map((d) => (
                                <SelectItem key={d} value={String(d)}>
                                    {d} ({"1".padStart(d, "0")})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>

                <Field>
                    <FieldLabel htmlFor="invoice-next-number">Next number</FieldLabel>
                    <Input
                        id="invoice-next-number"
                        type="number"
                        min={1}
                        step={1}
                        disabled={nextNumber === null}
                        value={nextNumber ?? ""}
                        onChange={(e) => {
                            const next = Math.floor(Number(e.currentTarget.value));
                            if (next >= 1) onNextNumberChange(next);
                        }}
                    />
                </Field>
            </div>

            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <Checkbox
                        id="invoice-include-year"
                        checked={format.includeYear}
                        onCheckedChange={(checked) => onFormatChange({ includeYear: checked === true })}
                    />
                    <Label htmlFor="invoice-include-year">Include the year</Label>
                </div>
                <div className="flex items-center gap-2">
                    <Checkbox
                        id="invoice-reset-yearly"
                        checked={format.resetYearly}
                        onCheckedChange={(checked) => onFormatChange({ resetYearly: checked === true })}
                    />
                    <Label htmlFor="invoice-reset-yearly">Start again at 1 every year</Label>
                </div>
            </div>

            {format.resetYearly && !format.includeYear && (
                <p className="text-xs text-amber-700" role="alert">
                    Numbers start again at 1 every year but don&apos;t show the year, so next year&apos;s
                    invoices would repeat this year&apos;s numbers. Include the year, or turn off starting again.
                </p>
            )}

            <div className="rounded-md border bg-muted/40 px-4 py-3 text-sm">
                <span className="text-muted-foreground">Next invoice: </span>
                <span className="font-mono font-semibold break-all">{example}</span>
            </div>
            <p className="text-xs text-muted-foreground">
                Setting the next number lower than invoices you already have can make it clash with them;
                the app then skips ahead to a free number.
            </p>
        </div>
    );
}
