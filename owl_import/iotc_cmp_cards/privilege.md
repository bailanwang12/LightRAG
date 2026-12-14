# 数据表：权限(privilege)

- 物理表名：privilege
- 中文名：权限；英文名：Privilege
- 所属系统：物联网连接管理平台
- 用途：A permission/privilege entity (source table 'privilege', 权限表). Represents an operation-level or menu-level permission that can be granted to roles.
- 主键：priv_id、priv_code
- 外键（本表引用其他表）：
  - privilege.menu_id = menu.menu_id（菜单(menu)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| can_grant | 是否允许授权 | can grant；privilege can grant | boolean |  | Boolean flag indicating whether the privilege may be granted: false (0) = not grantable, true (1) = grantable. Column privilege.can_grant; datatype xsd:boolean. 源系统注释：是否允许授权，0不允许，1允许 |
| create_staff | 创建人 | create staff；privilege create staff | integer |  | Identifier of the staff member who created the record. Column privilege.create_staff; datatype xsd:integer. |
| create_time | 创建时间 | create time；privilege create time | dateTime |  | Timestamp when the record was created. Column privilege.create_time; datatype xsd:datetime. |
| en_priv_name | 权限名称(英文) | en priv name；privilege en priv name | string |  | English privilege name. Column privilege.en_priv_name; datatype xsd:string. |
| priv_code | 权限编码 | priv code；privilege priv code | string | 主键 | Unique business code for the privilege. Column privilege.priv_code; datatype xsd:string. Unique constraint preserved via owl:hasKey on Privilege. |
| priv_desc | 权限描述 | priv desc；privilege priv desc | string |  | Description of the privilege. Column privilege.priv_desc; datatype xsd:string. |
| priv_id | 权限id | priv id；privilege priv id | integer | 主键 | Primary key. Column privilege.priv_id; datatype xsd:integer. Uniquely identifies a privilege. |
| priv_name | 权限名称 | priv name；privilege priv name | string |  | Human-readable privilege name. Column privilege.priv_name; datatype xsd:string. |
| priv_type | 权限类型 | priv type；privilege priv type | string |  | Categorical code for privilege type (操作权限): '1000' = menu-level permission (菜单), '2000' = control/widget-level permission (控件). Column privilege.priv_type; datatype xsd:string. 源系统注释：权限类型(操作权限)，菜单：1000 控件：2000 |
| remark | 备注 | remark；privilege remark | string |  | Free-text remark. Column privilege.remark; datatype xsd:string. |
| remark1 | 备注1 | remark1；privilege remark1 | string |  | Reserved remark field 1 (预留字段). Column privilege.remark1; datatype xsd:string. 源系统注释：备注1，预留字段 |
| remark2 | 备注2 | remark2；privilege remark2 | string |  | Reserved remark field 2 (预留字段). Column privilege.remark2; datatype xsd:string. 源系统注释：备注2，预留字段 |
| remark3 | 备注3 | remark3；privilege remark3 | string |  | Reserved remark field 3 (预留字段). Column privilege.remark3; datatype xsd:string. 源系统注释：备注3，预留字段 |
| remark4 | 备注4 | remark4；privilege remark4 | string |  | Reserved remark field 4 (预留字段). Column privilege.remark4; datatype xsd:string. 源系统注释：备注4，预留字段 |
| remark5 | 备注5 | remark5；privilege remark5 | string |  | Reserved remark field 5 (预留字段). Column privilege.remark5; datatype xsd:string. 源系统注释：备注5，预留字段 |
| update_staff | 更新人 | update staff；privilege update staff | integer |  | Identifier of the staff member who last updated the record. Column privilege.update_staff; datatype xsd:integer. |
| update_time | 更新时间 | update time；privilege update time | dateTime |  | Timestamp when the record was last updated. Column privilege.update_time; datatype xsd:datetime. |
| menu_id | 所属菜单 | privilege has Menu | integer | 外键→menu.menu_id | Foreign-key relationship from privilege.menu_id to menu.menu_id. Each privilege belongs to exactly one menu; a menu may be referenced by many privileges (FK is non-unique). |
