import AuditLog from "../../models/AuditLog";

export default interface IAuditLogQueries {
    findById(id: number): Promise<AuditLog>;
    findAll(): Promise<AuditLog[]>;
    findPage(limit: number, offset: number): Promise<AuditLog[]>;
    countAll(): Promise<number>;
}