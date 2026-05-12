import AuditLog from "../../models/AuditLog";

export interface AuditLogPage {
    logs: AuditLog[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export default interface IAuditLogService {
    getAll(page?: number, pageSize?: number): Promise<AuditLogPage>;
}