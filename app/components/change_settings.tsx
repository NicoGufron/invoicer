"use client"

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDownIcon, Info, Upload, X } from "lucide-react";
import { CompanyData, useCompanyStore } from "../stores/company.store";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { useInvoiceStore } from "../stores/invoice.store";
import { LOGO_ACCEPT, validateLogoFile } from "@/lib/logo";
import { TaxLine } from "@/lib/invoice-totals";
import TaxLinesEditor from "./tax_lines_editor";
import InvoiceNumberSettings from "./invoice_number_settings";
import { counterYearFor, InvoiceNumberFormat, normalizeInvoiceNumberFormat } from "@/lib/invoice-number";

export default function Settings() {

    const company = useCompanyStore((s) => s.company);
    const getCompany = useCompanyStore((s) => s.getCompany);
    const saveCompanyUpdate = useCompanyStore((s) => s.saveCompanyUpdate);
    const isUpdating = useCompanyStore((s) => s.isUpdating);

    const [companyTermsAndNotes, setCompanyTermsAndNotes] = useState<Partial<CompanyData>>();

    const [defaultCurrency, setDefaultCurrency] = useState("");

    // Edited here and only sent when "Save changes" is pressed.
    // null until the user changes something, so the saved list shows until then.
    const [editedTaxes, setEditedTaxes] = useState<TaxLine[] | null>(null);
    const defaultTaxes = editedTaxes ?? company?.defaultTaxes ?? [];

    // Invoice numbering, same idea: edits are kept here until "Save changes".
    const getNextInvoiceSequence = useCompanyStore((s) => s.getNextInvoiceSequence);
    const setNextInvoiceSequence = useCompanyStore((s) => s.setNextInvoiceSequence);
    const [editedFormat, setEditedFormat] = useState<InvoiceNumberFormat | null>(null);
    const numberFormat = editedFormat ?? company?.invoiceNumberFormat ?? normalizeInvoiceNumberFormat(null);
    // Which counter "Next number" belongs to: this year's, or the one that never restarts.
    const counterYear = counterYearFor(numberFormat);
    const [loadedNext, setLoadedNext] = useState<{ year: number, next: number } | null>(null);
    const [editedNext, setEditedNext] = useState<number | null>(null);
    const nextNumber = editedNext ?? (loadedNext?.year === counterYear ? loadedNext.next : null);

    useEffect(() => {
        if (!company) return;
        let cancelled = false;
        getNextInvoiceSequence(counterYear).then((next) => {
            if (!cancelled && next !== null) setLoadedNext({ year: counterYear, next });
        });
        return () => { cancelled = true; };
    }, [company, counterYear, getNextInvoiceSequence])
    
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoRemoved, setLogoRemoved] = useState(false);
    const [isSavingLogo, setIsSavingLogo] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);
    const logoUrl = useInvoiceStore((s) => s.invoice.logoUrl);
    const setLogo = useInvoiceStore((s) => s.setLogo);
    const saveLogo = useInvoiceStore((s) => s.saveLogo);
    const removeLogo = useInvoiceStore((s) => s.removeLogo);
    const getLogo = useInvoiceStore((s) => s.getLogo);

    useEffect(() => {
        getCompany();
    }, [getCompany])

    useEffect(() => {
        getLogo();
    }, [getLogo])

    const handleRemoveLogo = () => {
        setLogo(null);
        setLogoFile(null);
        setLogoRemoved(true);
        // Clear the input so picking the same file again still fires onChange.
        if (fileRef.current) fileRef.current.value = "";
    }

    const handleChange = (key: keyof CompanyData, e: any) => {
        setCompanyTermsAndNotes(prev => ({
            ...prev,
            [key]: e,
        }));
    }

    const handleUpdateCompany = async () => {
        if (!company) return;

        // Each part shows its own error toast when it fails; this only decides the summary.
        let savedDetails = await saveCompanyUpdate(company.id, {
            ...(companyTermsAndNotes ?? {}),
            ...(editedTaxes ? { defaultTaxes: editedTaxes } : {}),
            ...(editedFormat ? { invoiceNumberFormat: editedFormat } : {}),
        });
        if (savedDetails) {
            setEditedTaxes(null);
            setEditedFormat(null);
        }

        if (savedDetails && editedNext !== null) {
            savedDetails = await setNextInvoiceSequence(counterYear, editedNext);
            if (savedDetails) {
                setLoadedNext({ year: counterYear, next: editedNext });
                setEditedNext(null);
            }
        }

        let logoChanged = false;
        let savedLogo = true;
        if (logoFile || logoRemoved) {
            logoChanged = true;
            setIsSavingLogo(true);
            savedLogo = logoFile ? await saveLogo(logoFile) : await removeLogo();
            setIsSavingLogo(false);

            setLogoFile(null);
            setLogoRemoved(false);
            if (fileRef.current) fileRef.current.value = "";
            // On failure the preview still shows the unsaved logo: put back the saved one.
            if (!savedLogo) await getLogo();
        }

        if (savedDetails && savedLogo) {
            toast.success("Changes saved");
        } else if (savedDetails && logoChanged) {
            toast.warning("Settings saved, but the logo was not changed");
        } else if (savedLogo && logoChanged) {
            toast.warning("Logo saved, but the other settings were not");
        }
    }

    useEffect(() => {
        setCompanyTermsAndNotes(company!);
    }, [])

    const CURRENCIES = [
        {
            value: "$",
            code: "USD",
            label: "US Dollar"
        },
        {
            value: "€",
            code: "EUR",
            label: "Euro"
        },
        {
            value: "£",
            code: "GBP",
            label: "British Pound",
        },
        {
            value: "Rp",
            code: "IDR",
            label: "Indonesian Rupiah"
        }
    ]

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const error = validateLogoFile(file);
        if (error) {
            toast.error(error);
            // Clear the input so the same file can be picked again after resizing it.
            e.target.value = "";
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setLogo(reader.result as string);
            setLogoFile(file);
            setLogoRemoved(false);
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="py-5">
            <Item variant={"outline"} className="bg-blue-50 w-full ">
                <ItemMedia><Info size={16}></Info></ItemMedia>
                <ItemContent>
                    <ItemTitle className="font-bold">Attention</ItemTitle>
                    <ItemDescription className="text-black">Changes will be saved and applied to future invoices automatically</ItemDescription>
                </ItemContent>
            </Item>
            <div>
                <div className="flex flex-col gap-5 mt-5">
                    <div>
                        <p className="font-bold text-sm mb-5">Upload Logo</p>
                        <Input ref={fileRef} type="file" accept={LOGO_ACCEPT} className="hidden" onChange={handleFile}></Input>
                        {
                            logoUrl ? (
                                <div className="relative w-fit">
                                    <img src={logoUrl} alt="logo" className="h-50 w-50 object-cover rounded border border-border"></img>
                                    <button
                                        type="button"
                                        onClick={handleRemoveLogo}
                                        className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full w-7 h-7 md:w-5 md:h-5 flex items-center justify-center"
                                    >
                                        <X size={10} />
                                    </button>
                                </div>
                            ) : (
                                <div className="h-50 w-50 border-2 border-dashed flex flex-col items-center justify-center">

                                    <Button variant="outline" onClick={() => fileRef.current?.click()}>
                                        <Upload></Upload> Upload logo
                                    </Button>
                                </div>
                            )
                        }
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                        <div className="flex flex-col items-start gap-2.5">
                            <p className="font-bold text-sm">Set Default Currency</p>
                            <Popover>
                                <PopoverTrigger asChild className="w-full">
                                    <Button variant="outline" className="justify-between">$ USD - US Dollar<ChevronDownIcon /></Button>
                                </PopoverTrigger>
                                <PopoverContent align="start">
                                    <Command>
                                        <CommandInput></CommandInput>
                                        <CommandList>
                                            <CommandGroup>
                                                {CURRENCIES.map((c) => (
                                                    <CommandItem key={c.value} onSelect={(e) => {
                                                        setDefaultCurrency(c.value)
                                                    }}>{c.value + " " + c.code + " - " + c.label}</CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>
                    <InvoiceNumberSettings
                        format={numberFormat}
                        onFormatChange={(patch) => setEditedFormat({ ...numberFormat, ...patch })}
                        nextNumber={nextNumber}
                        onNextNumberChange={setEditedNext}
                    />
                    <Field>
                        <FieldLabel>Notes</FieldLabel>
                        <Textarea rows={3} defaultValue={company?.default_notes} onChange={(e) => handleChange('default_notes', e.currentTarget.value)}></Textarea>
                    </Field>
                    <Field>
                        <FieldLabel>Terms</FieldLabel>
                        <Textarea rows={3} defaultValue={company?.default_terms} onChange={(e) => handleChange('default_terms', e.currentTarget.value)}></Textarea>
                    </Field>
                    <div>
                        <p className="font-medium text-sm">Default Taxes</p>
                        <p className="text-xs text-muted-foreground mb-3">
                            Added to every new invoice. You can still change or remove them on each invoice.
                        </p>
                        <TaxLinesEditor
                            taxes={defaultTaxes}
                            onAdd={(tax) => setEditedTaxes([...defaultTaxes, tax])}
                            onUpdate={(id, patch) => setEditedTaxes(defaultTaxes.map((t) => t.id === id ? { ...t, ...patch } : t))}
                            onRemove={(id) => setEditedTaxes(defaultTaxes.filter((t) => t.id !== id))}
                        />
                    </div>
                </div>
                <Button className="mt-5 w-full sm:w-auto" onClick={handleUpdateCompany} disabled={isUpdating || isSavingLogo}>{isUpdating || isSavingLogo ? <Spinner></Spinner> : "Save changes"}</Button>
            </div>
        </div >
    )
}