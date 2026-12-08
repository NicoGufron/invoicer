"use client";

import { deleteAccount } from "@/app/actions/delete-account";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useAuthStore } from "@/app/stores/auth.store";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

export default function DeleteAccountDialog() {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    const handleDelete = () => {
        startTransition(async () => {
            const res = await deleteAccount();

            if (!res.ok) {
                toast.error(res.error);
                return;
            }

            useAuthStore.setState({ user: null });
            setOpen(false);
            toast.success("Your account has been deleted");
            router.replace("/");
            router.refresh();
        });
    };

    return (
        // Don't let the dialog close while the deletion is running.
        <Dialog open={open} onOpenChange={(o) => !isPending && setOpen(o)}>
            <DialogTrigger asChild>
                <Button variant="destructive">Delete Account</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>
                    Delete Account?
                </DialogTitle>
                <div className="flex flex-col items-start">
                    Are you sure? This permanently deletes your account, invoices, partners and company profile.
                    <span className="flex flex-row justify-end gap-5 mt-5 w-full">
                        <DialogClose asChild>
                            <Button variant="outline" disabled={isPending}>Cancel</Button>
                        </DialogClose>
                        <Button variant="destructive" disabled={isPending} onClick={handleDelete}>
                            {isPending ? <Spinner /> : "Confirm Delete"}
                        </Button>
                    </span>
                </div>
            </DialogContent>
        </Dialog>
    )
}
