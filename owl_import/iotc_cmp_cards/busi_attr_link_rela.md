# 数据表：属性联动关系表(busi_attr_link_rela)

- 物理表名：busi_attr_link_rela
- 中文名：属性联动关系表；英文名：Busi Attr Link Rela；Business Attribute Linkage Relation
- 所属系统：物联网连接管理平台
- 用途：Attribute linkage relation table (属性联动关系表). Records linkage rules between a source attribute (a_*) and a target attribute (z_*) for a service offer, including editability, display, nullability and default value settings.
- 主键：busi_attr_link_rela_id
- 外键（本表引用其他表）：
  - busi_attr_link_rela.service_offer_id = service_offer.service_offer_id（受理业务类型配置(service_offer)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| a_attr_id | 源属性ID | a attr id；source attribute ID | integer |  | Attribute ID of the source side (属性ID). |
| a_attr_value | 源属性值 | a attr value；source attribute value | string |  | Source attribute value; multiple values are separated by the '/' character (多个属性值以/号分割). |
| a_id | 源对象ID | a id；source object ID | integer |  | Internal identifier uniquely identifying the source product/service (用于唯一标识产品/服务的内部编号). |
| a_type | 源对象类型 | a type；source object type | string |  | Categorical code for the source object type: 1000 = sales offer (销售品), 2000 = product (产品). 源系统注释：1000:销售品 2000:产品 |
| busi_attr_link_rela_id | 二次业务属性关联ID | busi attr link rela id；business attribute linkage relation ID | integer | 主键 | Primary key. Secondary business attribute association ID (二次业务属性关联ID). |
| cust_id | 终端客户标识 | cust id；customer ID | integer |  | Terminal customer identifier (终端客户标识). |
| ext_cust_id | 外部客户ID | ext cust id；external customer ID | string |  | External customer identifier (外部客户ID). |
| is_display | 是否显示 | is display；is display flag | string |  | Flag indicating whether the target attribute is displayed (是否显示). |
| is_edit | 是否可编辑 | is edit；is editable flag | string |  | Flag indicating whether the target attribute is editable (是否可编辑). |
| is_null | 是否为空 | is null；is nullable flag | string |  | Flag indicating whether the target attribute may be null (是否为空). |
| remark | 备注 | remark | string |  | Record remark information (记录备注信息). |
| shard1 | 分片键1 | shard1；shard key 1 | integer |  | Sharding key 1; fixed value -1 (分片键1，固定值-1). 源系统注释：分片键1，固定值-1。 |
| shard2 | 分片键2 | shard2；shard key 2 | integer |  | Sharding key 2; fixed value -1 (分片键2，固定值-1). 源系统注释：分片键2，固定值-1。 |
| status_cd | 状态 | status cd；status code | string |  | Status code of the record (状态). |
| supplier_id | 供应商ID | supplier id；supplier ID | string |  | Supplier identifier (供应商id). |
| tenant_id | 租户标识 | tenant id；tenant ID | integer |  | Tenant identifier (租户标识). |
| z_attr_id | 目标属性ID | z attr id；target attribute ID | integer |  | Attribute ID of the target side (属性ID). |
| z_attr_value | 目标属性值 | z attr value；target attribute value | string |  | Target attribute value; multiple values are separated by the '/' character (多个属性值以/号分割). |
| z_default_value | 目标默认值 | z default value；target default value | string |  | Default value applied to the target attribute (默认值). |
| z_id | 目标对象ID | z id；target object ID | integer |  | Internal identifier uniquely identifying the target product/service (用于唯一标识产品/服务的内部编号). |
| z_type | 目标对象类型 | z type；target object type | string |  | Categorical code for the target object type: 1000 = sales offer (销售品), 2000 = product (产品). 源系统注释：1000:销售品 2000:产品 |
| service_offer_id | 服务ID | busi attr link rela has Service Offer；has service offer | integer | 外键→service_offer.service_offer_id | Foreign-key relationship from busi_attr_link_rela.service_offer_id to service_offer.service_offer_id (服务ID). |
