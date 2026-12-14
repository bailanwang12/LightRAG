# 数据表：菜单(menu)

- 物理表名：menu
- 中文名：菜单；英文名：Menu
- 所属系统：物联网连接管理平台
- 源系统表注释：菜单表
- 主键：menu_id
- 被引用（其他表引用本表）：
  - privilege.menu_id = menu.menu_id（权限(privilege)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_staff | 创建人 | create staff | integer |  | Column menu.create_staff; datatype xsd:integer. Identifier of the staff member who created the record. |
| create_time | 创建时间 | create time | dateTime |  | Column menu.create_time; datatype xsd:datetime. Timestamp when the record was created. |
| en_menu_name | 菜单名称(英文) | en menu name；menu name (English) | string |  | Column menu.en_menu_name; datatype xsd:string. English display name of the menu entry. |
| index_id | 序号 | index id | integer |  | Column menu.index_id; datatype xsd:integer. Ordinal position used to order sibling menu entries. |
| leaf | 是否叶子 | leaf | boolean |  | Column menu.leaf; datatype xsd:boolean. Indicates whether the menu entry is a leaf node (true) or has children (false). |
| logo_url | 菜单图标路径 | logo url | string |  | Column menu.logo_url; datatype xsd:string. Path/URL of the menu icon. |
| menu_id | 菜单id | menu id | integer | 主键 | Primary key column menu.menu_id; datatype xsd:integer. Unique identifier of a menu entry. |
| menu_name | 菜单名称 | menu name | string |  | Column menu.menu_name; datatype xsd:string. Display name of the menu entry. |
| menu_url | 菜单路径 | menu url | string |  | Column menu.menu_url; datatype xsd:string. Navigation path/URL of the menu entry. |
| parent_menu_id | 父菜单id | parent menu id | integer |  | Column menu.parent_menu_id; datatype xsd:integer. References the menu_id of the parent menu; encodes the hierarchical menu tree. |
| remark | 备注 | remark | string |  | Column menu.remark; datatype xsd:string. Free-text remark. |
| remark1 | 备注1 | remark1 | string |  | Column menu.remark1; datatype xsd:string. Reserved field; initialized to 0. Categorical encoding: '0' = non-independent menu, '1' = independent menu (not shown in the left menu list, e.g. download management in the top-right corner). 源系统注释：备注1，预留字段，初始化为0，0-非独立菜单，1-独立菜单(不在左侧菜单列表出现的菜单，如下载管理在右上角) |
| remark2 | 备注2 | remark2 | string |  | Column menu.remark2; datatype xsd:string. Reserved field. |
| remark3 | 备注3 | remark3 | string |  | Column menu.remark3; datatype xsd:string. Reserved field. |
| remark4 | 备注4 | remark4 | string |  | Column menu.remark4; datatype xsd:string. Reserved field. |
| remark5 | 备注5 | remark5 | string |  | Column menu.remark5; datatype xsd:string. Reserved field. |
| system_code | 所属系统 | system code | string |  | Column menu.system_code; datatype xsd:string. Code of the system to which the menu belongs. |
| update_staff | 更新人 | update staff | integer |  | Column menu.update_staff; datatype xsd:integer. Identifier of the staff member who last updated the record. |
| update_time | 更新时间 | update time | dateTime |  | Column menu.update_time; datatype xsd:datetime. Timestamp when the record was last updated. |
