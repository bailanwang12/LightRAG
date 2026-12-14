# 数据表：eSIM操作记录表(esim_record)

- 物理表名：esim_record
- 中文名：eSIM操作记录表；英文名：Esim Record；eSIM Operation Record
- 所属系统：物联网连接管理平台
- 用途：Operation record for eSIM profile lifecycle events (download, enable/disable/delete, EID status sync). Each row captures one request/response transaction identified by record_id.
- 源系统表注释：esim操作记录表
- 主键：record_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| CREATE_DATE | 创建时间 | CREATE DATE；creation date | dateTime |  | Timestamp when the record was created. |
| CREATE_STAFF | 创建人 | CREATE STAFF；created by staff | integer |  | Identifier of the staff member who created the record. |
| UPDATE_DATE | 更新时间 | UPDATE DATE；update date | dateTime |  | Timestamp when the record was last updated. |
| UPDATE_STAFF | 更新人 | UPDATE STAFF；updated by staff | integer |  | Identifier of the staff member who last updated the record. |
| async_req_content | 异步请求报文 | async req content；async request content | string |  | Asynchronous request message payload initiated by the eSIM platform. |
| callback_result | 回调客户结果 | callback result | string |  | Result returned to the client via callback. |
| callback_url | 推送地址 | callback url；callback URL | string |  | Push/callback address for notifying the client; URL-encoded. |
| e_id | eSIM卡标识 | e id；eSIM identifier (EID) | string |  | eSIM card identifier (EID). |
| iccid | 卡ICCID | iccid；card ICCID | string |  | ICCID of the eSIM card involved in the operation. |
| imei | 设备IMEI | imei；device IMEI | string |  | IMEI of the device associated with the operation. |
| oper_result | 操作结果 | oper result；operation result | string |  | Outcome of the eSIM operation. |
| record_id | 记录ID | record id | integer | 主键 | Primary key. Unique identifier of an eSIM operation record. |
| remark | 记录备注 | remark | string |  | Free-text remark for the record. |
| req_type | 请求类型 | req type；request type | integer |  | Categorical integer encoding the request type: 0 = Profile download request; 1 = Profile enable/disable/delete request; 2 = EID status sync notification. 源系统注释：请求类型 0 Profile下载操作请求 1 Profile启用/禁用/删除操作请求 2 EID状态同步通知 |
| seed_status | 种子号状态 | seed status | string |  | Seed number status: '0' = not a seed number; '1' = seed number. 源系统注释：种子号状态: 0 非种子号; 1 种子号 |
| sequence_num | 交易流水号 | sequence num；sequence number | string |  | Transaction serial number uniquely identifying a transaction order; rows belonging to the same transaction share this value (globally unique). |
| sync_req_content | 同步请求报文 | sync req content；sync request content | string |  | Synchronous request message payload initiated by the CMP. |
| sync_result_code | 同步响应状态码 | sync result code | string |  | Response status code of the synchronous request. |
| sync_result_data | 同步响应内容 | sync result data | string |  | Response content of the synchronous request. |
| sync_result_desc | 同步响应状态描述 | sync result desc；sync result description | string |  | Response status description of the synchronous request. |
| sync_time | 最后同步时间 | sync time；last sync time | time |  | Time of the last synchronization. |
| task_id | 任务ID | task id | string |  | Task identifier used for Profile operation result notification or querying. |
