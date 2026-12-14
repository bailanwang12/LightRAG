# 数据表：销售品角色表(offer_rel_role)

- 物理表名：offer_rel_role
- 中文名：销售品角色表；英文名：Offer Rel Role；Offer Relationship Role
- 所属系统：物联网连接管理平台
- 用途：Sales offer relationship role (销售品角色表). Represents a role definition used within offer relationships, including hierarchical parent roles, quantity bounds, managing region, and lifecycle/audit metadata.
- 主键：role_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date | dateTime |  | Creation timestamp of the record (创建时间). |
| create_staff | 创建人 | create staff | integer |  | Identifier of the staff member who created the record (创建人). |
| crt_version | 创建版本号 | crt version；create version | string |  | Creation version number of the record (创建版本号). |
| disp_order | 显示顺序 | disp order；display order | integer |  | Ordinal display/ordering value for the role (disp订购). Integer ordinal used for presentation ordering. |
| manage_region_id | 管理区域ID | manage region id | integer |  | Managing region of the product relationship role, e.g. provincial or group-level region (记录产品关系角色的管理区域，如省级区域、集团级区域). |
| max_num | 角色数量上限 | max num；max number | integer |  | Upper bound on the number of role instances (角色数量上限). |
| min_num | 角色数量下限 | min num；min number | integer |  | Lower bound on the number of role instances (角色数量下限). |
| par_role_id | 上级角色ID | par role id；parent role id | integer |  | Identifier of the parent role (上级角色标识). References another role in the same role hierarchy; used to model role specialization. |
| remark | 备注 | remark | string |  | Free-text remark for the record (备注). |
| role_cd | 角色编码 | role cd；role code | string |  | Internal role code used by IT implementation (记录角色编码，IT内部实现用到). |
| role_id | 角色主键 | role id | integer | 主键 | Primary key of the offer relationship role (角色主键). Unique identifier for a role definition. |
| role_name | 角色名称 | role name | string |  | Human-readable name of the role (记录角色名称). |
| shard1 | 分片键1 | shard1；shard key 1 | integer |  | First sharding key (分片键1). |
| shard2 | 分片键2 | shard2；shard key 2 | integer |  | Second sharding key (分片键2). |
| status_cd | 状态 | status cd；status code | string |  | Lifecycle status code of the role (状态). Categorical code; interpretation is defined by the source system's status code domain. |
| status_date | 状态时间 | status date | dateTime |  | Timestamp when the current status was set (状态时间). |
| tenant_id | 租户ID | tenant id | integer |  | Tenant identifier for multi-tenancy partitioning (租户id). |
| update_date | 更新时间 | update date | dateTime |  | Last update timestamp of the record (更新时间). |
| update_staff | 更新人 | update staff | integer |  | Identifier of the staff member who last updated the record (更新人). |
| use_version | 使用版本 | use version | string |  | Version number in use (使用版本). |
