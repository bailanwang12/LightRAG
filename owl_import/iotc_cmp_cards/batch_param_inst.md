# 数据表：批量查询参数实例(batch_param_inst)

- 物理表名：batch_param_inst
- 中文名：批量查询参数实例；英文名：Batch Param Inst
- 所属系统：物联网连接管理平台
- 用途：批量查询参数实例，记录某个查询实例下具体参数编码对应的参数值。
- 主键：param_inst_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date；batch param inst create date | dateTime |  | Column batch_param_inst.create_date; datatype xsd:datetime. Timestamp when the record was created. |
| create_user | 创建账户 | create user；batch param inst create user | integer |  | Column batch_param_inst.create_user; datatype xsd:integer. Account identifier that created the record. |
| param_code | 参数编码 | param code；batch param inst param code | string |  | Column batch_param_inst.param_code; datatype xsd:string. Parameter code identifying which parameter (as defined in batch_param) this instance value corresponds to. |
| param_inst_id | 查询参数实例标识 | param inst id；batch param inst param inst id | integer | 主键 | Column batch_param_inst.param_inst_id; datatype xsd:integer. Primary key identifier of the parameter instance. |
| param_value | 参数值 | param value；batch param inst param value | string |  | Column batch_param_inst.param_value; datatype xsd:string. The concrete value supplied for the parameter in this instance. |
| query_inst_id | 查询实例标识 | query inst id；batch param inst query inst id | integer |  | Column batch_param_inst.query_inst_id; datatype xsd:integer. References the batch query instance this parameter value belongs to. |
| shard | 分片键 | shard；batch param inst shard | integer |  | Column batch_param_inst.shard; datatype xsd:integer. Sharding key used for horizontal partitioning of the record. |
