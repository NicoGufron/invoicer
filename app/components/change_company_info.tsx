"use client";

import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { COMPANY_TYPES, CompanyData, companyTypeLabel, useCompanyStore } from "../stores/company.store";
import { useEffect, useState } from "react";
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChevronDown } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

export default function ChangeCompanyInfoDrawer() {

    const getCountries = useCompanyStore((s) => s.getCountries);
    const countries = useCompanyStore((s) => s.countries);
    const saveCompanyUpdate = useCompanyStore((s) => s.saveCompanyUpdate);
    const company = useCompanyStore((s) => s.company);

    const isUpdating = useCompanyStore((s) => s.isUpdating);

    const [companyData, setCompanyData] = useState<Partial<CompanyData>>();

    const [openCountryPopover, setOpenCountryPopover] = useState(false);
    const [openDrawer, setOpenDrawer] = useState(false);

    const handleChange = (key: keyof CompanyData, e: any) => {
        setCompanyData(prev => ({
            ...prev,
            [key]: e
        }));
    }

    const handleUpdateCompany = async () => {
        if (!company) return;

        const res = await saveCompanyUpdate(company.id, companyData!);

        if (res) setOpenDrawer(false);
    }

    // Fill the form from the saved profile each time the drawer opens. On page load the
    // profile is often still loading, so copying it once at mount left the form empty.
    const handleOpenChange = (open: boolean) => {
        if (open) setCompanyData(company ?? {});
        setOpenDrawer(open);
    }

    useEffect(() => {
        getCountries();
    }, [getCountries])

    return (
        <Drawer direction="right" onOpenChange={handleOpenChange} open={openDrawer}>
            <DrawerTrigger asChild>
                <Button className="mt-5 w-full sm:w-auto">Change Company Information</Button>
            </DrawerTrigger>
            <DrawerContent className="max-w-[600px]">
                <DrawerHeader>
                    <DrawerTitle>Change Company Information</DrawerTitle>
                </DrawerHeader>
                <div className="flex flex-col gap-5 overflow-y-auto no-scrollbar px-4 pb-6">
                    <Field>
                        <FieldLabel>Company Name<span className="text-destructive" aria-hidden="true">*</span></FieldLabel>
                        <Input placeholder="Your company name" name="name" value={companyData?.companyName ?? ""} onChange={(e) => handleChange("companyName", e.currentTarget.value)}></Input>
                        <FieldDescription>Your company name will be displayed in all invoices</FieldDescription>
                    </Field>
                    <Field>
                        <FieldLabel>Company Type<span className="text-destructive" aria-hidden="true">*</span></FieldLabel>
                        <Select value={companyData?.companyType || undefined} onValueChange={(e) => {
                            handleChange('companyType', e)
                        }}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select company type">{companyTypeLabel(companyData?.companyType)}</SelectValue>
                            </SelectTrigger>
                            <SelectContent position="popper" >
                                <SelectGroup>
                                    {COMPANY_TYPES.map((type) => (
                                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </Field>
                    <Field>
                            <FieldLabel>Company Description<span className="text-destructive" aria-hidden="true">*</span></FieldLabel>
                        <Textarea name="companyDescription" placeholder="Your company name" value={companyData?.companyDescription ?? ""} onChange={(e) => handleChange("companyDescription", e.currentTarget.value)}></Textarea>
                    </Field>
                    <Field>
                        <FieldLabel>Company Address<span className="text-destructive" aria-hidden="true">*</span></FieldLabel>
                        <Textarea placeholder="Your company address" value={companyData?.companyAddress ?? ""} onChange={(e) => handleChange('companyAddress', e.currentTarget.value)}></Textarea>
                    </Field>
                    <Field>
                        <FieldLabel>Country<span className="text-destructive" aria-hidden="true">*</span></FieldLabel>
                        {/* <Input placeholder="Your company country"></Input> */}
                        {/* <Select>
                            <SelectTrigger>
                                <SelectValue></SelectValue>
                            </SelectTrigger>
                            <SelectContent position="popper">
                                <SelectGroup>
                                    {countries.map((e, index) => (
                                        <SelectItem key={index} value={e}>{e}</SelectItem>
                                    ))}
                                </SelectGroup>
                            </SelectContent>
                        </Select> */}
                        <Popover open={openCountryPopover} onOpenChange={setOpenCountryPopover}>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className="justify-between">
                                    {companyData?.country || "Select a country"}
                                    <ChevronDown></ChevronDown>
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="PopoverContent">
                                <Command>
                                    <CommandInput placeholder="Please select a country"></CommandInput>
                                    <CommandList>
                                        <CommandGroup>
                                            {countries.map((e, index) => (
                                                <CommandItem key={index} value={e.country_name} onSelect={() => {
                                                    handleChange('country', e.country_name)
                                                    setOpenCountryPopover(false);
                                                }}><b>{e.short_name}</b> {e.country_name}</CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </Field>
                    <Field>
                        <FieldLabel>City</FieldLabel>
                        <Input placeholder="Your city" value={companyData?.city ?? ""} onChange={(e) => handleChange('city', e.currentTarget.value)}></Input>
                    </Field>
                    <Button onClick={handleUpdateCompany}>{isUpdating ? <Spinner></Spinner> : "Save Changes"}</Button>
                </div>
            </DrawerContent>
        </Drawer>
    );
}