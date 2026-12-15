"use client"

import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { EyeOffIcon, Eye } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "../stores/auth.store";
import Link from "next/link";
import OAuthButtons from "../components/oauth_buttons";
import { ButtonGroup } from "@/components/ui/button-group";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { useCompanyStore } from "../stores/company.store";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { DEFAULT_PHONE_PREFIX, joinPhone } from "@/lib/phone";

export default function RegisterPage() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    // The local number only (e.g. 085257375866); the prefix is added on submit.
    const [phoneNumber, setPhoneNumber] = useState("");
    const [fullName, setFullName] = useState("");

    const [showPassword, setShowPassword] = useState(false);

    const { isLoading, createUser } = useAuthStore();

    const [selectedPhonePrefix, setSelectedPhonePrefix] = useState(DEFAULT_PHONE_PREFIX);
    const [openPhonePrefix, setOpenPhonePrefix] = useState(false);
    const getCountryPhonePrefix = useCompanyStore((s) => s.getCountryPhonePrefix);
    const phonePrefixes = useCompanyStore((s) => s.phonePrefix);

    const handleRegister = async () => {
        // Joined here, not while typing, so a prefix picked after the number still applies.
        const fullPhoneNumber = joinPhone(selectedPhonePrefix, phoneNumber);

        if (email && password && fullPhoneNumber && fullName) {
            const res = await createUser(email, password, {
                fullName,
                phoneNumber: fullPhoneNumber,
            })

            if (res) {
                toast.success("Account created successfully, please check your email");
                setEmail("");
                setPassword("");
                setPhoneNumber("");
                setFullName("");
            }
        } else {
            toast.error("Please fill out necessary information");
        }
    }

    useEffect(() => {
        getCountryPhonePrefix();
    }, [])

    return (
        <div className="h-screen p-2">
            <div className="grid grid-cols-2 h-full">
                <div className="p-10 flex items-center justify-center">
                    <div className="p-5 flex flex-col w-1/2 justify-center gap-5">
                        <p className="text-3xl text-[var(--primary)] font-bold pb-5 text-center">Register Account</p>
                        <OAuthButtons></OAuthButtons>
                        <Field>
                            <FieldLabel>Email</FieldLabel>
                            <Input placeholder="Your email" defaultValue={email} onBlur={(e) => setEmail(e.currentTarget.value)}></Input>
                        </Field>
                        <Field>
                            <FieldLabel>Password</FieldLabel>
                            <InputGroup>
                                <InputGroupInput type={showPassword ? "text" : "password"} placeholder="Your password" defaultValue={password} onBlur={(e) => setPassword(e.currentTarget.value)}></InputGroupInput>
                                <InputGroupAddon align={"inline-end"}>
                                    <InputGroupButton onClick={() => setShowPassword(!showPassword)}>
                                        {
                                            showPassword ? <EyeOffIcon></EyeOffIcon> :
                                                <Eye></Eye>

                                        }
                                    </InputGroupButton>
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                        <Field>
                            <FieldLabel>Full Name</FieldLabel>
                            <Input defaultValue={fullName} placeholder="Your Full Name" onBlur={(e) => setFullName(e.currentTarget.value)}></Input>
                        </Field>
                        <Field>
                            <FieldLabel>Phone Number</FieldLabel>
                            <ButtonGroup>
                                <Popover open={openPhonePrefix} onOpenChange={setOpenPhonePrefix}>
                                    <PopoverTrigger asChild>
                                        <Button variant={"outline"}>{selectedPhonePrefix}</Button>
                                    </PopoverTrigger>
                                    <PopoverContent align="start">
                                        <Command>
                                            <CommandInput placeholder="Search country or code"></CommandInput>
                                            <CommandList>
                                                <CommandEmpty>Not found</CommandEmpty>
                                                <CommandGroup></CommandGroup>
                                                {
                                                    phonePrefixes.map((e, index) => (
                                                        <CommandItem key={index} value={`${e.short_name} ${e.phone_prefix}`} onSelect={() => {
                                                            setSelectedPhonePrefix(e.phone_prefix);
                                                            setOpenPhonePrefix(false);
                                                        }}><span className="border-r-1 pr-2">{e.short_name}</span>{e.phone_prefix}</CommandItem>
                                                    ))
                                                }
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                                <Input type="tel" inputMode="numeric" placeholder="085257375866" value={phoneNumber} maxLength={15} onChange={(e) => {
                                    setPhoneNumber(e.currentTarget.value.replace(/\D/g, ""));
                                }}></Input>
                            </ButtonGroup>
                        </Field>
                        <Button onClick={handleRegister} className="bg-[var(--primary)] w-full cursor-pointer">{isLoading ? <Spinner></Spinner> : "Create Account"}</Button>
                        <p className="text-sm text-center">Already have an account? <Link href="/login" className="border-b-1 border-[#101010] hover:text-[var(--primary)] font-bold transition">Sign In</Link></p>
                    </div>
                </div>
                <div className="bg-[var(--primary)] h-full rounded-xl py-10 px-15 flex flex-col">
                    <p className="text-2xl uppercase font-bold text-white tracking-widest">Invoicer</p>
                    <p className="text-white">Design. Build. Repeat.</p>
                </div>
            </div>
        </div>
    );
}