# 数据表：批量查询项(batch_item_inst)

- 物理表名：batch_item_inst
- 中文名：批量查询项；英文名：Batch Item Inst；Batch Item Instance
- 所属系统：物联网连接管理平台
- 用途：An individual execution item within a batch query instance; represents one row of a batch query to be processed. Source table 'batch_item_inst' (批量查询项).
- 主键：item_inst_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date | dateTime |  | Timestamp when the record was created (创建时间). |
| create_user | 创建账户 | create user | integer |  | Account identifier of the user who created the record (创建账户). |
| handle_times | 处理次数 | handle times | integer |  | Number of times the item instance has been processed (处理次数). |
| item_inst_id | 查询项标识 | item inst id；item instance identifier | integer | 主键 | Primary key. Unique identifier of the batch query item instance (查询项标识). |
| query_inst_id | 查询实例标识 | query inst id；query instance identifier | integer |  | Identifier of the parent batch query instance this item belongs to (查询实例标识). |
| row_params | 查询行参数 | row params；row parameters | string |  | Query row parameters; multiple column values are separated by the delimiter '/#/' (查询行参数). 源系统注释：查询行参数,多列以分隔符“/#/”隔开 |
| shard | 分片键 | shard；shard key | integer |  | Sharding key used to distribute records across shards (分片键). |
| sheet_id | sheet序号 | sheet id；sheet identifier | integer |  | Ordinal index of the sheet within the batch (sheet序号). |
| status_cd | 处理状态 | status cd；status code | string |  | Processing status code of the item instance (处理状态). |
| status_date | 状态时间 | status date | dateTime |  | Timestamp when the current status was set (状态时间). |
| status_reason | 状态原因 | status reason | string |  | Reason or message describing the current status (状态原因). |
