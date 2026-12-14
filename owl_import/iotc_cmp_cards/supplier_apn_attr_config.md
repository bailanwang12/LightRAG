# 数据表：供应商APN属性关系配置表(supplier_apn_attr_config)

- 物理表名：supplier_apn_attr_config
- 中文名：供应商APN属性关系配置表；英文名：Supplier Apn Attr Config；Supplier APN Attribute Configuration
- 所属系统：物联网连接管理平台
- 用途：Configuration record associating a supplier (supplier_nbr / supplier_name) with a supplier APN name and a business-object attribute specification (attr_id). Source table comment: 供应商APN属性关系配置表 (supplier APN attribute relation configuration table).
- 主键：config_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| attr_id | 业务对象属性规格编码 | attr id；attribute specification ID | integer |  | Business-object attribute specification business code (source column attr_id, BIGINT(20)); references an attribute specification in the business-object attribute model. |
| config_id | 配置主键 | config id；config ID | integer | 主键 | Primary key of the supplier APN attribute configuration record (source column config_id, BIGINT UNSIGNED). |
| create_staff | 创建人 | create staff；created by staff ID | integer |  | Staff/account identifier of the creator (source column create_staff, BIGINT(20)). |
| create_time | 创建时间 | create time；creation time | dateTime |  | Timestamp when the record was created (source column create_time, DATETIME). |
| remark | 备注 | remark | string |  | Free-text remark (source column remark, VARCHAR(255)). |
| remark1 | 备注1 | remark1；reserved remark 1 | string |  | Reserved free-text remark field (source column remark1, VARCHAR(255)); documented as 备注1，预留字段 (reserved field). 源系统注释：备注1，预留字段 |
| supplier_apn_name | 供应商APN名称 | supplier apn name；supplier APN name | string |  | Supplier APN (Access Point Name) name (source column supplier_apn_name, VARCHAR(128)). |
| supplier_name | 供应商名称 | supplier name | string |  | Human-readable supplier name (source column supplier_name, VARCHAR(128)). |
| supplier_nbr | 供应商标识 | supplier nbr；supplier number | string |  | Supplier identifier (source column supplier_nbr, VARCHAR(128)); correlates with supplier_nbr in rule_supplier_rel. |
| update_staff | 更新人 | update staff；updated by staff ID | integer |  | Staff/account identifier of the last updater (source column update_staff, BIGINT(20)). |
| update_time | 更新时间 | update time | dateTime |  | Timestamp of the last update (source column update_time, DATETIME). |
