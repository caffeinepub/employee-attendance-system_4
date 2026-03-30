import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Attendance {
    status: Status__1;
    date: Time;
    punchOut?: Time;
    workingHours?: bigint;
    punchIn?: Time;
    empCode: string;
}
export interface Ticket {
    status: Status__2;
    issueType: IssueType;
    adminReply?: string;
    description: string;
    ticketId: string;
    empCode: string;
    empName: string;
}
export interface UserProfile {
    name: string;
    role: string;
    empCode: string;
    department: string;
}
export enum Department {
    hr = "hr",
    it = "it",
    production = "production",
    customerSupport = "customerSupport",
    designing = "designing",
    marketing = "marketing",
    trading = "trading",
    accounts = "accounts",
    operations = "operations",
    socialMedia = "socialMedia",
    pantry = "pantry",
    ecommerce = "ecommerce"
}
export enum IssueType {
    other = "other",
    appError = "appError",
    loginIssue = "loginIssue",
    attendanceIssue = "attendanceIssue"
}
export enum Status {
    active = "active",
    disabled = "disabled"
}
export enum Status__1 {
    present = "present",
    absent = "absent"
}
export enum Status__2 {
    resolved = "resolved",
    closed = "closed",
    open = "open"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addEmployee(name: string, department: Department, empCode: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    editEmployee(empCode: string, name: string | null, department: Department | null, status: Status | null): Promise<void>;
    filterAttendanceByDate(empCode: string, startDate: Time, endDate: Time): Promise<Array<Attendance>>;
    filterByDepartment(department: Department): Promise<Array<{
        status: bigint;
        name: string;
        empCode: string;
        department: string;
    }>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEmployeesList(): Promise<Array<{
        status: bigint;
        name: string;
        empCode: string;
        department: string;
    }>>;
    getMyAttendances(empCode: string): Promise<Array<{
        status: Status__1;
        date: Time;
        punchOut?: Time;
        workingHours?: bigint;
        punchIn?: Time;
        empCode: string;
    }>>;
    getTickets(empCode: string | null): Promise<Array<Ticket>>;
    getTodayAttendance(empCode: string): Promise<{
        status: Status__1;
        date: Time;
        punchOut?: Time;
        workingHours?: bigint;
        punchIn?: Time;
        empCode: string;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    punchIn(empCode: string): Promise<void>;
    punchOut(empCode: string): Promise<void>;
    replyTicket(ticketId: string, adminReply: string): Promise<void>;
    resetPassword(empCode: string, newPassword: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitTicket(empCode: string, empName: string, issueType: IssueType, description: string): Promise<string>;
    toggleEmployeeStatus(empCode: string, status: Status): Promise<void>;
}
