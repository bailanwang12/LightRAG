# 数据表：批量查询实例(batch_query_inst)

- 物理表名：batch_query_inst
- 中文名：批量查询实例；英文名：Batch Query Inst；Batch Query Instance
- 所属系统：物联网连接管理平台
- 用途：An execution instance of a batch query, recording its lifecycle from start through status transitions to result file generation. Corresponds to source table 'batch_query_inst' (批量查询实例).
- 主键：query_inst_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| busi_type | 业务类型 | busi type；business type | string |  | Categorical business type of the batch query (业务类型). |
| corp_id | 企业客户 | corp id；corporate customer identifier | integer |  | Identifier of the enterprise customer owning the batch query (企业客户). |
| create_date | 创建时间 | create date | dateTime |  | Timestamp when the instance record was created (创建时间). |
| create_user | 创建账户 | create user | integer |  | Identifier of the account that created the instance (创建账户). |
| file_type | 输出文件类型 | file type | string |  | Categorical output file type of the result (输出文件类型). |
| progress | 完成进度 | progress | string |  | Completion progress of the batch query instance (完成进度). |
| query_id | 查询标识 | query id；query identifier | integer |  | Identifier of the batch query definition this instance executes (查询标识). |
| query_inst_id | 查询实例标识 | query inst id；query instance identifier | integer | 主键 | Primary key. Unique identifier of the batch query instance (查询实例标识). |
| remark | 备注 | remark | string |  | Free-text remark for the batch query instance (备注). |
| result_file | 结果文件 | result file | string |  | Reference to the generated result file (结果文件). |
| sale_city_id | 销售单位 | sale city id；sale city identifier | integer |  | Identifier of the sales unit / city associated with the batch query (销售单位). |
| shard | 分片键 | shard | integer |  | Sharding key used for data partitioning (分片键). |
| source | 下载来源 | source | string |  | Categorical download source of the batch query (下载来源). |
| start_date | 开始时间 | start date | dateTime |  | Timestamp when the batch query instance started execution (开始时间). |
| status_cd | 处理状态 | status cd；status code | string |  | Categorical processing status code of the instance (处理状态). |
| status_date | 状态时间 | status date | dateTime |  | Timestamp of the most recent status transition (状态时间). |
