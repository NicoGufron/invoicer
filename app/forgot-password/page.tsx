"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "../stores/auth.store";
import { useState } from "react";
import Link from "next/link";

export default function ForgotPassword() {

    const sendForgotPassword = useAuthStore((s) => s.sendForgotPassword);
    const loading = useAuthStore((s) => s.isLoading);

    const [email, setEmail] = useState("");

    return (
        <div className="min-h-dvh flex items-center justify-center p-4">
            <div className="flex w-full max-w-sm flex-col justify-center gap-5">
                <Link href="/" className="mx-auto flex items-center gap-2 pb-4 font-bold tracking-tight text-[var(--ink)]">
                    <span aria-hidden className="grid size-7 place-items-center rounded-md bg-[var(--primary)] text-xs text-white">Ku</span>
                    Kuita
                </Link>
                <p className="text-3xl font-bold text-center text-[var(--primary)]">Forgot Password</p>
                <p className="text-sm pb-5 text-center text-muted-foreground">Enter your email to reset your password</p>
                <Field>
                    <FieldLabel>Email</FieldLabel>
                    <Input type="email" autoComplete="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </Field>
                <Button disabled={loading} className="bg-[var(--primary)] w-full cursor-pointer" onClick={() => sendForgotPassword(email)}>
                    {loading ? "Sending..." : "Reset Password"}
                </Button>
                <p className="text-sm text-center">Remembered it? <Link href="/login" className="border-b-1 border-[#101010] hover:text-[var(--primary)] font-bold transition">Back to login</Link></p>
            </div>
        </div>
    );
}