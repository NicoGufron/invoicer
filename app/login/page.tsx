"use client"

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "../stores/auth.store";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import Link from "next/link";
import OAuthButtons from "../components/oauth_buttons";

export default function LoginPage() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const router = useRouter();

    const [showPassword, setShowPassword] = useState(false);

    const { isLoading, login } = useAuthStore();

    const handleLogin = async () => {
        if (email && password) {
            const res = await login(email, password);
            if (res) router.push("/dashboard/home");

        } else {
            toast.success("Please input credentials to continue")
        }
    }

    return (
        <div className="min-h-dvh md:h-screen p-2">
            <div className="grid grid-cols-1 md:grid-cols-2 min-h-[calc(100dvh-1rem)] md:h-full">
                <div className="flex flex-col items-center justify-center">
                    <div className="md:hidden w-full rounded-xl bg-[var(--primary)] px-6 py-5 mb-4">
                        <p className="text-xl uppercase font-bold text-white tracking-widest">Invoicer</p>
                        <p className="text-sm text-white">Design. Build. Repeat.</p>
                    </div>
                    <div className="p-5 flex flex-col w-full max-w-md md:w-3/4 lg:w-1/2 justify-center gap-5 rounded-xl">
                        <p className="text-3xl font-bold text-center text-[var(--primary)]">Login</p>
                        <p className="text-sm pb-5 text-center text-muted-foreground">Welcome back!</p>
                        <OAuthButtons></OAuthButtons>
                        <Field>
                            <FieldLabel>Email</FieldLabel>
                            <Input type="email" autoComplete="email" placeholder="Your email"onBlur={(e) => setEmail(e.currentTarget.value)}></Input>
                        </Field>
                        <Field>
                            <span className="flex flex-row justify-between">
                                <FieldLabel>Password</FieldLabel>
                                <p className="float-right text-sm text-center"><Link href="/forgot-password" className="text-[var(--primary)] hover:underline">Forgot password?</Link></p>

                            </span>
                            <InputGroup>
                                <InputGroupInput type={showPassword ? "text" : "password"} placeholder="Your password" onBlur={(e) => setPassword(e.currentTarget.value)}></InputGroupInput>
                                <InputGroupAddon align={"inline-end"}>
                                    <InputGroupButton onClick={() => setShowPassword(!showPassword)}>
                                        {
                                            showPassword ? <EyeOff></EyeOff> :
                                                <Eye></Eye>

                                        }
                                    </InputGroupButton>
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                        <Button onClick={handleLogin} className="bg-[var(--primary)] w-full cursor-pointer">{isLoading ? <Spinner></Spinner> : "Login"}</Button>
                        <p className="text-sm text-center">Don&apos;t have any account? <Link href="/register" className="border-b-1 border-[#101010] hover:text-[var(--primary)] font-bold transition">Click here</Link></p>
                    </div>
                </div>
                <div className="hidden md:flex bg-[var(--primary)] h-full rounded-xl py-10 px-15 flex-col">
                    <p className="text-2xl uppercase font-bold text-white tracking-widest">Invoicer</p>
                    <p className="text-white">Design. Build. Repeat.</p>
                </div>
            </div>
        </div>

    );
}