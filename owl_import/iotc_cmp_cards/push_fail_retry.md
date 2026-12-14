# 数据表：推送失败重试记录(push_fail_retry)

- 物理表名：push_fail_retry
- 中文名：推送失败重试记录；英文名：Push Fail Retry
- 所属系统：物联网连接管理平台
- 用途：Record of a failed push that is subject to retry. Each row captures one push attempt target, its content, the latest push time, the current push state, and the retry count (retry_num, capped at 3).
- 源系统表注释：推送失败重试记录表
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date；push fail retry create date | dateTime |  | Creation timestamp of the record (source column push_fail_retry.create_date, DATETIME, not null). |
| create_user | 创建人 | create user；push fail retry create user | integer |  | User who created the record (source column push_fail_retry.create_user, BIGINT, not null). |
| cust_id | 客户id | cust id；push fail retry cust id | integer |  | Customer identifier associated with the push (source column push_fail_retry.cust_id, BIGINT, not null). |
| err_info | 失败原因 | err info；push fail retry err info | string |  | Failure reason text, truncated to 256 characters (source column push_fail_retry.err_info, VARCHAR(256), not null). |
| id | 主键 | id；push fail retry id | integer | 主键 | Primary key of the push_fail_retry record (source column push_fail_retry.id, BIGINT UNSIGNED, not null). |
| push_addr | 推送地址 | push addr；push fail retry push addr | string |  | Destination address to which the push is sent (source column push_fail_retry.push_addr, VARCHAR(256), not null). |
| push_content | 推送内容 | push content；push fail retry push content | string |  | Payload content of the push (source column push_fail_retry.push_content, VARCHAR(1024), not null). |
| push_state | 推送状态 | push state；push fail retry push state | string |  | Categorical push state code. Documented values: 1000 = pending push; 2000 = pushing; 3000 = push succeeded; 4000 = push failed. Source column push_fail_retry.push_state, VARCHAR(4), not null. |
| push_time | 最近一次推送时间 | push time；push fail retry push time | dateTime |  | Timestamp of the most recent push attempt (source column push_fail_retry.push_time, DATETIME, not null). |
| record_id | record表关联id | record id；push fail retry record id | string |  | Identifier of the record in the table indicated by record_type (source column push_fail_retry.record_id, VARCHAR(32), not null). |
| record_type | record表类型 | record type；push fail retry record type | integer |  | Categorical integer code identifying the type of the referenced record table. Documented value: 1 = sms_record; further values may be added in future. Source column push_fail_retry.record_type, INT, not null. |
| remark | 备注 | remark；push fail retry remark | string |  | Free-text remark for the record (source column push_fail_retry.remark, VARCHAR(255), not null). |
| retry_num | 推送重试次数 | retry num；push fail retry retry num | integer |  | Number of retries performed for this push; documented business rule: retry count does not exceed 3. Source column push_fail_retry.retry_num, INT, not null. |
| update_date | 更新时间 | update date；push fail retry update date | dateTime |  | Last update timestamp of the record (source column push_fail_retry.update_date, DATETIME, not null). |
| update_user | 更新人 | update user；push fail retry update user | integer |  | User who last updated the record (source column push_fail_retry.update_user, BIGINT, not null). |
