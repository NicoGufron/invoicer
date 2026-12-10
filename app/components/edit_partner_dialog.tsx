"use client";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";
import { CreatePartnerPayload, Partner, usePartnerStore } from "../stores/partner.store";

type EditPartnerDialogProps = {
    // The partner being edited; null keeps the dialog closed.
    partner: Partner | null,
    onOpenChange: (open: boolean) => void,
}

export default function EditPartnerDialog({ partner, onOpenChange }: EditPartnerDialogProps) {
    return (
        <Dialog open={partner !== null} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogTitle>
                    Edit Partner
                </DialogTitle>
                <DialogDescription>Update the partner&apos;s details</DialogDescription>
                {/* key: a different partner starts a fresh form with its own values. */}
                {partner && <EditPartnerForm key={partner.id} partner={partner} onSaved={() => onOpenChange(false)} />}
            </DialogContent>
        </Dialog>
    );
}

function EditPartnerForm({ partner, onSaved }: { partner: Partner, onSaved: () => void }) {

    const { isLoadingUpdatePartner, updatePartner } = usePartnerStore();

    const [payload, setPayload] = useState<CreatePartnerPayload>({
        name: partner.name ?? "",
        email: partner.email ?? "",
        phone: partner.phone ?? "",
        address: partner.address ?? "",
        type: partner.type ?? "Client",
    });

    const handleChange = (key: keyof CreatePartnerPayload, value: string) => {
        setPayload(prev => ({
            ...prev,
            [key]: value
        }))
    }

    const handleSave = async () => {
        if (!payload.name.trim()) {
            toast.error("Company name is required");
            return;
        }

        const res = await updatePartner(partner.id, payload);

        if (res) {
            toast.success("Partner successfully updated");
            onSaved();
        }
    }

    return (
        <div className="flex flex-col gap-5">
            <Field>
                <FieldLabel>Company Name</FieldLabel>
                <Input placeholder="Company Name" value={payload.name} onChange={(e) => handleChange('name', e.currentTarget.value)}></Input>
            </Field>
            <Field>
                <FieldLabel>Company Email</FieldLabel>
                <Input placeholder="Company Email" value={payload.email} onChange={(e) => handleChange('email', e.currentTarget.value)}></Input>
            </Field>
            <Field>
                <FieldLabel>Company Type</FieldLabel>
                <Select value={payload.type} onValueChange={(value) => handleChange('type', value)}>
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select company type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Client">Client</SelectItem>
                        <SelectItem value="Supplier">Supplier</SelectItem>
                        <SelectItem value="Both">Both</SelectItem>
                    </SelectContent>
                </Select>
            </Field>
            <Field>
                <FieldLabel>Company Phone Number</FieldLabel>
                <ButtonGroup>
                    <Button variant={"outline"} type="button">+62</Button>
                    <Input type="text" placeholder="Company Number" value={payload.phone} maxLength={12} onChange={(e) => {
                        const num = e.currentTarget.value.replace(/\D/g, "");
                        handleChange('phone', num);
                    }}></Input>
                </ButtonGroup>
            </Field>
            <Field>
                <FieldLabel>Company Address</FieldLabel>
                <Textarea placeholder="Company Address" value={payload.address} onChange={(e) => handleChange('address', e.currentTarget.value)}></Textarea>
            </Field>
            <Button className="bg-[var(--primary)]" onClick={handleSave} disabled={isLoadingUpdatePartner}>
                {isLoadingUpdatePartner ? <Spinner /> : "Save Changes"}
            </Button>
        </div>
    );
}
