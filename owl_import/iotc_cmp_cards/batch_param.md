# 数据表：批量查询参数(batch_param)

- 物理表名：batch_param
- 中文名：批量查询参数；英文名：Batch Param
- 所属系统：物联网连接管理平台
- 源系统表注释：批量查询参数
- 主键：query_id、param_code

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| col_id | 所在行 | col id；batch param col id | integer |  | Column batch_param.col_id; datatype xsd:integer. Row position of the parameter (source comment: 所在行). |
| create_date | 创建时间 | create date；batch param create date | dateTime |  | Column batch_param.create_date; datatype xsd:datetime. Timestamp when the record was created. |
| create_user | 创建账户 | create user；batch param create user | integer |  | Column batch_param.create_user; datatype xsd:integer. Account that created the record. |
| param_check | 参数验证 | param check；batch param param check | string |  | Column batch_param.param_check; datatype xsd:string. Validation rule applied to the parameter value. |
| param_code | 参数编码 | param code；batch param param code | string | 主键 | Column batch_param.param_code; datatype xsd:string. Code identifying the parameter. Part of the composite primary key. |
| param_convert | 参数值转换 | param convert；batch param param convert | string |  | Column batch_param.param_convert; datatype xsd:string. Conversion rule applied to the parameter value. |
| param_type | 参数类型 | param type；batch param param type | string |  | Column batch_param.param_type; datatype xsd:string. Type of the parameter. |
| query_id | 查询标识 | query id；batch param query id | integer | 主键 | Column batch_param.query_id; datatype xsd:integer. Identifier of the batch query this parameter belongs to. Part of the composite primary key. |
| required | 是否必填 | required；batch param required | integer |  | Column batch_param.required; datatype xsd:integer. Categorical flag indicating whether the parameter is mandatory: 1 = required, 0 = not required. 源系统注释：是否必填(1是，0否) |
| row_id | 所在列 | row id；batch param row id | integer |  | Column batch_param.row_id; datatype xsd:integer. Column position of the parameter (source comment: 所在列). |
