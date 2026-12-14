# 数据表：业务模板配置表(busi_entry_rstr_template)

- 物理表名：busi_entry_rstr_template
- 中文名：业务模板配置表；英文名：Busi Entry Rstr Template；Business Entry Restriction Template
- 所属系统：物联网连接管理平台
- 用途：Template configuration for business entry restrictions (业务模板配置表). Each row defines an object/attribute restriction template that is attached to a business entry restriction (BusiEntryRstr) and drives order, cancel, or modify operations.
- 主键：busi_entry_rstr_template_id
- 外键（本表引用其他表）：
  - busi_entry_rstr_template.busi_entry_rstr_id = busi_entry_rstr.busi_entry_rstr_id（业务限制配置表(busi_entry_rstr)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| attr_id | 属性标识 | attr id；attribute identifier | integer |  | Column busi_entry_rstr_template.attr_id (属性标识); datatype xsd:integer. |
| attr_name | 属性名称 | attr name；attribute name | string |  | Column busi_entry_rstr_template.attr_name (属性名称); datatype xsd:string. |
| attr_value | 属性值 | attr value；attribute value | string |  | Column busi_entry_rstr_template.attr_value (属性值); datatype xsd:string. |
| busi_entry_rstr_template_id | 业务入口模板标识 | busi entry rstr template id；business entry restriction template identifier | integer | 主键 | Primary key. Column busi_entry_rstr_template.busi_entry_rstr_template_id (业务入口模板标识); datatype xsd:integer. |
| create_date | 记录创建时间 | create date | dateTime |  | Column busi_entry_rstr_template.create_date (记录创建时间); datatype xsd:datetime. |
| create_staff | 记录创建员工 | create staff | integer |  | Column busi_entry_rstr_template.create_staff (记录创建的员工); datatype xsd:integer. |
| data_type | 值类型 | data type | integer |  | Column busi_entry_rstr_template.data_type (值类型); datatype xsd:integer. Categorical code: 1=new addition, 2=backfill; default 1. 源系统注释：值类型 1 新增 2 回填 默认 1 |
| filter_id | 查询资料条件 | filter id；filter identifier | string |  | Column busi_entry_rstr_template.filter_id (查询资料条件); datatype xsd:string. Query condition used when backfill is required. |
| filter_value | 查询资料条件值 | filter value | string |  | Column busi_entry_rstr_template.filter_value (查询资料条件值); datatype xsd:string. Query condition value used when backfill is required. |
| obj_group | 对象分组 | obj group；object group | integer |  | Column busi_entry_rstr_template.obj_group (对象分组); datatype xsd:integer. Distinguishes groups when multiple consistent obj_id values must be completed together. |
| obj_id | 对象标识 | obj id；object identifier | integer |  | Column busi_entry_rstr_template.obj_id (对象标识); datatype xsd:integer. Identifies the target object referenced by obj_type. |
| obj_name | 对象名称 | obj name；object name | string |  | Column busi_entry_rstr_template.obj_name (对象名称); datatype xsd:string. |
| obj_type | 对象类型 | obj type；object type | string |  | Column busi_entry_rstr_template.obj_type (对象类型); datatype xsd:string. Categorical code: 1000=main offer class, 1001=main offer attribute class, 1200=supplementary offer class, 1201=supplementary offer attribute class, 1300=access product class, 1301=access product attribute class, 1500=functional product class, 1501=functional product attribute class. 源系统注释：对象类型 1000=主套餐类 1001=主套餐属性类 1200=附属套餐类 1201=附属套餐属性类 1300=接入产品类 1301=接入产品属性类 1500=功能产品类 1501=功能产品属性类 |
| oper_type | 操作方式 | oper type；operation type | string |  | Column busi_entry_rstr_template.oper_type (操作方式); datatype xsd:string. Categorical code: 1000=order configuration, 1100=cancel configuration, 1200=modify configuration. 源系统注释：订购配置1000，退订配置1100，修改配置1200 |
| remark | 备注 | remark | string |  | Column busi_entry_rstr_template.remark (备注); datatype xsd:string. |
| status_cd | 状态 | status cd；status code | string |  | Column busi_entry_rstr_template.status_cd (状态); datatype xsd:string. Categorical code: 1000=valid, 1100=invalid. 源系统注释：状态 1000有效 1100无效 |
| status_date | 记录状态时间 | status date | dateTime |  | Column busi_entry_rstr_template.status_date (记录状态时间); datatype xsd:datetime. |
| update_date | 记录修改时间 | update date | dateTime |  | Column busi_entry_rstr_template.update_date (记录修改时间); datatype xsd:datetime. |
| update_staff | 记录修改员工 | update staff | integer |  | Column busi_entry_rstr_template.update_staff (记录修改的员工); datatype xsd:integer. |
| busi_entry_rstr_id | 业务入口限制标识 | busi entry rstr template has Busi Entry Rstr；has business entry restriction | integer | 外键→busi_entry_rstr.busi_entry_rstr_id | Foreign-key relationship from busi_entry_rstr_template.busi_entry_rstr_id to busi_entry_rstr.busi_entry_rstr_id (业务入口限制标识). Links a template row to the business entry restriction it configures. |
