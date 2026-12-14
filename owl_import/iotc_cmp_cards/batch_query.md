# 数据表：批量查询(batch_query)

- 物理表名：batch_query
- 中文名：批量查询；英文名：Batch Query
- 所属系统：物联网连接管理平台
- 用途：A reusable batch query definition from the source table 'batch_query'. Describes a parameterized query template, its result/file rendering templates, and parsing configuration (delimiter, start position, column count, max rows).
- 源系统表注释：批量查询
- 主键：query_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| busi_type | 业务类型 | busi type；business type | string |  | Business type categorizing the batch query (source column batch_query.busi_type). |
| col_num | 查询行参数列数 | col num；column number | integer |  | Number of columns expected in the input data (source column batch_query.col_num). |
| create_date | 创建时间 | create date | dateTime |  | Creation timestamp of the batch query (source column batch_query.create_date). |
| create_user | 创建账户 | create user | integer |  | Identifier of the account that created the batch query (source column batch_query.create_user). |
| delimiter | 分隔符 | delimiter | string |  | Field delimiter used when parsing input files (source column batch_query.delimiter). 源系统注释：分隔符(当文件类型为txt时，分隔符需要设置) |
| field1 | 预留字段1 | field1；reserved field 1 | string |  | Reserved extension field 1 (source column batch_query.field1). |
| field2 | 预留字段2 | field2；reserved field 2 | string |  | Reserved extension field 2 (source column batch_query.field2). |
| field3 | 预留字段3 | field3；reserved field 3 | string |  | Reserved extension field 3 (source column batch_query.field3). |
| file_tmpl | 输出文件名 | file tmpl；file template | string |  | Template used to render output files (source column batch_query.file_tmpl). |
| file_type | 输出文件类型 | file type | string |  | Output file type of the batch query (source column batch_query.file_type). |
| max_num | 查询行上限 | max num；max number | integer |  | Maximum number of rows/records processed per batch (source column batch_query.max_num). |
| query_desc | 批量查询描述 | query desc；query description | string |  | Description of the batch query (source column batch_query.query_desc). |
| query_id | 查询标识 | query id | integer | 主键 | Primary key identifier of the batch query (source column batch_query.query_id). |
| query_name | 批量查询名称 | query name | string |  | Human-readable name of the batch query (source column batch_query.query_name). |
| query_tmpl | 查询模版 | query tmpl；query template | string |  | Template text used to build the query (source column batch_query.query_tmpl). |
| result_tmpl | 输出模版 | result tmpl；result template | string |  | Template used to render query results (source column batch_query.result_tmpl). |
| start_pos | 查询行参数开始位置 | start pos；start position | integer |  | Starting position for parsing input data (source column batch_query.start_pos). |
| sys_source | 查询系统来源 | sys source；system source | integer |  | Integer code identifying the originating system of the batch query (source column batch_query.sys_source). |
| threshold | 压缩阀值 | threshold | integer |  | Threshold value controlling batch execution (source column batch_query.threshold). |
