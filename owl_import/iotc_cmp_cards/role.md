# 数据表：角色(role)

- 物理表名：role
- 中文名：角色；英文名：Role
- 所属系统：物联网连接管理平台
- 用途：A security role that groups permissions and may be organized hierarchically via a parent role. Mapped from source table 'role' (角色表).
- 主键：role_id
- 外键（本表引用其他表）：
  - role.parent_role_id = role.role_id（角色(role)）
- 被引用（其他表引用本表）：
  - offer_prod_rel.role_id = role.role_id（产销品关系表(offer_prod_rel)）
  - offer_rel_rely.role_id = role.role_id（销售品关系表(offer_rel_rely)）
  - oper_log.role_id = role.role_id（操作日志表(oper_log)）
  - priv_grant.role_id = role.role_id（授权表(priv_grant)）
  - prod_rel.role_id = role.role_id（产品关系表(prod_rel)）
  - system_user.role_id = role.role_id（账号表(system_user)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| admin | 是否管理员 | admin；admin flag | boolean |  | Whether the role is an administrator role (role.admin). |
| can_distribute | 是否允许分发 | can distribute | boolean |  | Whether the role is allowed to distribute (role.can_distribute); source encoding 0 = false, 1 = true (default 0). |
| create_staff | 创建人 | create staff | integer |  | Identifier of the staff member who created the role (role.create_staff). |
| create_time | 创建时间 | create time | dateTime |  | Timestamp when the role was created (role.create_time). |
| del_flag | 删除标记 | del flag；delete flag | boolean |  | Soft-delete flag (role.del_flag); source encoding 0 = false (not deleted), 1 = true (deleted). |
| need_create_external_account | 是否创建外部客户 | need create external account | integer |  | Flag indicating whether an external customer account must be created for the role (role.need_create_external_account), stored as integer in the source schema. |
| owner_user | 所属账号 | owner user | integer |  | Identifier of the account/user that owns the role (role.owner_user). |
| parent_role_id | 父角色id | parent role id | integer | 外键→role.role_id | Identifier of the parent role (role.parent_role_id), used to build the role hierarchy. |
| preset | 是否预置角色 | preset；preset flag | boolean |  | Whether the role is a preset (built-in) role (role.preset). |
| remark | 备注 | remark | string |  | Free-text remark for the role (role.remark). |
| remark1 | 备注1 | remark1 | string |  | Reserved remark field 1 (role.remark1). |
| remark2 | 备注2 | remark2 | string |  | Reserved remark field 2 (role.remark2). |
| remark3 | 备注3 | remark3 | string |  | Reserved remark field 3 (role.remark3). |
| remark4 | 备注4 | remark4 | string |  | Reserved remark field 4 (role.remark4). |
| remark5 | 备注5 | remark5 | string |  | Reserved remark field 5 (role.remark5). |
| role_code | 角色编码 | role code | string |  | Unique business code of the role (role.role_code). |
| role_id | 角色主键 | role id | integer | 主键 | Primary key of the role (role.role_id). Unique identifier for a Role. |
| role_level | 角色级别 | role level | boolean |  | Role level flag (role.role_level), stored as boolean in the source schema. 源系统注释：1-一级管理员，2-二级普通用户 |
| role_name | 角色名称 | role name | string |  | Human-readable name of the role (role.role_name). |
| role_type | 角色类型 | role type | boolean |  | Reserved role type flag (role.role_type), stored as boolean in the source schema. 源系统注释：预留字段，角色类型，0-超级管理员，1-运营商角色，2-企业客户角色，国际CMP只有2-企业客户角色，默认值2 |
| status_cd | 状态 | status cd；status code | string |  | Status code of the role (role.status_cd): 1000 = valid, 1100 = invalid. |
| update_staff | 更新人 | update staff | integer |  | Identifier of the staff member who last updated the role (role.update_staff). |
| update_time | 更新时间 | update time | dateTime |  | Timestamp when the role was last updated (role.update_time). |
