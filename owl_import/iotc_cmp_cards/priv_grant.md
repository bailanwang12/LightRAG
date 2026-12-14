# 数据表：授权表(priv_grant)

- 物理表名：priv_grant
- 中文名：授权表；英文名：Priv Grant；Privilege Grant
- 所属系统：物联网连接管理平台
- 用途：Grant of a privilege (priv_id) to a role (role_id). Represents an authorization assignment row in source table 'priv_grant' (授权表).
- 主键：grant_id
- 外键（本表引用其他表）：
  - priv_grant.role_id = role.role_id（角色(role)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_staff | 创建人 | create staff；created by staff | integer |  | Staff identifier that created the record (创建人). Source column priv_grant.create_staff; datatype xsd:integer. |
| create_time | 创建时间 | create time；creation time | dateTime |  | Timestamp when the record was created (创建时间). Source column priv_grant.create_time; datatype xsd:datetime. |
| grant_id | 授权ID | grant id | integer | 主键 | Primary key. Source column priv_grant.grant_id (授权id); datatype xsd:integer. |
| platform_type | 平台类型 | platform type | string |  | Platform type of the grant. Categorical encoding: 1001 = Feishu (飞书). Source column priv_grant.platform_type; datatype xsd:string. 源系统注释：平台类型：1001-飞书 |
| priv_id | 权限ID | priv id；privilege id | integer |  | Identifier of the granted privilege, referencing privilege.priv_id (权限id); datatype xsd:integer. |
| remark | 备注 | remark | string |  | Free-text remark (备注). Source column priv_grant.remark; datatype xsd:string. |
| remark1 | 备注1 | remark1；remark 1 | string |  | Reserved free-text remark field (备注1，预留字段). Source column priv_grant.remark1; datatype xsd:string. |
| remark2 | 备注2 | remark2；remark 2 | string |  | Reserved free-text remark field (备注2，预留字段). Source column priv_grant.remark2; datatype xsd:string. |
| remark3 | 备注3 | remark3；remark 3 | string |  | Reserved free-text remark field (备注3，预留字段). Source column priv_grant.remark3; datatype xsd:string. |
| remark4 | 备注4 | remark4；remark 4 | string |  | Reserved free-text remark field (备注4，预留字段). Source column priv_grant.remark4; datatype xsd:string. |
| remark5 | 备注5 | remark5；remark 5 | string |  | Reserved free-text remark field (备注5，预留字段). Source column priv_grant.remark5; datatype xsd:string. |
| status_cd | 状态 | status cd；status code | string |  | Status code of the grant. Categorical encoding: 1000 = valid (有效), 1100 = invalid (无效). Source column priv_grant.status_cd; datatype xsd:string. 源系统注释：状态，1000-有效，1100-无效 |
| update_staff | 更新人 | update staff；updated by staff | integer |  | Staff identifier that last updated the record (更新人). Source column priv_grant.update_staff; datatype xsd:integer. |
| update_time | 更新时间 | update time | dateTime |  | Timestamp when the record was last updated (更新时间). Source column priv_grant.update_time; datatype xsd:datetime. |
| role_id | 角色ID | priv grant has Role；has role | integer | 外键→role.role_id | Role to which the privilege is granted. Foreign-key relationship from priv_grant.role_id to role.role_id (角色id). |
