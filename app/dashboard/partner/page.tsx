"use client";

import AddPartnerDialog from "@/app/components/add_partner_dialog";
import { Partner, PartnerType, usePartnerStore } from "@/app/stores/partner.store";
import { Button } from "@/components/ui/button";
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createClient } from "@/lib/client";
import { ColumnDef, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, SortingState, useReactTable } from "@tanstack/react-table";
import { CheckIcon, ChevronDown, ChevronsUpDownIcon, Eye, Pencil, Search, Trash } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import EditPartnerDialog from "@/app/components/edit_partner_dialog";
import DeletePartnerDialog from "@/app/components/delete_partner_dialog";

const TYPE_OPTIONS: { value: PartnerType | "All", label: string }[] = [
    { value: "All", label: "All types" },
    { value: "Client", label: "Client" },
    { value: "Supplier", label: "Supplier" },
    { value: "Both", label: "Both" },
];

export default function PartnerPage() {

    // const supabase = createClient();

    const { isLoading, partners, getPartners } = usePartnerStore();

    const [sorting, setSorting] = useState<SortingState>([]);
    const [globalFilter, setGlobalFilter] = useState("");

    const [typeFilter, setTypeFilter] = useState<PartnerType | "All">("All");
    const [openTypeFilter, setOpenTypeFilter] = useState(false);

    // The partner open in the edit dialog. The dialog lives outside the row menu,
    // because the menu unmounts its items when it closes.
    const [editTarget, setEditTarget] = useState<Partner | null>(null);

    // The partner open in the delete dialog (kept as the whole partner to show its name).
    const [deleteTarget, setDeleteTarget] = useState<Partner | null>(null);

    // A "Both" partner is a client and a supplier, so it shows under either filter.
    const filteredPartners = useMemo(() => {
        if (typeFilter === "All") return partners;
        if (typeFilter === "Both") return partners.filter((p) => p.type === "Both");
        return partners.filter((p) => p.type === typeFilter || p.type === "Both");
    }, [partners, typeFilter]);

    useEffect(() => {
        const fetchPartners = async () => {
            await getPartners();
        }

        fetchPartners();
    }, [])

    const columns: ColumnDef<any>[] = [
        { id: "index", header: "No", cell: ({ row }) => row.index + 1 },
        { accessorKey: "name", header: "Company Name" },
        { accessorKey: "email", header: "Company Email" },
        { accessorKey: "phone", header: "Company Phone" },
        { accessorKey: "address", header: "Company Address" },
        { accessorKey: "type", header: "Company Type" },
        {
            id: "actions",
            cell: ({ row }) => {
                const company = row.original;
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant={"outline"}>Actions <ChevronDown></ChevronDown></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuGroup>
                                <DropdownMenuItem onSelect={() => setEditTarget(company)}>
                                    <Pencil/>Edit Partner
                                </DropdownMenuItem>
                                <DropdownMenuItem variant="destructive" onSelect={() => setDeleteTarget(company)}>
                                    <Trash/>Delete Partner</DropdownMenuItem>
                            </DropdownMenuGroup>
                        </DropdownMenuContent>

                    </DropdownMenu >
                )
            }
        }
    ]

    const table = useReactTable({
        data: filteredPartners,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,
        state: {
            sorting,
            globalFilter,
        }
    })

    return (
        <div className="p-4 md:p-6">
            <h1 className="text-xl font-bold ">Partners</h1>
            <p className="text-xs text-muted-foreground">
                Manage your partners and their details.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mt-5 md:mt-10">
                <div className="flex flex-col gap-2.5">
                    <p className="text-xs">Find Company</p>
                    <InputGroup className="bg-[var(--background)]">
                        <InputGroupAddon align={"inline-start"}><Search></Search></InputGroupAddon>
                        <InputGroupInput placeholder="e.g Acme Incorporation" onChange={(e) => setGlobalFilter(e.currentTarget.value)}></InputGroupInput>
                    </InputGroup>
                </div>
                <div className="flex flex-col gap-2.5">
                    <p className="text-xs">Company Type</p>
                    <Popover open={openTypeFilter} onOpenChange={setOpenTypeFilter}>
                        <PopoverTrigger asChild>
                            <Button variant="outline" role="combobox" className="justify-between">
                                {TYPE_OPTIONS.find((o) => o.value === typeFilter)?.label}
                                <ChevronsUpDownIcon></ChevronsUpDownIcon>
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
                            <Command>
                                <CommandList>
                                    <CommandGroup>
                                        {TYPE_OPTIONS.map((option) => (
                                            <CommandItem key={option.value} value={option.value} onSelect={() => {
                                                setTypeFilter(option.value);
                                                setOpenTypeFilter(false);
                                            }}>
                                                {option.label}
                                                <CheckIcon className={cn("ml-auto", typeFilter === option.value ? "opacity-100" : "opacity-0")}></CheckIcon>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>
            </div>
            <div className="bg-white border-1 rounded-xl mt-5 md:mt-10">

                <div className="flex justify-end p-2.5 max-md:[&>button]:w-full">
                    <AddPartnerDialog id={""}></AddPartnerDialog>
                </div>
                {/* Phones: one block per partner instead of the wide table. */}
                <div className="border-t md:hidden">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center gap-5 p-6 text-sm">
                            <Spinner className="size-8"></Spinner>
                            <p>Loading data, please wait</p>
                        </div>
                    ) : table.getRowModel().rows.length === 0 ? (
                        <p className="p-6 text-center text-sm text-muted-foreground">No partners found.</p>
                    ) : table.getRowModel().rows.map((row) => {
                        const partner = row.original as Partner;
                        const actions = row.getVisibleCells().find((cell) => cell.column.id === "actions");
                        return (
                            <div key={row.id} className="flex flex-col gap-2 border-b p-4 text-sm last:border-b-0">
                                <div className="flex items-start justify-between gap-3">
                                    <p className="min-w-0 font-bold break-words">{partner.name}</p>
                                    <span className="shrink-0 rounded-lg bg-muted px-3 py-1 text-xs">{partner.type}</span>
                                </div>
                                <div className="text-muted-foreground break-words">
                                    <p>{partner.email || "-"}</p>
                                    <p>{partner.phone || "-"}</p>
                                    <p>{partner.address || "-"}</p>
                                </div>
                                {actions && (
                                    <div className="flex justify-end">
                                        {flexRender(actions.column.columnDef.cell, actions.getContext())}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
                <div className="hidden md:block">
                <Table className="[&_th]:px-6 [&_th]:border-t-1 [&_th]:py-3 [&_th]:text-gray-500 [&_td]:font-medium [&_td]:px-6 [&_td]:py-3 [&_th]:text-center text-center">
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="">{headerGroup.headers.map((header) => (
                                <TableHead key={header.id}>
                                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                </TableHead>
                            ))}</TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {
                            isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={columns.length}>
                                        <div className="flex flex-col justify-center items-center gap-5 m-5">
                                            <Spinner className="size-8"></Spinner>
                                            <p>Loading data, please wait</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) :
                                table.getRowModel().rows.map((row) => (
                                    <TableRow key={row.id}>
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell key={cell.id}>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                    </TableBody>
                </Table>
                </div>
            </div>

            <EditPartnerDialog partner={editTarget} onOpenChange={(open) => { if (!open) setEditTarget(null); }}></EditPartnerDialog>
            <DeletePartnerDialog partner={deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}></DeletePartnerDialog>
        </div>
    )
}