# 数据表：产品关系表(prod_rel)

- 物理表名：prod_rel
- 中文名：产品关系表；英文名：Prod Rel；Product Relationship
- 所属系统：物联网连接管理平台
- 用途：Represents a relationship between products (产销品关系), capturing composition/usage relations, effective/expiration windows, applicable region, and the role played within the relationship.
- 源系统表注释：产品关系表
- 主键：prod_rel_id
- 外键（本表引用其他表）：
  - prod_rel.role_id = role.role_id（角色(role)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| CREATE_DATE | 创建时间 | CREATE DATE；creation date | dateTime |  | Timestamp when the record was created (prod_rel.CREATE_DATE); datatype xsd:datetime. |
| CREATE_STAFF | 创建人 | CREATE STAFF；created by staff | integer |  | Identifier of the staff member who created the record (prod_rel.CREATE_STAFF); datatype xsd:integer. |
| CRT_VERSION | 创建版本号 | CRT VERSION；creation version | string |  | Creation version number of the record (prod_rel.CRT_VERSION); datatype xsd:string. |
| REMARK | 备注 | REMARK；remark | string |  | Free-text remark for the record (prod_rel.REMARK); datatype xsd:string. |
| SHARD1 | 分片键1 | SHARD1；shard key 1 | integer |  | First sharding key (prod_rel.SHARD1); datatype xsd:integer. |
| SHARD2 | 分片键2 | SHARD2；shard key 2 | integer |  | Second sharding key (prod_rel.SHARD2); datatype xsd:integer. |
| STATUS_DATE | 状态时间 | STATUS DATE；status date | dateTime |  | Timestamp of the last status change (prod_rel.STATUS_DATE); datatype xsd:datetime. |
| TENANT_ID | 租户ID | TENANT ID；tenant identifier | integer |  | Tenant identifier for multi-tenancy (prod_rel.TENANT_ID); datatype xsd:integer. |
| UPDATE_DATE | 更新时间 | UPDATE DATE；update date | dateTime |  | Timestamp when the record was last updated (prod_rel.UPDATE_DATE); datatype xsd:datetime. |
| UPDATE_STAFF | 更新人 | UPDATE STAFF；updated by staff | integer |  | Identifier of the staff member who last updated the record (prod_rel.UPDATE_STAFF); datatype xsd:integer. |
| USE_VERSION | 使用版本 | USE VERSION；usage version | string |  | Usage version number of the record (prod_rel.USE_VERSION); datatype xsd:string. |
| a_prod_id | A端产品标识 | a prod id；A-side product identifier | integer |  | Identifier of the A-side product in the relationship (prod_rel.a_prod_id); datatype xsd:integer. |
| address_id | 供应商ID | address id；address identifier | string |  | Address identifier associated with the relationship (prod_rel.address_id); datatype xsd:string. 源系统注释：供应商id 默认0表示通用 |
| apply_region_id | 适用区域标识 | apply region id；applicable region identifier | integer |  | Identifier of the region to which the relationship applies (prod_rel.apply_region_id); datatype xsd:integer. |
| eff_date | 生效时间 | eff date；effective date | dateTime |  | Effective start time of the relationship (prod_rel.eff_date); datatype xsd:datetime. |
| exp_date | 失效时间 | exp date；expiration date | dateTime |  | Expiration time of the relationship (prod_rel.exp_date); datatype xsd:datetime. |
| ext_cust_id | 外部客户编码 | ext cust id；external customer identifier | string |  | External customer identifier associated with the relationship (prod_rel.ext_cust_id); datatype xsd:string. 源系统注释：外部客户编码 默认0表示通用 |
| prod_rel_id | 产品关系标识 | prod rel id；product relationship identifier | integer | 主键 | Primary key of the product relationship (prod_rel.prod_rel_id); datatype xsd:integer. |
| rel_type | 产品关系类型 | rel type；relationship type | string |  | Relationship type (prod_rel.rel_type). Categorical code: 1000 = composition (构成), 1100 = usage (使用). 源系统注释：产品关系类型：主从关系、互斥关系、构成关系、依赖关系等等。 attr_nbr = PRD-0007 100100 可选依赖关系 100300 构成关系 100500 群子关系 100600 主从关系 200000 互斥关系 100000 强制依赖关系 101100 绑定关系 101200 共线关系 101300 代付费关系 101400 同号关系 101500 同前缀关系 |
| status_cd | 状态 | status cd；status code | string |  | Status code of the relationship (prod_rel.status_cd); datatype xsd:string. |
| use_cust_id | 终端客户ID | use cust id；using customer identifier | integer |  | Identifier of the customer using the relationship (prod_rel.use_cust_id); datatype xsd:integer. 源系统注释：终端客户id 默认0表示通用 |
| z_prod_id | Z端产品标识 | z prod id；Z-side product identifier | integer |  | Identifier of the Z-side product in the relationship (prod_rel.z_prod_id); datatype xsd:integer. |
| role_id | 产品关系角色标识 | prod rel has Role；has role | integer | 外键→role.role_id | Foreign-key relationship from prod_rel.role_id to role.role_id; the role played within the product relationship. |
