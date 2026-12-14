# 数据表：MTS套餐配置(cmp_mts_offer_config)

- 物理表名：cmp_mts_offer_config
- 中文名：MTS套餐配置；英文名：Cmp Mts Offer Config；MTS Offer Configuration
- 所属系统：物联网连接管理平台
- 用途：Configuration record for an MTS (mobile telephony) package/offer, linking a CMP externally published offer to a CRM offer and a supplier offer for a given end customer.
- 源系统表注释：mts套餐配置
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| cmp_offer_id | CMP销售品ID | cmp offer id；CMP offer identifier | string |  | Identifier of the offer as published externally by CMP (source column cmp_mts_offer_config.cmp_offer_id). |
| create_staff | 创建人 | create staff；creator staff | string |  | Identifier of the staff member who created the record (source column cmp_mts_offer_config.create_staff). |
| create_time | 创建时间 | create time；creation time | dateTime |  | Timestamp at which the record was created (source column cmp_mts_offer_config.create_time). |
| crm_offer_id | CRM销售品ID | crm offer id；CRM offer identifier | string |  | Identifier of the offer in the IOTC-CRM system (source column cmp_mts_offer_config.crm_offer_id). |
| crm_offer_name | CRM套餐名称 | crm offer name；CRM offer name | string |  | Human-readable name of the CRM package/offer (source column cmp_mts_offer_config.crm_offer_name). |
| id | 主键 | id；MTS offer configuration identifier | integer | 主键 | Primary key of the MTS offer configuration record (source column cmp_mts_offer_config.id, BIGINT UNSIGNED). |
| remark | 备注 | remark | string |  | Free-text remark or note for the record (source column cmp_mts_offer_config.remark). |
| supplier_offer_id | 供应商套餐ID | supplier offer id；supplier offer identifier | string |  | Identifier of the offer as assigned by the supplier (source column cmp_mts_offer_config.supplier_offer_id). |
| update_staff | 更新人 | update staff；updater staff | date |  | Identifier of the staff member who last updated the record (source column cmp_mts_offer_config.update_staff; source datatype is VARCHAR but mapped as xsd:date per direct mapping). |
| update_time | 更新时间 | update time | dateTime |  | Timestamp at which the record was last updated (source column cmp_mts_offer_config.update_time). |
| use_cust_id | 终端客户ID | use cust id；end customer identifier | integer |  | Identifier of the end (terminal) customer the offer configuration applies to (source column cmp_mts_offer_config.use_cust_id). |
