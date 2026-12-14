# 数据表：产品实例合约到期记录(prod_inst_contract_expire_record)

- 物理表名：prod_inst_contract_expire_record
- 中文名：产品实例合约到期记录；英文名：Prod Inst Contract Expire Record；Product Instance Contract Expire Record
- 所属系统：物联网连接管理平台
- 用途：Record of a product instance contract expiration event and its push/notification status to an external target. Each row represents one expiration record for a product instance (prod_inst_id), identified by id.
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date | dateTime |  | Timestamp when the record was created (column create_date, 创建时间). Not null. |
| id | 记录ID | id；record id | integer | 主键 | Primary key identifier of the contract expire record (column id, BIGINT UNSIGNED). Unique per record. |
| prod_inst_id | 产品实例ID | prod inst id；product instance id | integer |  | Identifier of the product instance whose contract expired (column prod_inst_id, 产品实例id). Not null. |
| push_status_cd | 推送状态 | push status cd；push status code | string |  | Categorical push status code (column push_status_cd): '0' = not pushed (未推送), '1' = push succeeded (推送成功), '2' = push failed (推送失败). Not null. |
| push_target | 推送目标 | push target | string |  | Destination to which the expiration record is pushed (column push_target). Not null. |
| push_target_type | 推送目标类型 | push target type | string |  | Type/category of the push target (column push_target_type). Not null. |
| remark | 备注 | remark | string |  | Free-text remark for the record (column remark, 备注). Nullable. |
| shard1 | 产品实例分片键 | shard1；product instance shard key | integer |  | Sharding key for the product instance (column shard1, 产品实例分片键). Nullable. |
| update_date | 更新时间 | update date | dateTime |  | Timestamp when the record was last updated (column update_date, 更新时间). Not null. |
