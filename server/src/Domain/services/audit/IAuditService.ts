import AuditLog from "../../models/AuditLog";

export interface IAuditService {

    getLogs(): Promise<AuditLog[]>;
}