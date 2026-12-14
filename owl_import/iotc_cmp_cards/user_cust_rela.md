# 数据表：账号企业关联关系(user_cust_rela)

- 物理表名：user_cust_rela
- 中文名：账号企业关联关系；英文名：User Cust Rela；User Customer Relationship
- 所属系统：物联网连接管理平台
- 用途：Association between a user account and a customer/enterprise. Source table 'user_cust_rela' (账号企业关联关系表). Each row links one user_id to one cust_id with a relationship type and validity status.
- 主键：rela_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date | dateTime |  | Timestamp when the relationship record was created (创建时间). |
| create_user | 发起人 | create user | integer |  | Identifier of the user who initiated the relationship record (发起人). |
| cust_id | 企业ID | cust id；customer id | integer |  | Identifier of the customer/enterprise participating in the relationship (企业ID). Not null. |
| rela_id | 关系ID | rela id；relationship id | integer | 主键 | Primary key of the relationship (关系ID，主键). Uniquely identifies a user-customer association. |
| rela_type | 绑定类型 | rela type；relationship type | string |  | Binding type of the relationship (绑定类型). Categorical encoding: '0' = belonging/ownership (归属), '1' = binding (绑定). |
| remark | 备注 | remark | string |  | Free-text remark for the relationship record (备注). |
| status_cd | 状态 | status cd；status code | string |  | Validity status of the relationship (状态). Categorical encoding: '0' = invalid (无效), '1' = valid (有效). |
| update_date | 修改时间 | update date | dateTime |  | Timestamp when the relationship record was last modified (修改时间). |
| update_user | 修改人 | update user | integer |  | Identifier of the user who last modified the relationship record (修改人). |
| user_id | 用户ID | user id | integer |  | Identifier of the user account participating in the relationship (用户ID). Not null. |
