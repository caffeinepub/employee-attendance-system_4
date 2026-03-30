import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Building2, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useDepartments } from "../../hooks/useDepartments";

export function AdminDepartments() {
  const { departments, addDepartment, editDepartment, deleteDepartment } =
    useDepartments();

  const [addOpen, setAddOpen] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [saving, setSaving] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [editLabel, setEditLabel] = useState("");

  const [deleteValue, setDeleteValue] = useState<string | null>(null);

  const handleAdd = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!newLabel.trim()) {
      toast.error("Department name cannot be empty.");
      return;
    }
    setSaving(true);
    const ok = addDepartment(newLabel);
    setSaving(false);
    if (ok) {
      toast.success(`Department "${newLabel.trim()}" added!`);
      setAddOpen(false);
      setNewLabel("");
    } else {
      toast.error("A department with that name already exists.");
    }
  };

  const openEdit = (value: string, label: string) => {
    setEditValue(value);
    setEditLabel(label);
    setEditOpen(true);
  };

  const handleEdit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!editLabel.trim()) {
      toast.error("Department name cannot be empty.");
      return;
    }
    editDepartment(editValue, editLabel);
    toast.success("Department updated!");
    setEditOpen(false);
  };

  const handleDelete = (value: string) => {
    deleteDepartment(value);
    toast.success("Department deleted.");
    setDeleteValue(null);
  };

  return (
    <div className="p-4 md:p-6 space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Departments</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              Manage all departments in the organisation
            </p>
          </div>
          <Button className="gap-2" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add Department
          </Button>
        </div>
      </motion.div>

      {/* Add dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Department</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Department Name</Label>
              <Input
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="e.g. Legal"
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <Loader2 size={14} className="animate-spin mr-2" />
                ) : null}
                Save Department
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Department</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Department Name</Label>
              <Input
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteValue}
        onOpenChange={(open) => !open && setDeleteValue(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Department?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This will permanently remove the department. Employees already
            assigned to it will retain their department label.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteValue(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteValue && handleDelete(deleteValue)}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <Card className="shadow-card">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Department Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {departments.map((dept, idx) => (
                    <TableRow
                      key={dept.value}
                      className={idx % 2 === 0 ? "" : "bg-muted/30"}
                    >
                      <TableCell className="font-medium flex items-center gap-2">
                        <Building2
                          size={14}
                          className="text-muted-foreground"
                        />
                        {dept.label}
                      </TableCell>
                      <TableCell>
                        {dept.isDefault ? (
                          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                            Default
                          </Badge>
                        ) : (
                          <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                            Custom
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1 text-xs h-7"
                            onClick={() => openEdit(dept.value, dept.label)}
                          >
                            <Pencil size={12} /> Edit
                          </Button>
                          {!dept.isDefault && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1 text-xs h-7 text-destructive hover:bg-destructive/10"
                              onClick={() => setDeleteValue(dept.value)}
                            >
                              <Trash2 size={12} /> Delete
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
