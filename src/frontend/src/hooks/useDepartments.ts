import { useCallback, useState } from "react";

export interface DepartmentOption {
  value: string;
  label: string;
  isDefault: boolean;
}

const STORAGE_KEY = "attend_ease_departments";

export const DEFAULT_DEPARTMENTS: DepartmentOption[] = [
  { value: "designing", label: "Designing", isDefault: true },
  { value: "hr", label: "HR", isDefault: true },
  { value: "socialMedia", label: "Social Media", isDefault: true },
  { value: "accounts", label: "Accounts", isDefault: true },
  { value: "marketing", label: "Marketing", isDefault: true },
  { value: "operations", label: "Operations", isDefault: true },
  { value: "it", label: "IT", isDefault: true },
  { value: "ecommerce", label: "E-commerce", isDefault: true },
  { value: "trading", label: "Trading", isDefault: true },
  { value: "production", label: "Production", isDefault: true },
  { value: "pantry", label: "Pantry", isDefault: true },
  { value: "customerSupport", label: "Customer Support", isDefault: true },
];

function loadDepartments(): DepartmentOption[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DEPARTMENTS;
    const custom: DepartmentOption[] = JSON.parse(raw);
    // Merge: keep all defaults + any custom ones not already in defaults
    const defaultValues = new Set(DEFAULT_DEPARTMENTS.map((d) => d.value));
    const extras = custom.filter((c) => !defaultValues.has(c.value));
    return [...DEFAULT_DEPARTMENTS, ...extras];
  } catch {
    return DEFAULT_DEPARTMENTS;
  }
}

function saveDepartments(departments: DepartmentOption[]) {
  // Only persist custom departments
  const custom = departments.filter((d) => !d.isDefault);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
}

export function useDepartments() {
  const [departments, setDepartments] = useState<DepartmentOption[]>(() =>
    loadDepartments(),
  );

  const addDepartment = useCallback((label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return false;
    const value = trimmed.toLowerCase().replace(/\s+/g, "_");
    setDepartments((prev) => {
      if (
        prev.some(
          (d) =>
            d.value === value ||
            d.label.toLowerCase() === trimmed.toLowerCase(),
        )
      ) {
        return prev;
      }
      const newDept: DepartmentOption = {
        value,
        label: trimmed,
        isDefault: false,
      };
      const updated = [...prev, newDept];
      saveDepartments(updated);
      return updated;
    });
    return true;
  }, []);

  const editDepartment = useCallback((value: string, newLabel: string) => {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    setDepartments((prev) => {
      const updated = prev.map((d) =>
        d.value === value ? { ...d, label: trimmed } : d,
      );
      saveDepartments(updated);
      return updated;
    });
  }, []);

  const deleteDepartment = useCallback((value: string) => {
    setDepartments((prev) => {
      const updated = prev.filter((d) => d.value !== value);
      saveDepartments(updated);
      return updated;
    });
  }, []);

  return { departments, addDepartment, editDepartment, deleteDepartment };
}

// Singleton for non-hook contexts
export function getDepartmentLabel(value: string): string {
  const all = loadDepartments();
  return all.find((d) => d.value === value)?.label ?? value;
}
