"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "../stores/auth.store";
import { useState } from "react";

export default function ForgotPassword() {

    const sendForgotPassword = useAuthStore((s) => s.sendForgotPassword);
    const loading = useAuthStore((s) => s.isLoading);

    const [email, setEmail] = useState("");

    return (
        <div className="h-screen p-2">
            <div className="grid grid-cols-2 h-full">
                <div className="flex flex-col items-center justify-center">
                    <div className="p-5 flex flex-col w-1/2 justify-center gap-5 rounded-xl">
                        <p className="text-3xl font-bold text-center text-[var(--primary)]">Forgot Password</p>
                        <p className="text-sm pb-5 text-center text-muted-foreground">Enter your email to reset your password</p>
                        <Field>
                            <FieldLabel>Email</FieldLabel>
                            <Input placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} />
                        </Field>
                        <Button disabled={loading} className="bg-[var(--primary)] w-full cursor-pointer" onClick={() => sendForgotPassword(email)}>
                            {loading ? "Sending..." : "Reset Password"}
                        </Button>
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