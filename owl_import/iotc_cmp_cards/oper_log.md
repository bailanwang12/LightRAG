# 数据表：操作日志表(oper_log)

- 物理表名：oper_log
- 中文名：操作日志表；英文名：Oper Log；Operation Log
- 所属系统：物联网连接管理平台
- 用途：Audit record of a user operation. Each row captures who performed which operation, when, from which client IP, with what result, and under which role. Source table comment: 操作日志表.
- 主键：oper_log_id
- 外键（本表引用其他表）：
  - oper_log.role_id = role.role_id（角色(role)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| client_ip | 客户端IP | client ip；client IP | string |  | Client IP address from which the operation originated (oper_log.client_ip, VARCHAR(64), not null). |
| oper_code | 操作编码 | oper code；operation code | string |  | Code identifying the performed operation (oper_log.oper_code, VARCHAR(64), not null). |
| oper_date | 操作时间 | oper date；operation timestamp | dateTime |  | Date and time the operation occurred (oper_log.oper_date, DATETIME, not null). |
| oper_detail | 附加信息 | oper detail；operation detail | string |  | Additional free-text information about the operation (oper_log.oper_detail, VARCHAR(512), not null). |
| oper_log_id | 操作日志ID | oper log id；operation log ID | integer | 主键 | Primary key of the operation log (oper_log.oper_log_id, BIGINT UNSIGNED, not null). |
| remark | 备注 | remark | string |  | Free-text remark (oper_log.remark, VARCHAR(255), not null). |
| remark1 | 备注1 | remark1；remark 1 | string |  | Reserved remark field 1 (oper_log.remark1, VARCHAR(255), not null). |
| remark2 | 备注2 | remark2；remark 2 | string |  | Reserved remark field 2 (oper_log.remark2, VARCHAR(255), not null). |
| remark3 | 备注3 | remark3；remark 3 | string |  | Reserved remark field 3 (oper_log.remark3, VARCHAR(255), not null). |
| remark4 | 备注4 | remark4；remark 4 | string |  | Reserved remark field 4 (oper_log.remark4, VARCHAR(255), not null). |
| remark5 | 备注5 | remark5；remark 5 | string |  | Reserved remark field 5 (oper_log.remark5, VARCHAR(255), not null). |
| result_code | 结果编码 | result code | string |  | Outcome code of the operation (oper_log.result_code, VARCHAR(32), not null). Categorical encoding: '0' = success, '1' = failure. 源系统注释：结果编码，0-成功，1-失败 |
| shard | 分片键 | shard；shard key | integer |  | Sharding key; the table is sharded by account ID (oper_log.shard, BIGINT, not null). 源系统注释：分片键，用账号id分片 |
| trace_id | 唯一请求标识 | trace id；trace ID | string |  | Unique request identifier used for tracing (oper_log.trace_id, VARCHAR(64), not null). |
| user_code | 账号编码 | user code；account code | string |  | Code of the account that performed the operation (oper_log.user_code, VARCHAR(32), not null). |
| user_id | 账号ID | user id；account ID | integer |  | Identifier of the account that performed the operation (oper_log.user_id, BIGINT, not null). |
| role_id | 角色ID | oper log has Role；has role | integer | 外键→role.role_id | Role under which the operation was performed; foreign key oper_log.role_id -> role.role_id (not null). |
