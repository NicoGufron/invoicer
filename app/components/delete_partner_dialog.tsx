"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { Partner, usePartnerStore } from "../stores/partner.store";

type DeletePartnerDialogProps = {
    // The partner to delete; null keeps the dialog closed.
    partner: Partner | null,
    onOpenChange: (open: boolean) => void,
}

export default function DeletePartnerDialog({ partner, onOpenChange }: DeletePartnerDialogProps) {

    const deletePartner = usePartnerStore((s) => s.deletePartner);
    const isLoadingDeletePartner = usePartnerStore((s) => s.isLoadingDeletePartner);

    const handleDelete = async () => {
        if (!partner) return;

        const res = await deletePartner(partner.id);

        // On failure the store shows why (e.g. used on invoices) and the dialog stays open.
        if (res) {
            toast.success("Partner deleted");
            onOpenChange(false);
        }
    }

    return (
        <Dialog open={partner !== null} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogTitle>
                    Delete Partner?
                </DialogTitle>
                <DialogDescription>
                    This permanently deletes <b>{partner?.name}</b>. Partners used on invoices can&apos;t be deleted.
                </DialogDescription>
                <span className="flex flex-row justify-end gap-5 mt-5 w-full">
                    <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button variant="destructive" onClick={handleDelete} disabled={isLoadingDeletePartner}>
                        {isLoadingDeletePartner ? <Spinner /> : "Delete"}
                    </Button>
                </span>
            </DialogContent>
        </Dialog>
    )
}
