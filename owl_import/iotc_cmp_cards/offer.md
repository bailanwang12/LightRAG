# 数据表：销售品/优惠方案(offer)

- 物理表名：offer
- 中文名：销售品/优惠方案；英文名：Offer
- 所属系统：物联网连接管理平台
- 用途：A sales offer or discount plan (报价/优惠方案) representing a product offering that can be priced, branded, and managed within a tenant. Identified by offer_id.
- 主键：offer_id
- 被引用（其他表引用本表）：
  - b2b2c_offer_config.offer_id = offer.offer_id（B2B2C主套餐配置表(b2b2c_offer_config)）
  - bbc_offer_accu_cfg.offer_id = offer.offer_id（BBC套餐累积量类型表(bbc_offer_accu_cfg)）
  - billing_optional_package.offer_id = offer.offer_id（计费订购可选包(billing_optional_package)）
  - busi_entry_rstr.offer_id = offer.offer_id（业务限制配置表(busi_entry_rstr)）
  - offer_prod_rel.offer_id = offer.offer_id（产销品关系表(offer_prod_rel)）
  - offer_serv_priv_cfg.offer_id = offer.offer_id（报价服务权限配置(offer_serv_priv_cfg)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| brand_id | 品牌ID | brand id | string |  | Identifier of the brand associated with the offer (品牌ID); datatype xsd:string. |
| create_date | 创建时间 | create date | dateTime |  | Creation timestamp of the offer (创建时间); mandatory; datatype xsd:datetime. |
| create_staff | 创建工号 | create staff | integer |  | Staff identifier that created the offer (创建工号); mandatory; datatype xsd:integer. |
| crt_version | 创建版本号 | crt version；create version | string |  | Version number recorded at creation (创建版本号); mandatory; datatype xsd:string. |
| display_type | 显示类型 | display type | integer |  | Integer-coded display type of the offer (显示类型). This integer-valued property encodes a categorical concept; consult source documentation for value meanings. |
| eff_date | 生效时间 | eff date；effective date | dateTime |  | Date-time from which the offer becomes effective (生效时间); datatype xsd:datetime. |
| exp_date | 失效时间 | exp date；expiration date | dateTime |  | Date-time at which the offer expires (失效时间); datatype xsd:datetime. |
| initial_cred_value | 初始信用值 | initial cred value；initial credit value | integer |  | Initial credit value granted by the offer (初始信用值); datatype xsd:integer. |
| is_independent | 是否独立 | is independent | string |  | Indicates whether the offer is independent (是否独立); mandatory; datatype xsd:string. |
| manage_grade | 管理级别 | manage grade；management grade | string |  | Management grade/level of the offer (管理级别); datatype xsd:string. |
| manage_region_id | 客户经理区域ID | manage region id；management region id | integer |  | Identifier of the account-manager region (客户经理区域ID); datatype xsd:integer. |
| offer_desc | 销售品描述 | offer desc；offer description | string |  | Free-text description of the offer (销售品描述); datatype xsd:string. |
| offer_id | 销售品ID | offer id | integer | 主键 | Primary key identifier of the offer (销售品ID). Unique per offer; datatype xsd:integer. |
| offer_label | 销售品标签 | offer label | string |  | Categorical label of the offer (销售品标签). Encoded values: 1 = recoverable internet package (可恢复上网包); 2 = voice package (语音包); 3 = data package (流量包). |
| offer_name | 销售品名称 | offer name | string |  | Human-readable name of the offer (销售品名称); datatype xsd:string. |
| offer_nbr | 销售品编码 | offer nbr；offer number | string |  | Business code/number of the offer (销售品编码); datatype xsd:string. |
| offer_provider_id | 销售品供应商ID | offer provider id | string |  | Identifier of the provider/supplier of the offer (销售品供应商ID); datatype xsd:string. |
| offer_sys_name | 销售品系统名称 | offer sys name；offer system name | string |  | System-level name of the offer (销售品系统名称); datatype xsd:string. |
| offer_sys_nbr | 销售品系统编码 | offer sys nbr；offer system number | string |  | System-level code/number of the offer (销售品系统编码); datatype xsd:string. |
| offer_sys_py_name | 销售品系统PY名称 | offer sys py name；offer system pinyin name | string |  | Pinyin (PY) system name of the offer (销售品系统PY名称); datatype xsd:string. |
| offer_sys_type | 销售品系统类型 | offer sys type；offer system type | string |  | System-level type classification of the offer (销售品系统类型); datatype xsd:string. |
| offer_type | 销售品类型 | offer type | string |  | Categorical type of the offer (销售品类型); datatype xsd:string. |
| price_plan_id | 价格计划ID | price plan id | integer |  | Identifier of the price plan associated with the offer (价格计划ID); mandatory; datatype xsd:integer. |
| remark | 备注 | remark | string |  | Free-text remark for the offer (备注); datatype xsd:string. |
| shard1 | 分片键1 | shard1 | integer |  | First sharding key (分片键1); datatype xsd:integer. |
| shard2 | 分片键2 | shard2 | integer |  | Second sharding key (分片键2); datatype xsd:integer. |
| status_cd | 状态 | status cd；status code | string |  | Status code of the offer (状态); datatype xsd:string. |
| status_date | 状态时间 | status date | dateTime |  | Timestamp of the last status change (状态时间); mandatory; datatype xsd:datetime. |
| tenant_id | 租户ID | tenant id | integer |  | Identifier of the tenant owning the offer (租户ID); datatype xsd:integer. |
| update_date | 更新时间 | update date | dateTime |  | Last update timestamp of the offer (更新时间); mandatory; datatype xsd:datetime. |
| update_staff | 更新工号 | update staff | integer |  | Staff identifier that last updated the offer (更新工号); mandatory; datatype xsd:integer. |
| use_version | 使用版本号 | use version | string |  | Version number in use (使用版本号); mandatory; datatype xsd:string. |
| value_added_flag | 增值服务标志 | value added flag | string |  | Flag indicating whether the offer is a value-added service (增值服务标志); datatype xsd:string. |
