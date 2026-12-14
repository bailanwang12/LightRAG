# 数据表：短信配置表(sms_config)

- 物理表名：sms_config
- 中文名：短信配置表；英文名：Sms Config；SMS Configuration
- 所属系统：物联网连接管理平台
- 用途：SMS configuration entity (短信配置表). Defines per-supplier/customer SMS sending configuration including source address and status.
- 主键：config_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| config_id | 配置主键 | config id；config ID | integer | 主键 | Primary key of the SMS configuration (config_id, BIGINT UNSIGNED). |
| create_date | 创建时间 | create date | dateTime |  | Creation timestamp (create_date, DATETIME). |
| create_user | 创建人 | create user | integer |  | User who created the record (create_user, BIGINT). |
| cust_id | 终端客户ID | cust id；customer ID | integer |  | End-customer identifier (cust_id, BIGINT UNSIGNED). |
| ext_cust_id | 外部客户ID | ext cust id；external customer ID | string |  | External customer identifier (ext_cust_id, VARCHAR(128)). |
| remark | 备注 | remark | string |  | Free-text remark (remark, VARCHAR(255)). |
| remark1 | 备注1 | remark1；remark 1 | string |  | Reserved remark field 1 (remark1, VARCHAR(255)). |
| remark2 | 备注2 | remark2；remark 2 | string |  | Reserved remark field 2 (remark2, VARCHAR(255)). |
| remark3 | 备注3 | remark3；remark 3 | string |  | Reserved remark field 3 (remark3, VARCHAR(255)). |
| source_addr | 主叫号码 | source addr；source address | string |  | Calling/source number (source_addr, VARCHAR(128)); required for self-operated and some resale SMS. |
| status | 状态 | status | string |  | Configuration status (status, VARCHAR(32)). Categorical encoding: 'ON' = enabled, 'OFF' = disabled. 源系统注释：状态（ON-启用，OFF-禁用） |
| supplier_id | 供应商ID | supplier id；supplier ID | string |  | Identifier of the SMS supplier (supplier_id, VARCHAR(128)). |
| update_date | 更新时间 | update date | dateTime |  | Last-update timestamp (update_date, DATETIME). |
| update_user | 更新人 | update user | integer |  | User who last updated the record (update_user, BIGINT). |
