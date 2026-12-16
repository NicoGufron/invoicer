// What an account still needs before it can save or download invoices.
// GitHub/Google sign-ups have no phone number, and companySetup turns true
// once the company profile is saved (see saveCompanyUpdate in company.store).

export type MissingSetupItem = {
    label: string;
    where: string;
    href: string;
};

type SetupMetadata = {
    phoneNumber?: string;
    companySetup?: boolean;
} | null | undefined;

export function getMissingSetup(meta: SetupMetadata): MissingSetupItem[] {
    const missing: MissingSetupItem[] = [];

    if (!meta?.phoneNumber) {
        missing.push({ label: "Phone number", where: "Personal Profile", href: "/dashboard/profile" });
    }
    if (meta?.companySetup !== true) {
        missing.push({
            label: "Company details: name, email, phone and address",
            where: "Company Profile",
            href: "/dashboard/profile?tab=company",
        });
    }

    return missing;
}
