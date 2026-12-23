"use client";

import { FeedbackData, useFeedbackStore } from "@/app/stores/feedback.store";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";

const EMPTY_FORM: FeedbackData = {
    name: "",
    email: "",
    issuesEncountered: "",
    valuableFeatures: "",
    improvementsWanted: "",
    recommendWebsite: "",
};

export default function FeedbackForm() {

    const submitFeedback = useFeedbackStore((s) => s.submitFeedback);
    const isLoading = useFeedbackStore((s) => s.isLoading);

    const [form, setForm] = useState<FeedbackData>(EMPTY_FORM);

    const handleSubmit = async () => {
        const ok = await submitFeedback(form);

        if (ok) {
            toast.success("Thank you for your feedback!");
            setForm(EMPTY_FORM);
        }
    };

    const handleChange = (key: keyof FeedbackData, value: string) => {
        setForm(prev => ({ ...prev, [key]: value }));
    }

    return (
        <div className="p-4 md:p-6 h-full">
            <h1 className="text-2xl font-bold">Feedback</h1>
            <p>Any feedback is greatly appreaciated to improve this website</p>
            <div className="border border-input p-4 md:p-5 rounded-xl bg-[var(--background)] mt-5 mx-auto">
                <div className="flex flex-col">
                    <FieldGroup>
                        <Field>
                            <FieldLabel>Your email</FieldLabel>
                            <Input name="email" value={form.email} onChange={(e) => handleChange("email", e.currentTarget.value)}></Input>
                        </Field>
                        <Field>
                            <FieldLabel>Your name</FieldLabel>
                            <Input name="name" value={form.name} onChange={(e) => handleChange("name", e.currentTarget.value)}></Input>
                        </Field>
                        <Field>
                            <FieldLabel>Did you encounter any issues or bugs while using the website? If yes, please explain</FieldLabel>
                            <Textarea name="issuesEncountered" value={form.issuesEncountered} onChange={(e) => handleChange("issuesEncountered", e.currentTarget.value)}></Textarea>
                        </Field>

                        <Field>
                            <FieldLabel>Which features do you find most valuable?</FieldLabel>
                            <Input name="valuableFeatures" value={form.valuableFeatures} onChange={(e) => handleChange("valuableFeatures", e.currentTarget.value)}></Input>
                        </Field>

                        <Field>
                            <FieldLabel>What improvements would you like to see in the website?</FieldLabel>
                            <Textarea name="improvementsWanted" value={form.improvementsWanted} onChange={(e) => handleChange("improvementsWanted", e.currentTarget.value)}></Textarea>
                        </Field>
                       <RadioGroup value={form.recommendWebsite} onValueChange={(e) => handleChange('recommendWebsite', e)}>
                        <FieldLabel>Would you recommend this website for others?</FieldLabel>
                        <div className="flex items-center gap-3">
                            <RadioGroupItem id="recommend-yes" value="yes"></RadioGroupItem>
                            <Label htmlFor="recommend-yes" className="py-1.5">Yes</Label>
                        </div>
                        <div className="flex items-center gap-3">
                            <RadioGroupItem id="recommend-no" value="no"></RadioGroupItem>
                            <Label htmlFor="recommend-no" className="py-1.5">No</Label>
                        </div>
                       </RadioGroup>
                    </FieldGroup>
                </div>
                <div className="mt-5">
                    <Button className="w-full sm:w-auto" onClick={handleSubmit} disabled={isLoading}>{isLoading ? <Spinner></Spinner> : "Submit Form"}</Button>
                </div>
            </div >
        </div >
    )
}