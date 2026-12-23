"use client";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { newTaxLine, TAX_PRESETS, TaxLine, TaxType } from "@/lib/invoice-totals";
import { ChevronDown, Info, Plus, Trash2 } from "lucide-react";

interface Props {
    taxes: TaxLine[],
    onAdd: (tax: TaxLine) => void,
    onUpdate: (id: string, patch: Partial<TaxLine>) => void,
    onRemove: (id: string) => void,
}

// Rows of taxes (name, rate, added or withheld) plus an "Add tax" menu with presets.
// Used for one invoice's taxes in the editor and for the default taxes in Settings.
export default function TaxLinesEditor({ taxes, onAdd, onUpdate, onRemove }: Props) {
    return (
        <div className="flex flex-col gap-2">
            {taxes.length > 0 && (
                <div className="flex justify-end sm:grid sm:grid-cols-[1fr_7rem_9rem_2.5rem] gap-2 px-1 text-xs font-medium text-muted-foreground">
                    <span className="max-sm:hidden">Name</span>
                    <span className="max-sm:hidden">Rate (%)</span>
                    <span className="flex flex-row items-center gap-2.5">Effect
                        {/* A Popover, not a Tooltip: it opens on click or tap, so it works on phones too. */}
                        <Popover>
                            <PopoverTrigger asChild>
                                <button
                                    type="button"
                                    aria-label="What do Added and Withheld mean?"
                                    // Padding with a matching negative margin: a bigger area to tap, same layout.
                                    className="-m-1.5 p-1.5 rounded-full cursor-pointer hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <Info size={14} />
                                </button>
                            </PopoverTrigger>
                            <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)] p-3 text-xs">
                                <ul className="flex flex-col gap-1.5">
                                    <li><b>Added (+)</b>: Charged on top of the total, e.g. PPN or VAT</li>
                                    <li><b>Withheld (−)</b>: Deducted by the client and paid to the tax office for you, e.g. PPh 23</li>
                                </ul>
                            </PopoverContent>
                        </Popover>
                    </span>
                    <span className="max-sm:hidden" />
                </div>
            )}

            {taxes.map((tax) => (
                <div key={tax.id} className="grid grid-cols-[5.5rem_minmax(0,1fr)_2.5rem] gap-2 items-center max-sm:rounded-lg max-sm:border max-sm:p-3 sm:grid-cols-[1fr_7rem_9rem_2.5rem]">
                    <Input
                        className="max-sm:col-span-3"
                        value={tax.name}
                        placeholder="Tax name"
                        aria-label="Tax name"
                        onChange={(e) => onUpdate(tax.id, { name: e.currentTarget.value })}
                    />
                    <Input
                        type="number"
                        min={0}
                        max={100}
                        step="0.01"
                        className="text-right"
                        aria-label={`${tax.name || "Tax"} rate in percent`}
                        value={tax.rate}
                        onChange={(e) => {
                            const rate = parseFloat(e.currentTarget.value) || 0;
                            if (rate >= 0 && rate <= 100) onUpdate(tax.id, { rate });
                        }}
                    />
                    <Select value={tax.type} onValueChange={(type) => onUpdate(tax.id, { type: type as TaxType })}>
                        <SelectTrigger className="w-full" aria-label={`${tax.name || "Tax"} effect`}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="add">Added (+)</SelectItem>
                            <SelectItem value="withhold">Withheld (−)</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="destructive" size="icon" aria-label={`Remove ${tax.name || "tax"}`} onClick={() => onRemove(tax.id)}>
                        <Trash2 />
                    </Button>
                </div>
            ))}

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-fit gap-2 mt-1">
                        <Plus /> Add tax <ChevronDown />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="max-w-[calc(100vw-2rem)]">
                    {TAX_PRESETS.map((preset) => (
                        <DropdownMenuItem key={preset.key} onClick={() => onAdd(newTaxLine(preset))}>
                            <span className="flex flex-col">
                                <span className="font-medium">
                                    {preset.name} {preset.rate}% {preset.type === "withhold" ? "(withheld)" : "(added)"}
                                </span>
                                <span className="text-xs text-muted-foreground">{preset.description}</span>
                            </span>
                        </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => onAdd(newTaxLine())}>
                        Custom tax (VAT, GST, sales tax…)
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Short version of the Effect tooltip: tooltips don't open on touch screens. */}
            <p className="text-xs text-muted-foreground">
                Added (+) taxes go on top of the total; withheld (−) taxes are deducted by your client.
                Each tax is calculated on the amount after discounts.
            </p>
        </div>
    );
}
