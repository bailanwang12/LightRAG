# 数据表：API网关账号(gw_user)

- 物理表名：gw_user
- 中文名：API网关账号；英文名：Gw User；API Gateway Account
- 所属系统：物联网连接管理平台
- 用途：API gateway account (source table gw_user). Represents a gateway account with authentication credentials, bound platform/enterprise user, status and audit fields.
- 源系统表注释：API网关账号
- 主键：record_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| app_key | AppKey | app key | string |  | Application key credential (app_key, VARCHAR(64)). |
| auth_type | 鉴权类型 | auth type；authentication type | string |  | Authentication type of the gateway account (auth_type, VARCHAR(64)). |
| bind_use_cust_id | 绑定企业用户ID集合 | bind use cust id；bound enterprise customer ids | string |  | Comma-separated set of bound enterprise customer IDs (bind_use_cust_id, TEXT). Required when user_type = 2 (platform user). |
| create_date | 创建时间 | create date；creation date | dateTime |  | Timestamp when the record was created (create_date, DATETIME). |
| create_user | 创建人 | create user；created by | integer |  | Identifier of the user who created the record (create_user, BIGINT). |
| gw_user_description | 自定义名称 | gw user description；custom name | string |  | Custom display name of the gateway account (gw_user_description, VARCHAR(128)). |
| gw_user_id | 网关账号ID | gw user id；gateway account id | string |  | Gateway account identifier (gw_user_id, VARCHAR(128)). |
| gw_user_name | 网关账号名称 | gw user name；gateway account name | string |  | Gateway account name (gw_user_name, VARCHAR(64)). |
| order_source | 订单来源 | order source | string |  | Order source associated with the gateway account (order_source, VARCHAR(64)). |
| record_id | 主键 | record id | integer | 主键 | Primary key of gw_user (record_id, BIGINT). Uniquely identifies a gateway account record. |
| remark | 备注 | remark | string |  | Free-text remark (remark, VARCHAR(256)). |
| secret_key | 密钥 | secret key | string |  | Secret key credential (secret_key, VARCHAR(256)). Sensitive value. |
| status | 状态 | status | string |  | Status of the gateway account (status, VARCHAR(32)). Categorical encoding: ON = enabled, OFF = disabled. 源系统注释：状态（ON-启用，OFF-禁用） |
| update_date | 变更时间 | update date | dateTime |  | Timestamp of the last modification (update_date, DATETIME). |
| update_user | 修改人 | update user；updated by | integer |  | Identifier of the user who last modified the record (update_user, BIGINT). |
| user_id | 绑定账号 | user id；bound user id | integer |  | Identifier of the bound account (user_id, BIGINT). |
| user_type | 用户类型 | user type | string |  | User type of the gateway account (user_type, VARCHAR(64)). Categorical encoding: 1 = enterprise user (default), 2 = platform user. 源系统注释：用户类型：1-企业用户(默认)，2-平台用户 |
