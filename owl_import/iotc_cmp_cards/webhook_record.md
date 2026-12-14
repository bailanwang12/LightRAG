# 数据表：Webhook推送记录表(webhook_record)

- 物理表名：webhook_record
- 中文名：Webhook推送记录表；英文名：Webhook Record
- 所属系统：物联网连接管理平台
- 用途：A record of a webhook push event. Represents one outbound webhook notification for a business event (e.g. card status change) belonging to a source system, including the original payload, processing status, and retry information.
- 源系统表注释：webhook推送记录表
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| apn | APN | apn | string |  | Access Point Name (APN) associated with the event. |
| busi_date | 业务日期 | busi date；business date | dateTime |  | Business timestamp derived from the payload timestamp, converted to Beijing time. |
| busi_path | 业务请求路径 | busi path；business path | string |  | Business request path of the webhook event. |
| busi_type | 业务类型 | busi type；business type | integer |  | Business type of the webhook event. Integer-coded enumeration: 0 = card status change; other values to be extended. Consult source documentation for additional meanings. 源系统注释：业务类型，0-卡状态变更，其他枚举后续扩充 |
| create_staff | 创建人 | create staff | integer |  | Identifier of the staff member who created the record. |
| create_time | 创建时间 | create time | dateTime |  | Timestamp when the record was created. |
| cust_id | 终端客户标识 | cust id；customer id | string |  | Identifier of the end customer (terminal customer) associated with the event. |
| iccid | ICCID | iccid | string |  | ICCID of the SIM card associated with the event. |
| id | 主键ID | id；webhook record id | integer | 主键 | Auto-incrementing primary key of the webhook push record. |
| imsi | IMSI | imsi | string |  | IMSI of the SIM card associated with the event. |
| message | 操作结果描述 | message | string |  | Description of the operation result. |
| msisdn | MSISDN | msisdn | string |  | MSISDN (mobile subscriber number) associated with the event. |
| origin_msg | 原始报文 | origin msg；origin message | string |  | Original raw payload (message body) received for the webhook event. |
| remark | 备注 | remark | string |  | Free-text remark. |
| remark1 | 备注1 | remark1；remark 1 | string |  | Reserved free-text remark field 1. |
| remark2 | 备注2 | remark2；remark 2 | string |  | Reserved free-text remark field 2. |
| remark3 | 备注3 | remark3；remark 3 | string |  | Reserved free-text remark field 3. |
| remark4 | 备注4 | remark4；remark 4 | string |  | Reserved free-text remark field 4. |
| remark5 | 备注5 | remark5；remark 5 | string |  | Reserved free-text remark field 5. |
| retry | 重试次数 | retry | boolean |  | Retry indicator/count for the webhook delivery. Source column is TINYINT(4) UNSIGNED; mapped here to xsd:boolean per the deterministic direct mapping. |
| state_date | 工单处理时间 | state date | dateTime |  | Timestamp when the work order was processed. |
| status_cd | 处理状态 | status cd；status code | string |  | Processing status code: 0 = unprocessed, 1 = processing, 2 = success, 3 = failure. 源系统注释：状态0-未处理,1-处理中,2-成功,3-失败 |
| sync_flag | 同步状态 | sync flag | boolean |  | Synchronization status flag. Source column is TINYINT(4) with values 0 = not synchronized, 1 = synchronized successfully, 2 = synchronization failed; mapped here to xsd:boolean per the deterministic direct mapping. 源系统注释：同步状态，0-未同步，1-同步成功，2-同步失败 |
| system_code | 所属系统 | system code | string |  | Code of the source system that owns this webhook push record. |
| update_staff | 更新人 | update staff | integer |  | Identifier of the staff member who last updated the record. |
| update_time | 更新时间 | update time | dateTime |  | Timestamp when the record was last updated. |
