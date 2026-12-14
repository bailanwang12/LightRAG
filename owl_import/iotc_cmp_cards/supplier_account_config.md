# 数据表：供应商客户账号配置表(supplier_account_config)

- 物理表名：supplier_account_config
- 中文名：供应商客户账号配置表；英文名：Supplier Account Config
- 所属系统：物联网连接管理平台
- 用途：Configuration of supplier terminal-customer account credentials (供应商客户账号配置表). Each row binds a supplier to a terminal customer and stores an encrypted account authentication payload together with its account type.
- 主键：config_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| account_type | 账号类型 | account type | integer |  | Categorical account type encoded as an integer (account_type, INT(4)). Documented value meanings: 1 = query (查询), 2 = acceptance/handling (受理), 3 = send SMS (发短信), 4 = automation rule (自动化规则). 源系统注释：账号类型：1、查询；2、受理；3、发短信；4、自动化规则； |
| account_value | 账号鉴权信息 | account value | string |  | Account authentication information (account_value, VARCHAR(512)). Field names and counts vary, so the value is a JSON-encoded string; contents are AES-encrypted for security. |
| config_id | 配置主键 | config id | integer | 主键 | Primary key of the supplier account configuration (config_id, BIGINT UNSIGNED). Uniquely identifies each configuration row. |
| create_date | 创建时间 | create date | dateTime |  | Timestamp when the record was created (create_date, DATETIME). |
| create_user | 创建人 | create user | integer |  | Identifier of the user who created the record (create_user, BIGINT). |
| cust_id | 终端客户ID | cust id；customer id | integer |  | Identifier of the terminal customer (cust_id, BIGINT UNSIGNED). |
| cust_name | 终端客户名称 | cust name；customer name | string |  | Human-readable name of the terminal customer (cust_name, VARCHAR(256)). |
| ext_cust_id | 外部客户ID | ext cust id；external customer id | string |  | External customer identifier used by the supplier (ext_cust_id, VARCHAR(128)). |
| remark | 备注 | remark | string |  | Free-text remark (remark, VARCHAR(255)). |
| remark1 | 备注1 | remark1 | string |  | Reserved free-text remark field (remark1, VARCHAR(255)); documented as a reserved/placeholder column. 源系统注释：备注1，预留字段 |
| supplier_id | 供应商ID | supplier id | string |  | Identifier of the supplier (supplier_id, VARCHAR(128)). |
| supplier_name | 供应商名称 | supplier name | string |  | Human-readable name of the supplier (supplier_name, VARCHAR(256)). |
| update_date | 更新时间 | update date | dateTime |  | Timestamp when the record was last updated (update_date, DATETIME). |
| update_user | 更新人 | update user | integer |  | Identifier of the user who last updated the record (update_user, BIGINT). |
