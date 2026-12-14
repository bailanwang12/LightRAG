# 数据表：批量任务配置表(batch_task_config)

- 物理表名：batch_task_config
- 中文名：批量任务配置表；英文名：Batch Task Config
- 所属系统：物联网连接管理平台
- 用途：Configuration record for a batch task (source table 'batch_task_config', 批量任务配置表). Holds per-task-type execution parameters such as thread limits, retry limits, page size, priority and sharding.
- 主键：config_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| CREATE_DATE | 创建时间 | CREATE DATE；creation date | dateTime |  | Creation timestamp (CREATE_DATE, 创建时间). |
| CREATE_STAFF | 创建人 | CREATE STAFF；created by staff | integer |  | Identifier of the creating staff member (CREATE_STAFF, 创建人). |
| UPDATE_DATE | 更新时间 | UPDATE DATE；update date | dateTime |  | Last update timestamp (UPDATE_DATE, 更新时间). |
| UPDATE_STAFF | 更新人 | UPDATE STAFF；updated by staff | integer |  | Identifier of the staff member who last updated the record (UPDATE_STAFF, 更新人). |
| busi_type | 业务类型 | busi type；business type | integer |  | Business type (busi_type, 业务类型). Integer-valued categorical code; consult source documentation for value meanings. |
| config_id | 配置ID | config id | integer | 主键 | Primary key. Configuration identifier (config_id, 配置ID). |
| page_size | 页大小 | page size | integer |  | Page size for paged processing (page_size, 页大小). |
| query_id | 查询标识 | query id | integer |  | Query identifier (query_id, 查询标识). |
| remark | 备注 | remark | string |  | Free-text remark for the record (remark, 记录备注信息). |
| retry_max | 最大重试次数 | retry max；max retry count | integer |  | Maximum number of retries (retry_max, 最大重试次数). |
| shard | 分片键 | shard；shard key | integer |  | Sharding key (shard, 分片键). 源系统注释：分片键，对应create_staff |
| task_priority | 优先级 | task priority | integer |  | Task priority (task_priority, 优先级). Integer-valued ordinal code; consult source documentation for value meanings. |
| task_type | 任务类型 | task type | integer |  | Task type (task_type). Integer-valued categorical code; consult source documentation for value meanings. 源系统注释：1 导出 2 受理 3 批量查询 |
| thread_max | 任务最大线程数 | thread max；max thread count | integer |  | Maximum number of threads for the task (thread_max, 任务最大线程数). |
| weight | 任务权重 | weight；task weight | integer |  | Task weight (weight, 任务权重). Integer-valued weighting factor for scheduling. |
