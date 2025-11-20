import { useState, useRef } from "react";
import { useStore } from "../store/useStore";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Plus, Search, Edit, Trash2, Download, Mail, Eye, X } from "lucide-react";
import { formatCurrency, formatDate } from "../lib/utils";
import type { Invoice, InvoiceItem } from "../types";
import { useToast } from "../hooks/use-toast";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export function Invoices() {
  const { invoices, clients, addInvoice, updateInvoice, deleteInvoice, getClientById, settings } = useStore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const invoiceRef = useRef<HTMLDivElement>(null);

  const filteredInvoices = invoices.filter((invoice) => {
    const client = getClientById(invoice.clientId);
    const matchesSearch = 
      invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client?.name.toLowerCase().includes(searchQuery.toLowerCase()) || false;
    const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const items: InvoiceItem[] = [];
    const itemCount = parseInt(formData.get("itemCount") as string) || 0;
    
    for (let i = 0; i < itemCount; i++) {
      const description = formData.get(`item-${i}-description`) as string;
      const quantity = parseFloat(formData.get(`item-${i}-quantity`) as string) || 0;
      const rate = parseFloat(formData.get(`item-${i}-rate`) as string) || 0;
      const amount = quantity * rate;
      
      if (description) {
        items.push({
          id: `${Date.now()}-${i}`,
          description,
          quantity,
          rate,
          amount,
        });
      }
    }

    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const taxRate = parseFloat(formData.get("taxRate") as string) || settings.defaultTaxRate;
    const tax = subtotal * (taxRate / 100);
    const discount = parseFloat(formData.get("discount") as string) || 0;
    const total = subtotal + tax - discount;

    const invoiceData = {
      clientId: formData.get("clientId") as string,
      items,
      subtotal,
      tax,
      discount,
      total,
      date: formData.get("date") as string,
      dueDate: formData.get("dueDate") as string,
      status: (formData.get("status") as Invoice["status"]) || "draft",
      notes: formData.get("notes") as string || "",
    };

    if (editingInvoice) {
      updateInvoice(editingInvoice.id, invoiceData);
      toast({
        title: "Invoice updated",
        description: "Invoice has been updated successfully.",
      });
    } else {
      addInvoice(invoiceData);
      toast({
        title: "Invoice created",
        description: "New invoice has been created successfully.",
      });
    }

    setIsDialogOpen(false);
    setEditingInvoice(null);
  };

  const handleEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this invoice?")) {
      deleteInvoice(id);
      toast({
        title: "Invoice deleted",
        description: "Invoice has been deleted successfully.",
      });
    }
  };

  const handlePreview = (invoice: Invoice) => {
    setPreviewInvoice(invoice);
    setIsPreviewOpen(true);
  };

  const handleDownloadPDF = async (invoice: Invoice) => {
    if (!invoiceRef.current) return;
    
    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
      });
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0;
      
      pdf.addImage(imgData, "PNG", imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`invoice-${invoice.invoiceNumber}.pdf`);
      
      toast({
        title: "PDF downloaded",
        description: "Invoice PDF has been downloaded successfully.",
      });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        title: "Error",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSendEmail = (invoice: Invoice) => {
    const client = getClientById(invoice.clientId);
    if (!client) return;
    
    const subject = encodeURIComponent(`Invoice ${invoice.invoiceNumber}`);
    const body = encodeURIComponent(
      `Dear ${client.name},\n\nPlease find attached invoice ${invoice.invoiceNumber} for ${formatCurrency(invoice.total, settings.currency)}.\n\nThank you!`
    );
    window.location.href = `mailto:${client.email}?subject=${subject}&body=${body}`;
  };

  const getStatusColor = (status: Invoice["status"]) => {
    switch (status) {
      case "paid":
        return "default";
      case "sent":
        return "secondary";
      case "overdue":
        return "destructive";
      case "draft":
        return "outline";
    }
  };

  const InvoiceForm = ({ invoice }: { invoice: Invoice | null }) => {
    const [items, setItems] = useState<InvoiceItem[]>(
      invoice?.items || [{ id: "1", description: "", quantity: 1, rate: 0, amount: 0 }]
    );

    const addItem = () => {
      setItems([...items, { id: `${Date.now()}`, description: "", quantity: 1, rate: 0, amount: 0 }]);
    };

    const removeItem = (id: string) => {
      setItems(items.filter((item) => item.id !== id));
    };

    const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
      setItems(
        items.map((item) => {
          if (item.id === id) {
            const updated = { ...item, [field]: value };
            if (field === "quantity" || field === "rate") {
              updated.amount = updated.quantity * updated.rate;
            }
            return updated;
          }
          return item;
        })
      );
    };

    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const taxRate = invoice ? (invoice.tax / invoice.subtotal) * 100 : settings.defaultTaxRate;
    const tax = subtotal * (taxRate / 100);
    const discount = invoice?.discount || 0;
    const total = subtotal + tax - discount;

    return (
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="clientId">Client *</Label>
              <Select name="clientId" defaultValue={invoice?.clientId || ""} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <Select name="status" defaultValue={invoice?.status || "draft"}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="date">Invoice Date *</Label>
              <Input
                id="date"
                name="date"
                type="date"
                defaultValue={invoice?.date ? invoice.date.split("T")[0] : new Date().toISOString().split("T")[0]}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dueDate">Due Date *</Label>
              <Input
                id="dueDate"
                name="dueDate"
                type="date"
                defaultValue={invoice?.dueDate ? invoice.dueDate.split("T")[0] : new Date().toISOString().split("T")[0]}
                required
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Line Items</Label>
              <Button type="button" variant="outline" size="sm" onClick={addItem}>
                <Plus className="h-4 w-4 mr-1" />
                Add Item
              </Button>
            </div>
            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-5">
                    <Input
                      placeholder="Description"
                      value={item.description}
                      onChange={(e) => updateItem(item.id, "description", e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      type="number"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) => updateItem(item.id, "quantity", parseFloat(e.target.value) || 0)}
                      step="0.01"
                      required
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      type="number"
                      placeholder="Rate"
                      value={item.rate}
                      onChange={(e) => updateItem(item.id, "rate", parseFloat(e.target.value) || 0)}
                      step="0.01"
                      required
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      type="number"
                      placeholder="Amount"
                      value={item.amount.toFixed(2)}
                      readOnly
                      className="bg-muted"
                    />
                  </div>
                  <div className="col-span-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(item.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <input type="hidden" name="itemCount" value={items.length} />
            {items.map((item, idx) => (
              <div key={item.id}>
                <input type="hidden" name={`item-${idx}-description`} value={item.description} />
                <input type="hidden" name={`item-${idx}-quantity`} value={item.quantity} />
                <input type="hidden" name={`item-${idx}-rate`} value={item.rate} />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="taxRate">Tax Rate (%)</Label>
              <Input
                id="taxRate"
                name="taxRate"
                type="number"
                step="0.01"
                defaultValue={taxRate}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="discount">Discount</Label>
              <Input
                id="discount"
                name="discount"
                type="number"
                step="0.01"
                defaultValue={invoice?.discount || 0}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              defaultValue={invoice?.notes || ""}
              rows={3}
            />
          </div>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal:</span>
              <span>{formatCurrency(subtotal, settings.currency)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Tax:</span>
              <span>{formatCurrency(tax, settings.currency)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Discount:</span>
              <span>{formatCurrency(-discount, settings.currency)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>Total:</span>
              <span>{formatCurrency(total, settings.currency)}</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setIsDialogOpen(false);
              setEditingInvoice(null);
            }}
          >
            Cancel
          </Button>
          <Button type="submit">{invoice ? "Update" : "Create"}</Button>
        </DialogFooter>
      </form>
    );
  };

  const InvoicePreview = ({ invoice }: { invoice: Invoice }) => {
    const client = getClientById(invoice.clientId);
    
    return (
      <div ref={invoiceRef} className="bg-white p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">{settings.businessName}</h1>
              <p className="text-gray-600">{settings.businessAddress}</p>
              <p className="text-gray-600">{settings.businessEmail}</p>
              <p className="text-gray-600">{settings.businessPhone}</p>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold mb-2">INVOICE</h2>
              <p className="text-gray-600">Invoice #: {invoice.invoiceNumber}</p>
              <p className="text-gray-600">Date: {formatDate(invoice.date)}</p>
              <p className="text-gray-600">Due: {formatDate(invoice.dueDate)}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold mb-2">Bill To:</h3>
              <p className="text-gray-700">{client?.name}</p>
              {client?.company && <p className="text-gray-700">{client.company}</p>}
              <p className="text-gray-700">{client?.address}</p>
              <p className="text-gray-700">{client?.email}</p>
            </div>
          </div>
        </div>

        <table className="w-full mb-8">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2">Description</th>
              <th className="text-right py-2">Quantity</th>
              <th className="text-right py-2">Rate</th>
              <th className="text-right py-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id} className="border-b">
                <td className="py-2">{item.description}</td>
                <td className="text-right py-2">{item.quantity}</td>
                <td className="text-right py-2">{formatCurrency(item.rate, settings.currency)}</td>
                <td className="text-right py-2">{formatCurrency(item.amount, settings.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mb-8">
          <div className="w-64 space-y-2">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatCurrency(invoice.subtotal, settings.currency)}</span>
            </div>
            {invoice.tax > 0 && (
              <div className="flex justify-between">
                <span>Tax:</span>
                <span>{formatCurrency(invoice.tax, settings.currency)}</span>
              </div>
            )}
            {invoice.discount > 0 && (
              <div className="flex justify-between">
                <span>Discount:</span>
                <span>-{formatCurrency(invoice.discount, settings.currency)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>Total:</span>
              <span>{formatCurrency(invoice.total, settings.currency)}</span>
            </div>
          </div>
        </div>

        {invoice.notes && (
          <div className="mb-8">
            <h3 className="font-semibold mb-2">Notes:</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{invoice.notes}</p>
          </div>
        )}

        <div className="text-center text-gray-500 text-sm mt-8">
          <p>Payment Terms: {settings.paymentTerms}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
          <p className="text-muted-foreground">Create and manage your invoices</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingInvoice(null)}>
              <Plus className="mr-2 h-4 w-4" />
              New Invoice
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingInvoice ? "Edit Invoice" : "Create New Invoice"}</DialogTitle>
              <DialogDescription>
                {editingInvoice ? "Update invoice details" : "Create a new invoice for your client"}
              </DialogDescription>
            </DialogHeader>
            <InvoiceForm invoice={editingInvoice} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search invoices..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="sent">Sent</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Invoices List */}
      <div className="grid gap-4">
        {filteredInvoices.length > 0 ? (
          filteredInvoices.map((invoice) => {
            const client = getClientById(invoice.clientId);
            
            return (
              <Card key={invoice.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{invoice.invoiceNumber}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {client?.name} • {formatDate(invoice.date)} • Due: {formatDate(invoice.dueDate)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handlePreview(invoice)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDownloadPDF(invoice)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleSendEmail(invoice)}
                      >
                        <Mail className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(invoice)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(invoice.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={getStatusColor(invoice.status)}>
                      {invoice.status}
                    </Badge>
                    <span className="text-2xl font-bold">
                      {formatCurrency(invoice.total, settings.currency)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {invoice.items.length} item{invoice.items.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No invoices found. Create your first invoice!</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Invoice Preview</DialogTitle>
            <DialogDescription>Preview your invoice before downloading</DialogDescription>
          </DialogHeader>
          {previewInvoice && (
            <div>
              <InvoicePreview invoice={previewInvoice} />
              <div className="flex justify-end gap-2 mt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsPreviewOpen(false)}
                >
                  Close
                </Button>
                <Button
                  onClick={() => previewInvoice && handleDownloadPDF(previewInvoice)}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

