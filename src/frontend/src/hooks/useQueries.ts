import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Department, IssueType, Status } from "../backend.d";
import { useActor } from "./useActor";

export function useEmployeesList() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["employees"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEmployeesList();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTodayAttendance(empCode: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["todayAttendance", empCode],
    queryFn: async () => {
      if (!actor || !empCode) return null;
      try {
        return await actor.getTodayAttendance(empCode);
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!empCode,
    refetchInterval: 30000,
  });
}

export function useMyAttendances(empCode: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myAttendances", empCode],
    queryFn: async () => {
      if (!actor || !empCode) return [];
      return actor.getMyAttendances(empCode);
    },
    enabled: !!actor && !isFetching && !!empCode,
  });
}

export function useAllTickets() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["allTickets"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTickets(null);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyTickets(empCode: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["myTickets", empCode],
    queryFn: async () => {
      if (!actor || !empCode) return [];
      return actor.getTickets(empCode);
    },
    enabled: !!actor && !isFetching && !!empCode,
  });
}

export function useFilterAttendanceByDate(
  empCode: string,
  startDate: bigint,
  endDate: bigint,
  enabled: boolean,
) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: [
      "filteredAttendance",
      empCode,
      startDate.toString(),
      endDate.toString(),
    ],
    queryFn: async () => {
      if (!actor) return [];
      return actor.filterAttendanceByDate(empCode, startDate, endDate);
    },
    enabled: !!actor && !isFetching && enabled,
  });
}

export function usePunchIn() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (empCode: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.punchIn(empCode);
    },
    onSuccess: (_, empCode) => {
      qc.invalidateQueries({ queryKey: ["todayAttendance", empCode] });
      qc.invalidateQueries({ queryKey: ["myAttendances", empCode] });
    },
  });
}

export function usePunchOut() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (empCode: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.punchOut(empCode);
    },
    onSuccess: (_, empCode) => {
      qc.invalidateQueries({ queryKey: ["todayAttendance", empCode] });
      qc.invalidateQueries({ queryKey: ["myAttendances", empCode] });
    },
  });
}

export function useSubmitTicket() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      empCode,
      empName,
      issueType,
      description,
    }: {
      empCode: string;
      empName: string;
      issueType: IssueType;
      description: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitTicket(empCode, empName, issueType, description);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myTickets"] });
      qc.invalidateQueries({ queryKey: ["allTickets"] });
    },
  });
}

export function useReplyTicket() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      ticketId,
      reply,
    }: { ticketId: string; reply: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.replyTicket(ticketId, reply);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allTickets"] });
      qc.invalidateQueries({ queryKey: ["myTickets"] });
    },
  });
}

export function useAddEmployee() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      name,
      department,
      empCode,
    }: { name: string; department: Department; empCode: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addEmployee(name, department, empCode);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employees"] });
    },
  });
}

export function useToggleEmployeeStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      empCode,
      status,
    }: { empCode: string; status: Status }) => {
      if (!actor) throw new Error("Not connected");
      return actor.toggleEmployeeStatus(empCode, status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employees"] });
    },
  });
}

export function useResetPassword() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      empCode,
      newPassword,
    }: { empCode: string; newPassword: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.resetPassword(empCode, newPassword);
    },
  });
}

export function useEditEmployee() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      empCode,
      name,
      department,
      status,
    }: {
      empCode: string;
      name: string | null;
      department: Department | null;
      status: Status | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.editEmployee(empCode, name, department, status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["employees"] });
    },
  });
}
