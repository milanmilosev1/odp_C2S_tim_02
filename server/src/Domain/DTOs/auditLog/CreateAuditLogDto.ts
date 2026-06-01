import { JsonValue } from "../../types/JsonValue";

export default class CreateAuditLogDto {
  constructor(
    public userId: number,
    public action: string = "",
    public entity: string = '',
    public entityId: number = 0,
    public details: JsonValue = {},
    public ipAddress: string = ''
  ) {}
}
