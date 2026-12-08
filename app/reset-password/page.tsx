"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { createClient } from "@/lib/client";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuthStore } from "../stores/auth.store";

export default function ResetPassword() {
    const router = useRouter();

    const updateUserPassword = useAuthStore((s) => s.updateUserPassword);
    const isUpdating = useAuthStore((s) => s.isUpdatingProfile);

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    // The /auth/callback route already created the session. If there is none,
    // the link was invalid/expired or the page was opened directly.
    useEffect(() => {
        createClient().auth.getUser().then(({ data: { user } }) => {
            if (!user) {
                toast.error("Reset link is invalid or has expired. Please request a new one.");
                router.replace("/forgot-password");
            }
        });
    }, [router]);

    const handleReset = async () => {
        if (!password) {
            toast.error("Please enter a new password");
            return;
        }
        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        const ok = await updateUserPassword(password);
        if (ok) {
            toast.success("Password updated successfully");
            router.push("/dashboard/home");
        }
    };

    return (
        <div className="h-screen p-2">
            <div className="grid grid-cols-2 h-full">
                <div className="flex flex-col items-center justify-center">
                    <div className="p-5 flex flex-col w-1/2 justify-center gap-5 rounded-xl">
                        <p className="text-3xl font-bold text-center text-[var(--primary)]">Reset Password</p>
                        <p className="text-sm pb-5 text-center text-muted-foreground">Enter your new password</p>
                        <Field>
                            <FieldLabel>New Password</FieldLabel>
                            <InputGroup>
                                <InputGroupInput
                                    type={showPassword ? "text" : "password"}
                                    placeholder="New password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <InputGroupAddon align={"inline-end"}>
                                    <InputGroupButton onClick={() => setShowPassword(!showPassword)}>
                                        {showPassword ? <EyeOff /> : <Eye />}
                                    </InputGroupButton>
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                        <Field>
                            <FieldLabel>Confirm Password</FieldLabel>
                            <InputGroup>
                                <InputGroupInput
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                            </InputGroup>
                        </Field>
                        <Button disabled={isUpdating} className="bg-[var(--primary)] w-full cursor-pointer" onClick={handleReset}>
                            {isUpdating ? <Spinner /> : "Update Password"}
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
