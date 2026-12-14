# 数据表：供应商规则对象类型配置表(rule_supplier_rel)

- 物理表名：rule_supplier_rel
- 中文名：供应商规则对象类型配置表；英文名：Rule Supplier Rel；Rule Supplier Relation
- 所属系统：物联网连接管理平台
- 用途：Configuration of supplier rule object-type relations (供应商规则对象类型配置表). Each row associates a supplier identifier with a relation type and relation value.
- 主键：rel_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_staff | 创建账号ID | create staff | integer |  | Identifier of the creating account (创建账号ID). |
| create_time | 创建时间 | create time | dateTime |  | Creation timestamp (创建时间). |
| rel_id | 关系ID | rel id；relation id | integer | 主键 | Primary key identifier of the supplier rule relation (rel_id). |
| rel_type | 关系类型 | rel type；relation type | integer |  | Categorical relation type (关系类型). Encoded integer values: 1 = rule type (规则类型); 2 = affected-object relation (作用对象关系); 3 = threshold-type relation (阈值类型关系); 4 = threshold count (阈值个数). |
| rel_value | 关系值 | rel value；relation value | integer |  | Value of the relation (关系值); interpretation depends on rel_type. |
| remark | 备注 | remark | string |  | Free-text remark (备注). |
| supplier_nbr | 供应商标识 | supplier nbr；supplier number | string |  | Supplier identifier (供应商标识). |
| update_staff | 更新账号ID | update staff | integer |  | Identifier of the updating account (更新账号ID). |
| update_time | 最近更新时间 | update time | dateTime |  | Most recent update timestamp (最近更新时间). |
