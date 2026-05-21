import IAuditLogService, { AuditLogPage } from "../../Domain/services/audit/IAuditService";
import IAuditLogQueries from "../../Domain/repositories/auditLog/IAuditLogQueries";

export default class AuditLogService implements IAuditLogService {
    public constructor(
        private readonly auditLogQueries: IAuditLogQueries
    ) {}

    async getAll(page: number = 1, pageSize: number = 20): Promise<AuditLogPage> {
        const safePage = this.normalizePage(page);
        const safePageSize = this.normalizePageSize(pageSize);

        const offset = (safePage - 1) * safePageSize;

        const [logs, total] = await Promise.all([
            this.auditLogQueries.findPage(safePageSize, offset),
            this.auditLogQueries.countAll()
        ]);

        return {
            logs,
            total,
            page: safePage,
            pageSize: safePageSize,
            totalPages: this.calculateTotalPages(total, safePageSize)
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
}