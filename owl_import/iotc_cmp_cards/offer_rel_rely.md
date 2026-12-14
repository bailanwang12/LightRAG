# 数据表：销售品关系表(offer_rel_rely)

- 物理表名：offer_rel_rely
- 中文名：销售品关系表；英文名：Offer Rel Rely；Offer Relationship Dependency
- 所属系统：物联网连接管理平台
- 用途：Represents a dependency/relationship between two offers (A-side and Z-side), including relationship type, applicable role, validity period, region, channel and customer scoping. Derived from source table 'offer_rel_rely' (销售品关系表).
- 主键：offer_rel_id
- 外键（本表引用其他表）：
  - offer_rel_rely.role_id = role.role_id（角色(role)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| CREATE_DATE | 创建时间 | CREATE DATE；create date | dateTime |  | Record creation timestamp (创建时间). |
| CREATE_STAFF | 创建人 | CREATE STAFF；create staff | integer |  | Identifier of the user who created the record (创建人). |
| CRT_VERSION | 创建版本号 | CRT VERSION；create version | string |  | Creation version number (创建版本号). |
| DISP_ORDER | 显示顺序 | DISP ORDER；display order | integer |  | Display/ordering value (disp订购). |
| REMARK | 备注 | REMARK；remark | string |  | Free-text remark (备注). |
| SHARD1 | 分片键1 | SHARD1；shard key 1 | integer |  | Sharding key 1 (分片键1). |
| SHARD2 | 分片键2 | SHARD2；shard key 2 | integer |  | Sharding key 2 (分片键2). |
| STATUS_DATE | 状态时间 | STATUS DATE；status date | dateTime |  | Timestamp of the last status change (状态时间). |
| TENANT_ID | 租户ID | TENANT ID；tenant id | integer |  | Tenant identifier (租户id). |
| UPDATE_DATE | 更新时间 | UPDATE DATE；update date | dateTime |  | Record last-update timestamp (更新时间). |
| UPDATE_STAFF | 更新人 | UPDATE STAFF；update staff | integer |  | Identifier of the user who last updated the record (更新人). |
| USE_VERSION | 使用版本 | USE VERSION；use version | string |  | Version in use (使用版本). |
| a_offer_id | A端销售品标识 | a offer id；A-side offer id | integer |  | Identifier of the A-side (source) offer in the relationship (A端销售品标识). |
| address_id | 供应商ID | address id；supplier address id | string |  | Supplier id; default 0 means generic (供应商id，默认0表示通用). 源系统注释：供应商id 默认0表示通用 |
| apply_region_id | 适用区域范围 | apply region id；applicable region id | integer |  | Region scope in which the relationship applies (记录适用的区域范围). |
| channel | 渠道 | channel | string |  | Channel to which the relationship applies (渠道). |
| eff_date | 生效时间 | eff date；effective date | dateTime |  | Effective start time of the relationship (关联关系的生效时间). |
| exp_date | 失效时间 | exp date；expiration date | dateTime |  | Expiration time of the relationship (关联关系的失效时间). |
| ext_cust_id | 外部客户编码 | ext cust id；external customer id | string |  | External customer code; default 0 means generic (外部客户编码，默认0表示通用). 源系统注释：外部客户编码 默认0表示通用 |
| limit_count_id | 限制数量标识 | limit count id | string |  | Identifier of the quantity-limit rule applicable when the relationship type is optional (可选时记录限制数量标识，引用对象构成数量限制规则表). |
| offer_rel_id | 销售品关系主键 | offer rel id；offer relationship id | integer | 主键 | Primary key of the offer relationship (销售品关系主键). Unique identifier for each dependency row. |
| rel_type | 关系类型 | rel type；relationship type | integer |  | Categorical integer encoding the relationship type (关系类型, LOVB=OFF-0006). Known values: 100000 optional dependency (可选依赖), 110000 mandatory dependency (强制依赖), 120000 default dependency (默认依赖), 200000 mutual exclusion (互斥), 300000 upgrade (升级), 400000 replacement (替换), 500000 recommendation (推荐), 600000 continuation (接续). |
| status_cd | 状态 | status cd；status code | string |  | Status code of the relationship (状态). |
| use_cust_id | 终端客户ID | use cust id；use customer id | integer |  | Terminal customer id; default 0 means generic (终端客户id，默认0表示通用). 源系统注释：终端客户id 默认0表示通用 |
| z_offer_id | Z端销售品标识 | z offer id；Z-side offer id | integer |  | Identifier of the Z-side (target) offer in the relationship (Z端销售品标识). |
| role_id | 角色标识 | offer rel rely has Role；has role | integer | 外键→role.role_id | Role associated with this offer relationship (角色标识). Foreign key from offer_rel_rely.role_id to role.role_id. |
