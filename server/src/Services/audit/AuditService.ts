import AuditLog from "../../Domain/models/AuditLog";
import IAuditLogService, { AuditLogPage } from "../../Domain/services/audit/IAuditService";
import IAuditLogQueries from "../../Domain/repositories/auditLog/IAuditLogQueries";

export default class AuditLogService implements IAuditLogService {
    public constructor(
        private readonly auditLogQueries: IAuditLogQueries
    ) {}

    async getAll(page: number = 1, pageSize: number = 20): Promise<AuditLogPage> {
        const safePage = this.normalizePage(page);
        const safePageSize = this.normalizePageSize(pageSize);

        const logs = await this.auditLogQueries.findAll();

        const total = logs.length;
        const totalPages = this.calculateTotalPages(total, safePageSize);
        const paginatedLogs = this.paginate(logs, safePage, safePageSize);

        return {
            logs: paginatedLogs,
            total,
            page: safePage,
            pageSize: safePageSize,
            totalPages
        };
    }

    private normalizePage(page: number): number {
        if (!Number.isInteger(page) || page < 1) {
            return 1;
        }

        return page;
    }

    private normalizePageSize(pageSize: number): number {
        if (!Number.isInteger(pageSize) || pageSize < 1) {
            return 20;
        }

        if (pageSize > 100) {
            return 100;
        }

        return pageSize;
    }

    private calculateTotalPages(total: number, pageSize: number): number {
        return Math.ceil(total / pageSize);
    }

    private paginate(logs: AuditLog[], page: number, pageSize: number): AuditLog[] {
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;

        return logs.slice(startIndex, endIndex);
    }
}