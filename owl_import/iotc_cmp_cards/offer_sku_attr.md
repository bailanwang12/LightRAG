# 数据表：国家配置表(offer_sku_attr)

- 物理表名：offer_sku_attr
- 中文名：国家配置表；英文名：Offer Sku Attr；Offer SKU Attribute
- 所属系统：物联网连接管理平台
- 用途：Attribute (key/value) attached to an offer SKU. Source table 'offer_sku_attr' (国家配置表). Each row associates a sku_id with an attribute identifier (attr_id) and its value (attr_value); attr_value holds a list of two-letter country codes.
- 主键：sku_id、attr_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| attr_id | 属性ID | attr id；Attribute ID | string | 主键 | Identifier of the attribute (column offer_sku_attr.attr_id, VARCHAR(64), not null). Part of the composite key together with sku_id. 源系统注释：88220 |
| attr_value | 属性值 | attr value；Attribute Value | string |  | Value of the attribute (column offer_sku_attr.attr_value, VARCHAR(256), not null). For country configuration attributes this holds a list of two-letter country codes. |
| sku_id | SKU ID | sku id；SKU ID | integer | 主键 | Identifier of the offer SKU this attribute belongs to (column offer_sku_attr.sku_id, BIGINT UNSIGNED, primary key, not null). Part of the composite key together with attr_id. |
