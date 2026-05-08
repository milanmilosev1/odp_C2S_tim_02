import AuditLog from "../../Domain/models/AuditLog";
import  {IAuditService} from "../../Domain/services/audit/IAuditService";
import IAuditQueries from "../../Domain/repositories/auditLog/IAuditLogQueries";

export default class AuditService implements IAuditService {

    public constructor(
        private readonly auditQueries: IAuditQueries
    ) {}

    async getLogs(): Promise<AuditLog[]> {
        return await this.auditQueries.findAll();
    }
}