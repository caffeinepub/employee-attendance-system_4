import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Key,
  Loader2,
  Plus,
  PlusCircle,
  Search,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Department, Status } from "../../backend.d";
import { useDepartments } from "../../hooks/useDepartments";
import {
  useAddEmployee,
  useEmployeesList,
  useResetPassword,
  useToggleEmployeeStatus,
} from "../../hooks/useQueries";

const ADD_NEW_SENTINEL = "__add_new__";

export function AdminEmployees() {
  const { data: employees, isLoading } = useEmployeesList();
  const addEmp = useAddEmployee();
  const toggleStatus = useToggleEmployeeStatus();
  const resetPwd = useResetPassword();
  const { departments, addDepartment } = useDepartments();

  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDept, setNewDept] = useState<string>(Department.designing);
  const [newCode, setNewCode] = useState("");

  // Inline "add new department" state
  const [addDeptOpen, setAddDeptOpen] = useState(false);
  const [newDeptLabel, setNewDeptLabel] = useState("");

  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmpCode, setResetEmpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const filtered = (employees ?? []).filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.empCode.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDeptChange = (val: string) => {
    if (val === ADD_NEW_SENTINEL) {
      setAddDeptOpen(true);
    } else {
      setNewDept(val);
    }
  };

  const handleSaveNewDept = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!newDeptLabel.trim()) {
      toast.error("Department name cannot be empty.");
      return;
    }
    const ok = addDepartment(newDeptLabel);
    if (ok) {
      const value = newDeptLabel.trim().toLowerCase().replace(/\s+/g, "_");
      setNewDept(value);
      toast.success(`Department "${newDeptLabel.trim()}" added!`);
    } else {
      toast.error("A department with that name already exists.");
    }
    setNewDeptLabel("");
    setAddDeptOpen(false);
  };

  const handleAdd = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!newName || !newCode) {
      toast.error("Please fill all fields.");
      return;
    }
    try {
      await addEmp.mutateAsync({
        name: newName,
        department: newDept as Department,
        empCode: newCode.toUpperCase(),
      });
      toast.success("Employee added!");
      setAddOpen(false);
      setNewName("");
      setNewCode("");
      setNewDept(Department.designing);
    } catch (e: unknown) {
      const err = e as { message?: string };
      toast.error(err?.message ?? "Failed to add employee.");
    }
  };

  const handleToggle = async (empCode: string, currentStatus: bigint) => {
    const newStatus =
      Number(currentStatus) === 0 ? Status.disabled : Status.active;
    try {
      await toggleStatus.mutateAsync({ empCode, status: newStatus });
      toast.success("Status updated!");
    } catch (e: unknown) {
      const err = e as { message?: string };
      toast.error(err?.message ?? "Failed to update status.");
    }
  };

  const openReset = (empCode: string) => {
    setResetEmpCode(empCode);
    setNewPassword("");
    setResetOpen(true);
  };

  const handleReset = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!newPassword) {
      toast.error("Enter a new password.");
      return;
    }
    try {
      await resetPwd.mutateAsync({ empCode: resetEmpCode, newPassword });
      toast.success("Password reset successfully!");
      setResetOpen(false);
    } catch (e: unknown) {
      const err = e as { message?: string };
      toast.error(err?.message ?? "Failed to reset password.");
    }
  };

  const deptLabel = (val: string) =>
    departments.find((d) => d.value === val)?.label ?? val;

  return (
    <div className="p-4 md:p-6 space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Employees</h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              Manage employee records
            </p>
          </div>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button data-ocid="employees.open_modal_button" className="gap-2">
                <Plus size={16} /> Add Employee
              </Button>
            </DialogTrigger>
            <DialogContent data-ocid="employees.dialog">
              <DialogHeader>
                <DialogTitle>Add New Employee</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAdd} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Full Name</Label>
                  <Input
                    data-ocid="employees.name.input"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. John Smith"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Employee Code</Label>
                  <Input
                    data-ocid="employees.code.input"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="e.g. EMP125"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Department</Label>
                  <Select value={newDept} onValueChange={handleDeptChange}>
                    <SelectTrigger data-ocid="employees.department.select">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((d) => (
                        <SelectItem key={d.value} value={d.value}>
                          {d.label}
                        </SelectItem>
                      ))}
                      <SelectItem
                        value={ADD_NEW_SENTINEL}
                        className="text-primary font-medium"
                      >
                        <span className="flex items-center gap-1.5">
                          <PlusCircle size={14} /> Add New Department
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAddOpen(false)}
                    data-ocid="employees.cancel_button"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    data-ocid="employees.submit_button"
                    disabled={addEmp.isPending}
                  >
                    {addEmp.isPending ? (
                      <Loader2 size={14} className="animate-spin mr-2" />
                    ) : null}
                    Add Employee
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </motion.div>

      {/* Inline Add New Department dialog */}
      <Dialog open={addDeptOpen} onOpenChange={setAddDeptOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Department</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveNewDept} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Department Name</Label>
              <Input
                value={newDeptLabel}
                onChange={(e) => setNewDeptLabel(e.target.value)}
                placeholder="e.g. Legal"
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddDeptOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save & Select</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reset password dialog */}
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent data-ocid="employees.reset_dialog">
          <DialogHeader>
            <DialogTitle>Reset Password — {resetEmpCode}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleReset} className="space-y-4">
            <div className="space-y-1.5">
              <Label>New Password</Label>
              <Input
                data-ocid="employees.new_password.input"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setResetOpen(false)}
                data-ocid="employees.reset_cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                data-ocid="employees.reset_confirm_button"
                disabled={resetPwd.isPending}
              >
                {resetPwd.isPending ? (
                  <Loader2 size={14} className="animate-spin mr-2" />
                ) : null}
                Reset Password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <div className="relative mb-4">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            data-ocid="employees.search.input"
            placeholder="Search by name or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Card className="shadow-card">
          <CardContent className="p-0">
            {isLoading ? (
              <div
                data-ocid="employees.loading_state"
                className="p-6 space-y-3"
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div
                data-ocid="employees.empty_state"
                className="py-12 text-center text-muted-foreground"
              >
                <Users size={36} className="mx-auto mb-3 opacity-40" />
                <p>No employees found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Name</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((emp, idx) => {
                      const isActive = Number(emp.status) === 0;
                      return (
                        <TableRow
                          key={emp.empCode}
                          data-ocid={`employees.item.${idx + 1}`}
                          className={idx % 2 === 0 ? "" : "bg-muted/30"}
                        >
                          <TableCell className="font-medium">
                            {emp.name}
                          </TableCell>
                          <TableCell className="font-mono text-sm">
                            {emp.empCode}
                          </TableCell>
                          <TableCell>{deptLabel(emp.department)}</TableCell>
                          <TableCell>
                            <Badge
                              className={
                                isActive
                                  ? "bg-green-100 text-green-800 border-green-200"
                                  : "bg-gray-100 text-gray-600 border-gray-200"
                              }
                            >
                              {isActive ? "Active" : "Disabled"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                data-ocid={`employees.toggle.${idx + 1}`}
                                onClick={() =>
                                  handleToggle(emp.empCode, emp.status)
                                }
                                className="gap-1 text-xs h-7"
                              >
                                {isActive ? (
                                  <UserX size={12} />
                                ) : (
                                  <UserCheck size={12} />
                                )}
                                {isActive ? "Disable" : "Enable"}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                data-ocid={`employees.reset_password.${idx + 1}`}
                                onClick={() => openReset(emp.empCode)}
                                className="gap-1 text-xs h-7"
                              >
                                <Key size={12} /> Reset
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
