# 数据表：产销品关系表(offer_prod_rel)

- 物理表名：offer_prod_rel
- 中文名：产销品关系表；英文名：Offer Prod Rel；Offer Product Relation
- 所属系统：物联网连接管理平台
- 用途：Association entity linking an Offer to a product/role configuration. Represents a sales-offer product relationship record (销售品产品关系). Each row relates an offer (offer_id) to a product (prod_id) and a role (role_id), with validity period and status.
- 源系统表注释：产销品关系表
- 主键：offer_prod_rel_id
- 外键（本表引用其他表）：
  - offer_prod_rel.offer_id = offer.offer_id（销售品/优惠方案(offer)）
  - offer_prod_rel.role_id = role.role_id（角色(role)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| CREATE_DATE | 创建时间 | CREATE DATE；create date | dateTime |  | Timestamp when the record was created (offer_prod_rel.CREATE_DATE). |
| CREATE_STAFF | 创建人 | CREATE STAFF；create staff | integer |  | Identifier of the staff member who created the record (offer_prod_rel.CREATE_STAFF). |
| CRT_VERSION | 创建版本号 | CRT VERSION；create version | string |  | Version string recorded at creation (offer_prod_rel.CRT_VERSION). |
| REMARK | 备注 | REMARK；remark | string |  | Free-text remark for the record (offer_prod_rel.REMARK). |
| SHARD1 | 分片键1 | SHARD1；shard key 1 | integer |  | First sharding key (offer_prod_rel.SHARD1). |
| SHARD2 | 分片键2 | SHARD2；shard key 2 | integer |  | Second sharding key (offer_prod_rel.SHARD2). |
| STATUS_DATE | 状态时间 | STATUS DATE；status date | dateTime |  | Timestamp when the status last changed (offer_prod_rel.STATUS_DATE). |
| TENANT_ID | 租户ID | TENANT ID；tenant identifier | integer |  | Tenant identifier for multi-tenancy partitioning (offer_prod_rel.TENANT_ID). |
| UPDATE_DATE | 更新时间 | UPDATE DATE；update date | dateTime |  | Timestamp when the record was last updated (offer_prod_rel.UPDATE_DATE). |
| UPDATE_STAFF | 更新人 | UPDATE STAFF；update staff | integer |  | Identifier of the staff member who last updated the record (offer_prod_rel.UPDATE_STAFF). |
| USE_VERSION | 使用版本 | USE VERSION；use version | string |  | Version string in use (offer_prod_rel.USE_VERSION). |
| apply_region_id | 适用区域标识 | apply region id；apply region identifier | integer |  | Identifier of the region to which this relationship applies (offer_prod_rel.apply_region_id). |
| componet_type_cd | 计费角色ID | componet type cd；component type code | string |  | Categorical code for the component type of the related product (offer_prod_rel.componet_type_cd). |
| eff_date | 生效时间 | eff date；effective date | dateTime |  | Start of the validity period for this relationship (offer_prod_rel.eff_date). |
| exp_date | 失效时间 | exp date；expiration date | dateTime |  | End of the validity period for this relationship (offer_prod_rel.exp_date). |
| offer_prod_rel_id | 销售品产品关联主键 | offer prod rel id；offer product relation identifier | integer | 主键 | Primary key of the offer-product relationship record (offer_prod_rel.offer_prod_rel_id). |
| par_offer_prod_rel_id | 父销售品产品关联ID | par offer prod rel id；parent offer product relation identifier | integer |  | Reference to the parent offer-product relationship record (offer_prod_rel.par_offer_prod_rel_id), enabling hierarchical grouping of product relations. |
| prod_exist_type | 产品入网限制类型 | prod exist type；product existence type | string |  | Categorical code indicating how the product existence is treated in this relationship (offer_prod_rel.prod_exist_type). 源系统注释：标识产品入网限制，1000:新装  1100:在用 1200:新装&在用 |
| prod_id | 产品ID | prod id；product identifier | integer |  | Identifier of the product referenced by this relationship (offer_prod_rel.prod_id). |
| rel_type | 关系类型 | rel type；relation type | string |  | Categorical code describing the type of product relationship (offer_prod_rel.rel_type). 源系统注释：关系类型   1000：构成 1100：使用 |
| status_cd | 状态 | status cd；status code | string |  | Categorical status code of the relationship record (offer_prod_rel.status_cd). |
| offer_id | 销售品标识 | offer prod rel has Offer；has offer | integer | 外键→offer.offer_id | Links the offer-product relationship to the owning Offer (offer_prod_rel.offer_id -> offer.offer_id). |
| role_id | 角色标识 | offer prod rel has Role；has role | integer | 外键→role.role_id | Links the offer-product relationship to the Role that governs it (offer_prod_rel.role_id -> role.role_id). |
