"use client"

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { CompanyData, useCompanyStore } from "../stores/company.store";
import { Spinner } from "@/components/ui/spinner";
import { DEFAULT_PHONE_PREFIX, joinPhone, splitPhone } from "@/lib/phone";

export default function ChangeContactCompanyDrawer() {

    const isUpdating = useCompanyStore((s) => s.isUpdating);
    const saveCompanyUpdate = useCompanyStore((s) => s.saveCompanyUpdate);
    const company = useCompanyStore((s) => s.company);

    // The prefix and the local number are edited apart and only joined on save,
    // so changing the prefix after typing still works.
    const [phoneNumber, setPhoneNumber] = useState("");
    const [selectedPhonePrefix, setSelectedPhonePrefix] = useState(DEFAULT_PHONE_PREFIX);

    const [openPhonePrefix, setOpenPhonePrefix] = useState(false);
    const [openDrawer, setOpenDrawer] = useState(false);

    const getCountryPhonePrefix = useCompanyStore((s) => s.getCountryPhonePrefix);
    const phonePrefixes = useCompanyStore((s) => s.phonePrefix);

    const [companyContact, setCompanyContact] = useState<Partial<CompanyData>>();

    const handleChange = (key: keyof CompanyData, e : string) => {
        setCompanyContact(prev => ({
            ...prev,
            [key] : e
        }));
    }

    const handleUpdateCompany = async () => {
        if (!company) return;
        const res = await saveCompanyUpdate(company.id, {
            ...companyContact,
            companyPhoneNumber: joinPhone(selectedPhonePrefix, phoneNumber),
        });

        if (res) setOpenDrawer(false);

    }

    // Fill the form from the saved profile each time the drawer opens
    // (at page load the profile is often still loading).
    const handleOpenChange = (open: boolean) => {
        if (open) {
            setCompanyContact(company ?? {});
            const { prefix, local } = splitPhone(company?.companyPhoneNumber, [DEFAULT_PHONE_PREFIX, ...phonePrefixes.map((p) => p.phone_prefix)]);
            setSelectedPhonePrefix(prefix);
            setPhoneNumber(local);
        }
        setOpenDrawer(open);
    }

    useEffect(() => {
        getCountryPhonePrefix();
    }, [getCountryPhonePrefix])

    return (
        <Drawer direction="right" open={openDrawer} onOpenChange={handleOpenChange}>
            <DrawerTrigger asChild>
                <Button className="mt-5 w-full sm:w-auto">Change Contact Information</Button>
            </DrawerTrigger>
            <DrawerContent>
                <DrawerHeader>
                    <DrawerTitle>Change Contact Information</DrawerTitle>
                </DrawerHeader>
                <div className="flex flex-col gap-5 overflow-y-auto no-scrollbar px-4 pb-6">
                    <Field>
                        <FieldLabel>Company Email</FieldLabel>
                        <Input placeholder="" type="email" value={companyContact?.companyEmail ?? ""} onChange={(e) => handleChange('companyEmail', e.currentTarget.value)}></Input>
                    </Field>
                    <Field>
                        <FieldLabel>Company Phone Number</FieldLabel>
                        <ButtonGroup>
                            {/* <Button variant={"outline"}>+62</Button> */}
                            <Popover open={openPhonePrefix} onOpenChange={setOpenPhonePrefix} modal={true}>
                                <PopoverTrigger asChild>
                                    <Button variant={"outline"}>{selectedPhonePrefix}<ChevronDown></ChevronDown></Button>
                                </PopoverTrigger>
                                <PopoverContent align="start" className="p-0 w-[200px]">
                                    <Command>
                                        <CommandInput placeholder="Search country or code"></CommandInput>
                                        <CommandList className="overflow-y-auto">
                                            <CommandEmpty>Not found</CommandEmpty>
                                            <CommandGroup heading="Available Phone Prefix">
                                                {phonePrefixes.map((e, index) => (
                                                    <CommandItem key={index} value={`${e.short_name} ${e.phone_prefix}`} onSelect={() => {
                                                        setSelectedPhonePrefix(e.phone_prefix);
                                                        setOpenPhonePrefix(false);
                                                    }}><span className="border-r-1 pr-2">{e.short_name}</span>{e.phone_prefix}</CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                            {/* The local number only, e.g. 085257375866; the leading 0 is dropped on save. */}
                            <Input type="tel" inputMode="numeric" placeholder="085257375866" value={phoneNumber} maxLength={15} onChange={(e) => {
                                setPhoneNumber(e.currentTarget.value.replace(/\D/g, ""));
                            }}></Input>
                        </ButtonGroup>
                    </Field>
                    <Button onClick={handleUpdateCompany}>{isUpdating ? <Spinner></Spinner> : "Save Changes"}</Button>

                </div>
            </DrawerContent>

        </Drawer>
    )
}