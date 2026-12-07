"use client"

import { useInvoiceStore } from "@/app/stores/invoice.store";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Command, CommandInput } from "@/components/ui/command";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ColumnDef, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { formatDate } from "date-fns";
import { CalendarIcon, ChevronDown, ChevronUp, CircleCheck, Pencil, Receipt, Search, Send, StickyNoteIcon, Trash, Undo2 } from "lucide-react";
import { getDisplayStatus, INVOICE_STATUS, InvoiceStatus, STATUS_CLASS, STATUS_LABEL } from "@/lib/invoice-status";
import { fmt } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { toast } from "sonner";

export default function ViewInvoices() {

    const invoices = useInvoiceStore((s) => s.invoices);
    const getInvoices = useInvoiceStore((s) => s.getInvoices);
    const deleteInvoice = useInvoiceStore((s) => s.deleteInvoice);
    const updateInvoiceStatus = useInvoiceStore((s) => s.updateInvoiceStatus);
    const isLoading = useInvoiceStore((s) => s.isLoading);

    // The invoice waiting for delete confirmation. One dialog for the whole table,
    // so Delete always removes the invoice that was clicked.
    const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

    const [globalFilter, setGlobalFilter] = useState("");
    const [issueRange, setIssueRange] = useState<DateRange | undefined>();
    const [dueRange, setDueRange] = useState<DateRange | undefined>();

    const filteredInvoices = useMemo(
        // The list holds raw database rows (snake_case), not mapped InvoiceData.
        () => (invoices as unknown as { issue_date?: string, due_date?: string }[])
            .filter((i) => inRange(i.issue_date, issueRange) && inRange(i.due_date, dueRange)) as unknown as typeof invoices,
        [invoices, issueRange, dueRange]
    );

    const router = useRouter();

    const handleDelete = async (invoiceId: number) => {
        const res = await deleteInvoice(invoiceId);

        if (res) {
            toast.success("Invoice deleted successfully");
            setDeleteTargetId(null);
        }
    }

    const handleStatus = async (invoiceId: number, status: InvoiceStatus) => {
        const res = await updateInvoiceStatus(invoiceId, status);

        if (res) {
            toast.success(`Invoice marked as ${STATUS_LABEL[status].toLowerCase()}`);
        }
    }

    const columns: ColumnDef<any>[] = [
        {
            id: "index",
            header: "No",
            cell: ({ row }) => row.index + 1
        },
        { accessorKey: "invoice_number", header: "Invoice Number" },
        { accessorKey: "partners.name", header: "Client Name" },
        { accessorKey: "partners.email", header: "Client Email" },
        {
            accessorKey: "total_amount",
            header: "Total Amount",
            cell: ({ row }) => {
                const original = row.original;
                return (
                    <p>{fmt(Number(original.total_amount) || 0, original.currency ?? undefined)}</p>
                )
            }
        },
        {
            accessorKey: "issue_date",
            header: "Issue Date",
            cell: ({ row }) => {
                const issueDate = row.original.issue_date;
                return (
                    <p>{formatDate(issueDate, "dd-MM-yyyy")}</p>
                )
            }
        },
        {
            accessorKey: "due_date",
            header: "Due Date",
            cell: ({ row }) => {
                const dueDate = row.original.due_date;
                return (
                    <p>{formatDate(dueDate, "dd-MM-yyyy")}</p>
                )
            }
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => {
                const status = getDisplayStatus(row.original.status, row.original.due_date);
                return (
                    <span className={`border-1 rounded-lg shadow-sm p-2 px-8 ${STATUS_CLASS[status]}`}>
                        {STATUS_LABEL[status]}
                    </span>
                )
            }
        },
        {
            id: "actions",
            header: "Actions",
            cell: ({ row }) => {
                const invoice = row.original;
                const stored = getDisplayStatus(invoice.status, null);
                return (
                    <>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline">
                                    Action <ChevronDown></ChevronDown>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuGroup>
                                    <DropdownMenuItem onClick={() => router.push(`./edit/${invoice.id}`)}>
                                        <Pencil />Edit Invoice
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator></DropdownMenuSeparator>
                                    {stored === INVOICE_STATUS.DRAFT && (
                                        <DropdownMenuItem onClick={() => handleStatus(invoice.id, INVOICE_STATUS.SENT)}>
                                            <Send />Mark as Sent
                                        </DropdownMenuItem>
                                    )}
                                    {stored !== INVOICE_STATUS.PAID && (
                                        <DropdownMenuItem onClick={() => handleStatus(invoice.id, INVOICE_STATUS.PAID)}>
                                            <CircleCheck />Mark as Paid
                                        </DropdownMenuItem>
                                    )}
                                    {stored === INVOICE_STATUS.PAID && (
                                        <DropdownMenuItem onClick={() => handleStatus(invoice.id, INVOICE_STATUS.SENT)}>
                                            <Undo2 />Mark as Unpaid
                                        </DropdownMenuItem>
                                    )}
                                    {stored === INVOICE_STATUS.SENT && (
                                        <DropdownMenuItem onClick={() => handleStatus(invoice.id, INVOICE_STATUS.DRAFT)}>
                                            <Undo2 />Back to Draft
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuSeparator></DropdownMenuSeparator>
                                    <DropdownMenuItem variant="destructive" onClick={() => setDeleteTargetId(invoice.id)}>
                                        <Trash />Delete Invoice
                                    </DropdownMenuItem>
                                </DropdownMenuGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </>

                )
            }
        }
    ]

    const table = useReactTable({
        data: filteredInvoices,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: 'includesString',
        state: {
            globalFilter,
        }
    });

    useEffect(() => {
        getInvoices();
    }, [getInvoices])

    return (
        <section className="p-6 h-screen flex flex-col">
            <Dialog open={deleteTargetId !== null} onOpenChange={(open) => { if (!open) setDeleteTargetId(null); }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Are you sure?</DialogTitle>
                    </DialogHeader>
                    <p>Doing this will delete the invoice permanently!</p>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="ghost">Cancel</Button>
                        </DialogClose>
                        <Button variant={"destructive"} disabled={isLoading} onClick={() => {
                            if (deleteTargetId !== null) handleDelete(deleteTargetId);
                        }}>{isLoading ? <Spinner></Spinner> : "Delete Invoice"}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <h1 className="text-2xl font-bold">View Invoices</h1>
            <div className="grid grid-cols-3 mt-5 gap-5">
                <div className="flex flex-col gap-2.5">
                    <p className="text-xs">Client Name</p>
                    <InputGroup className="bg-[var(--background)]">
                        <InputGroupAddon align={"inline-start"}><Search></Search></InputGroupAddon>
                        <InputGroupInput onChange={(e) => setGlobalFilter(e.currentTarget.value)}></InputGroupInput>
                    </InputGroup>
                </div>
                <DateRangeFilter label="Issue Date" range={issueRange} onChange={setIssueRange}></DateRangeFilter>
                <DateRangeFilter label="Due Date" range={dueRange} onChange={setDueRange}></DateRangeFilter>
            </div>
            <div className="w-full">
                <div className="bg-white border-1 rounded-xl mt-5">
                    <Table className="[&_th]:px-6 [&_th]:py-3 [&_th]:text-gray-500 [&_td]:font-medium [&_td]:px-6 [&_td]:py-3 [&_th]:text-center text-center">
                        <TableHeader>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>{headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                    </TableHead>
                                ))}

                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {
                                invoices.length > 0 ?
                                    table.getRowModel().rows.map((row) => (
                                        <TableRow key={row.id}>
                                            {row.getVisibleCells().map((cell) => (
                                                <TableCell key={cell.id}>
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    )) : <TableRow>
                                        <TableCell colSpan={columns.length}>
                                            <div className="flex flex-col items-center justify-center gap-5 p-5">
                                                <span className="p-2.5 rounded-xl border bg-gray-500/9"><StickyNoteIcon></StickyNoteIcon></span>
                                                <p className="font-bold">No invoices found</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                            }
                        </TableBody>
                    </Table>
                </div>
            </div>
        </section>
    );
}

// Dates in the database are plain "yyyy-MM-dd" strings, so comparing them as
// strings is exact and avoids timezone shifts.
const toDay = (d: Date) => formatDate(d, "yyyy-MM-dd");

function inRange(value: string | null | undefined, range: DateRange | undefined) {
    if (!range?.from) return true;
    if (!value) return false;
    const day = value.slice(0, 10);
    const from = toDay(range.from);
    // Only one day picked so far: match that day.
    const to = range.to ? toDay(range.to) : from;
    return day >= from && day <= to;
}

function DateRangeFilter({ label, range, onChange }: { label: string, range: DateRange | undefined, onChange: (range: DateRange | undefined) => void }) {
    const text = !range?.from
        ? "Any date"
        : !range.to || toDay(range.from) === toDay(range.to)
            ? formatDate(range.from, "dd-MM-yyyy")
            : `${formatDate(range.from, "dd-MM-yyyy")} – ${formatDate(range.to, "dd-MM-yyyy")}`;

    return (
        <div className="flex flex-col gap-2.5">
            <p className="text-xs">{label}</p>
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" className={`w-full justify-start ${range?.from ? "" : "text-muted-foreground"}`}>
                        <CalendarIcon></CalendarIcon>{text}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="PopoverContent">
                    <Calendar mode="range" selected={range} onSelect={onChange}></Calendar>
                    {range?.from && (
                        <Button variant="ghost" size="sm" className="w-full mt-2" onClick={() => onChange(undefined)}>
                            Clear
                        </Button>
                    )}
                </PopoverContent>
            </Popover>
        </div>
    );
}
