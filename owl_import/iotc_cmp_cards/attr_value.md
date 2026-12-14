# 数据表：属性值表(attr_value)

- 物理表名：attr_value
- 中文名：属性值表；英文名：Attr Value；Attribute Value
- 所属系统：物联网连接管理平台
- 用途：A concrete value (or option) belonging to a business object attribute specification (attr_spec). Represents the relationship between an attribute identifier and its value. Source table comment: 属性标识和属性值关系表.
- 主键：attr_value_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| EXT_ATTR_VALUE_ID | 外部属性值标识 | EXT ATTR VALUE ID；external attribute value ID | integer |  | Identifier of the attribute value in an external system. Source column attr_value.EXT_ATTR_VALUE_ID (BIGINT). |
| attr_id | 属性规格业务编码 | attr id；attribute specification ID | integer |  | Business code of the attribute specification (attr_spec.attr_id) that this value belongs to. Source column attr_value.attr_id (BIGINT). |
| attr_value | 属性值 | attr value；attribute value | string |  | The recorded attribute value. Source column attr_value.attr_value (VARCHAR). |
| attr_value_desc | 属性值描述 | attr value desc；attribute value description | string |  | Description of the attribute value. Source column attr_value.attr_value_desc (VARCHAR). |
| attr_value_id | 属性值主键 | attr value id；attribute value ID | integer | 主键 | Primary key of the attribute value record. Source column attr_value.attr_value_id (BIGINT). |
| attr_value_level | 属性值层级 | attr value level；attribute value level | integer |  | Hierarchy level of the attribute value; top level is 0. Source column attr_value.attr_value_level (INT). |
| attr_value_name | 属性值名称 | attr value name；attribute value name | string |  | Display name of the attribute value. Source column attr_value.attr_value_name (VARCHAR). |
| attr_value_sort | 属性值显示顺序号 | attr value sort；attribute value sort order | integer |  | Ordinal display order of attribute values within the same attribute on the UI. Source column attr_value.attr_value_sort (INT). |
| create_date | 创建时间 | create date；creation date | dateTime |  | Timestamp when the record was created. Source column attr_value.create_date (DATETIME). |
| create_staff | 创建员工 | create staff；creating staff | integer |  | Identifier of the staff member who created the record. Source column attr_value.create_staff (BIGINT). |
| crt_version | 创建版本号 | crt version；creation version | string |  | Version number at creation time. Source column attr_value.crt_version (VARCHAR). |
| par_attr_value_id | 上级属性值标识 | par attr value id；parent attribute value ID | integer |  | Identifier of the parent attribute value, forming a hierarchy. Source column attr_value.par_attr_value_id (BIGINT). 源系统注释：上级属性值标识，默认 |
| remark | 备注 | remark | string |  | Free-text remark for the record. Source column attr_value.remark (VARCHAR). |
| shard1 | 分片键1 | shard1；shard key 1 | integer |  | Sharding key 1; fixed value -1. Source column attr_value.shard1 (BIGINT). 源系统注释：分片键1，固定值-1。 |
| shard2 | 分片键2 | shard2；shard key 2 | integer |  | Sharding key 2; fixed value -1. Source column attr_value.shard2 (BIGINT). 源系统注释：分片键2，固定值-1。 |
| status_cd | 状态 | status cd；status code | string |  | Status code of the record. Source column attr_value.status_cd (VARCHAR). |
| status_date | 状态修改时间 | status date | dateTime |  | Timestamp when the status was last changed. Source column attr_value.status_date (DATETIME). |
| tenant_id | 租户标识 | tenant id；tenant ID | integer |  | Tenant identifier for multi-tenancy. Source column attr_value.tenant_id (INT). |
| update_date | 修改时间 | update date | dateTime |  | Timestamp when the record was last modified. Source column attr_value.update_date (DATETIME). |
| update_staff | 修改员工 | update staff；updating staff | integer |  | Identifier of the staff member who last modified the record. Source column attr_value.update_staff (BIGINT). |
| use_version | 在用版本号 | use version；in-use version | string |  | Version number currently in use. Source column attr_value.use_version (VARCHAR). |
