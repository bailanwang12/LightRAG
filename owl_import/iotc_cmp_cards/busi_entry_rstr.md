# 数据表：业务限制配置表(busi_entry_rstr)

- 物理表名：busi_entry_rstr
- 中文名：业务限制配置表；英文名：Busi Entry Rstr；Business Entry Restriction
- 所属系统：物联网连接管理平台
- 用途：Configuration of business entry restrictions (业务限制配置表). Defines which operations (order, cancel, modify) are permitted for a given offer, object, and service offer combination, optionally scoped to a customer, supplier, or external customer.
- 主键：busi_entry_rstr_id
- 外键（本表引用其他表）：
  - busi_entry_rstr.offer_id = offer.offer_id（销售品/优惠方案(offer)）
  - busi_entry_rstr.service_offer_id = service_offer.service_offer_id（受理业务类型配置(service_offer)）
- 被引用（其他表引用本表）：
  - busi_entry_rstr_template.busi_entry_rstr_id = busi_entry_rstr.busi_entry_rstr_id（业务模板配置表(busi_entry_rstr_template)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| address_id | 供应商ID | address id；supplier address identifier | integer |  | Supplier identifier (供应商id); default 0 means generic/applicable to all suppliers. 源系统注释：供应商id，默认 0通用 |
| busi_entry_rstr_id | 业务入口限制标识 | busi entry rstr id；business entry restriction identifier | integer | 主键 | Primary key. Business entry restriction identifier (业务入口限制标识). |
| create_date | 记录创建时间 | create date；creation date | dateTime |  | Timestamp when the record was first created (记录创建时间). |
| create_staff | 创建员工 | create staff；creating staff | integer |  | Identifier of the staff member who created the record (记录创建的员工). |
| eff_date | 记录生效时间 | eff date；effective date | dateTime |  | Record effective date (记录生效时间). |
| exp_date | 记录失效时间 | exp date；expiration date | dateTime |  | Record expiration date (记录失效时间). |
| ext_cust_id | 外部供应商ID | ext cust id；external customer identifier | string |  | External supplier/customer identifier (外部供应商id); default 0 means generic/applicable to all. 源系统注释：外部供应商id,默认0通用 |
| obj_id | 对象标识 | obj id；object identifier | integer |  | Identifier of the referenced object (对象标识); interpretation depends on obj_type. |
| obj_name | 对象名称 | obj name；object name | string |  | Name of the referenced object (对象名称). |
| obj_type | 对象类型 | obj type；object type | string |  | Object type (对象类型). Categorical code: 1000=primary offer class (主套餐类), 1200=subsidiary offer class (附属套餐类), 1300=access product class (接入产品类), 1500=functional product class (功能产品类). |
| oper_type | 操作入口类型 | oper type；operation type | string |  | Operation entry type permitted via automated acceptance (可通过自动化受理的操作入口). Categorical code: 1000=orderable (可订购), 1100=cancellable (可退订), 1200=modifiable (可修改). |
| remark | 备注 | remark | string |  | Free-text remark (备注). |
| status_cd | 状态 | status cd；status code | string |  | Record status code (状态). Categorical code: 1000=valid/effective (有效), 1100=invalid (无效). |
| status_date | 记录状态时间 | status date | dateTime |  | Timestamp of the last status change (记录状态时间). |
| update_date | 记录修改时间 | update date | dateTime |  | Timestamp when the record was last modified (记录修改时间). |
| update_staff | 修改员工 | update staff；updating staff | integer |  | Identifier of the staff member who last modified the record (记录修改的员工). |
| use_cust_id | 终端客户ID | use cust id；using customer identifier | integer |  | Terminal customer identifier (终端客户id); default 0 means generic/applicable to all customers. 源系统注释：终端客户id，默认0 通用 |
| offer_id | 主套餐标识 | busi entry rstr has Offer；has offer | integer | 外键→offer.offer_id | Reference to the primary offer (主套餐标识) to which this entry restriction applies. Foreign key busi_entry_rstr.offer_id -> offer.offer_id. |
| service_offer_id | 服务标识 | busi entry rstr has Service Offer；has service offer | integer | 外键→service_offer.service_offer_id | Reference to the service offer (服务标识) to which this entry restriction applies. Foreign key busi_entry_rstr.service_offer_id -> service_offer.service_offer_id. |
