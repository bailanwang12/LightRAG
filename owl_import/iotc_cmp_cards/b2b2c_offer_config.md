# 数据表：B2B2C主套餐配置表(b2b2c_offer_config)

- 物理表名：b2b2c_offer_config
- 中文名：B2B2C主套餐配置表；英文名：B2b2c Offer Config；B2B2C Main Offer Configuration
- 所属系统：物联网连接管理平台
- 用途：Configuration of B2B2C main offers (主套餐配置). Each row binds an offer to a category/type and carries an attribute key-value pair (attr_id/attr_name/attr_value) plus audit metadata.
- 源系统表注释：B2B2C主套餐配置表
- 主键：config_id
- 外键（本表引用其他表）：
  - b2b2c_offer_config.offer_id = offer.offer_id（销售品/优惠方案(offer)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| attr_id | 套餐属性标识 | attr id；attribute id | integer |  | Identifier of the offer attribute key (attr_id, BIGINT). |
| attr_name | 属性标识名称 | attr name；attribute name | string |  | Name of the offer attribute key (attr_name, VARCHAR(256)). |
| attr_value | 套餐属性值 | attr value；attribute value | string |  | Value of the offer attribute (attr_value, VARCHAR(256)). |
| config_id | 主键 | config id | integer | 主键 | Primary key of the B2B2C offer configuration row (config_id, BIGINT). |
| create_staff | 创建人 | create staff | integer |  | Identifier of the staff member who created the row (create_staff, BIGINT). |
| create_time | 创建时间 | create time | dateTime |  | Creation timestamp of the row (create_time, DATETIME). |
| offer_category | 套餐类别 | offer category | string |  | Category of the offer (offer_category, VARCHAR(128)). |
| offer_name | 套餐名称 | offer name | string |  | Denormalized name of the referenced offer (offer_name, VARCHAR(128)). |
| offer_type | 套餐类型 | offer type | string |  | Offer type code (offer_type, VARCHAR(128)). Categorical encoding: '11' = main offer (主套餐), '12' = optional package (可选包). 源系统注释：套餐类型 11:主套餐,12:可选包 |
| remark | 备注 | remark | string |  | Free-text remark (remark, VARCHAR(255)). |
| remark1 | 预留备注1 | remark1；remark 1 (reserved) | string |  | Reserved free-text remark field (remark1, VARCHAR(255)); documented as a reserved field. |
| update_staff | 更新人 | update staff | integer |  | Identifier of the staff member who last updated the row (update_staff, BIGINT). |
| update_time | 更新时间 | update time | dateTime |  | Last-update timestamp of the row (update_time, DATETIME). |
| offer_id | 套餐ID | b2b2c offer config has Offer；has offer | integer | 外键→offer.offer_id | Foreign-key relationship from b2b2c_offer_config.offer_id to offer.offer_id, linking the configuration to its referenced offer. |
