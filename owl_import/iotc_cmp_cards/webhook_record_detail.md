# 数据表：webhook处理明细表(webhook_record_detail)

- 物理表名：webhook_record_detail
- 中文名：webhook处理明细表；英文名：Webhook Record Detail
- 所属系统：物联网连接管理平台
- 用途：Detail record of a single webhook handling attempt (webhook处理明细表). Each row captures the processing outcome of one webhook record for a given handler/system, including status, provider handler index, and processing message.
- 主键：detail_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_staff | 创建人 | create staff | integer |  | Identifier of the staff member who created the record (create_staff, BIGINT). |
| create_time | 创建时间 | create time | dateTime |  | Creation timestamp (create_time, DATETIME). |
| detail_id | 主键 | detail id | integer | 主键 | Primary key of the webhook record detail (detail_id, BIGINT UNSIGNED). Uniquely identifies a single handling detail row. |
| handler_index | 供应商处理索引 | handler index | string |  | Provider-side handling index (handler_index, VARCHAR(128)); the identifier returned by the downstream provider for this handling attempt. |
| message | 处理信息 | message | string |  | Processing message / result description (message, TEXT). |
| record_id | record表主键 | record id | integer |  | Reference to the parent webhook record (record_id, BIGINT UNSIGNED); corresponds to webhook_record.id. Modeled as a data property because no FK constraint is declared in the source schema. |
| remark | 备注 | remark | string |  | Free-text remark (remark, VARCHAR(255)). |
| remark1 | 备注1 | remark1 | string |  | Reserved free-text remark field (remark1, VARCHAR(255)); reserved for future use (预留字段). |
| status_cd | 状态 | status cd；status code | string |  | Processing status code (status_cd, VARCHAR(128)). Categorical encoding: '0' = not processed (未处理), '1' = processing (处理中), '2' = success (成功), '3' = failed (失败). 源系统注释：状态0-未处理,1-处理中,2-成功,3-失败 |
| system_code | 所属系统 | system code | string |  | Code of the owning system (system_code, VARCHAR(32)). Identifies which system the webhook record belongs to. |
| update_staff | 更新人 | update staff | integer |  | Identifier of the staff member who last updated the record (update_staff, BIGINT). |
| update_time | 更新时间 | update time | dateTime |  | Last update timestamp (update_time, DATETIME). |
