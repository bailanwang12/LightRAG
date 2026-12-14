# 数据表：webbing套餐配置(cmp_webbing_offer_config)

- 物理表名：cmp_webbing_offer_config
- 中文名：webbing套餐配置；英文名：Cmp Webbing Offer Config；CMP Webbing Offer Configuration
- 所属系统：物联网连接管理平台
- 用途：Configuration record for a webbing (webbing套餐) offer. Represents a CMP-exposed sales offer mapped to CRM and supplier offer identifiers, scoped to a terminal customer and APN.
- 源系统表注释：webbing套餐配置
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| apn | APN | apn；APN | string |  | Access Point Name (APN) associated with the webbing offer configuration. |
| cmp_offer_id | CMP销售品ID | cmp offer id；CMP Offer ID | string |  | CMP externally provided sales offer identifier (CMP对外提供销售品ID). |
| create_staff | 创建人 | create staff；Created By Staff | string |  | Staff member who created the record (创建人). |
| create_time | 创建时间 | create time；Creation Time | dateTime |  | Timestamp when the record was created (创建时间). |
| crm_offer_id | CRM销售品ID | crm offer id；CRM Offer ID | string |  | Sales offer identifier in the IOTC-CRM system (IOTC-CRM系统销售品ID). |
| crm_offer_name | CRM套餐名称 | crm offer name；CRM Offer Name | string |  | Name of the CRM package/offer (CRM套餐名称). |
| id | 主键 | id；CMP Webbing Offer Config ID | integer | 主键 | Primary key identifier of the webbing offer configuration record (source column id, BIGINT UNSIGNED). |
| remark | 备注 | remark；Remark | string |  | Free-text remark/notes for the record (备注). |
| supplier_offer_id | 供应商套餐ID | supplier offer id；Supplier Offer ID | string |  | Identifier of the supplier package/offer (供应商套餐ID). |
| update_staff | 更新人 | update staff；Updated By Staff | date |  | Staff member who last updated the record (更新人). Note: source column is typed xsd:date in the direct mapping; retained as-is per deterministic mapping. |
| update_time | 更新时间 | update time；Update Time | dateTime |  | Timestamp when the record was last updated (更新时间). |
| use_cust_id | 终端客户ID | use cust id；Terminal Customer ID | integer |  | Identifier of the terminal customer (终端客户id) to which this webbing offer configuration applies. |
