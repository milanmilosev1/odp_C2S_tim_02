import CreateAuditLogDto from "../../DTOs/auditLog/CreateAuditLogDto";
import AuditLog from "../../models/AuditLog";

export default interface IAuditLogCommands {
    create(log: CreateAuditLogDto): Promise<AuditLog>;
    delete(id: number): Promise<boolean>;
}