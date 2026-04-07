export default class CreateAuditLogDto {
  constructor(
    public userId: number | null = null,
    public action: string = "",
    public entity: string | null = null,
    public entityId: number | null = null,
    public details: JSON | null = null,
    public ipAddress: string | null = null
  ) {}
}