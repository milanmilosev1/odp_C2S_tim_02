import CreateAuditLogDto from "../../DTOs/auditLog/CreateAuditLogDto";
import AuditLog from "../../models/AuditLog";

export default interface IAuditLogRepository {
    create(log: CreateAuditLogDto): Promise<AuditLog>;
    findById(id: number): Promise<AuditLog>;
    findAll(): Promise<AuditLog[]>;
    delete(id: number): Promise<boolean>;
}