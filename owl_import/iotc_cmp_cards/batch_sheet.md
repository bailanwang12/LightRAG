# 数据表：批量查询sheet(batch_sheet)

- 物理表名：batch_sheet
- 中文名：批量查询sheet；英文名：Batch Sheet
- 所属系统：物联网连接管理平台
- 用途：A batch query sheet definition. Represents one sheet (identified by query_id + sheet_id) within a batch query, describing its name, extraction URL, output layout and business type. Source table comment: 批量查询sheet.
- 主键：query_id、sheet_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| OUTPUT_TITLES | 输出标题 | OUTPUT TITLES；output titles | string |  | Output titles (输出标题) for the sheet. Nullable. Datatype xsd:string. |
| busi_type | 业务类型 | busi type；business type | string |  | Business type (业务类型) of the sheet. Datatype xsd:string. |
| create_date | 创建时间 | create date | dateTime |  | Creation timestamp (创建时间). Datatype xsd:datetime. |
| create_user | 创建账户 | create user | integer |  | Identifier of the account that created the record (创建账户). Datatype xsd:integer. |
| output_fields | 输出属性列 | output fields | string |  | Output attribute columns (输出属性列); multiple columns are separated by the delimiter '/#/'. Datatype xsd:string. 源系统注释：输出属性列,多列以分隔符“/#/”隔开 |
| query_id | 查询标识 | query id | integer | 主键 | Query identifier (查询标识). Part of the composite primary key of batch_sheet; groups the sheets belonging to the same batch query. Datatype xsd:integer. |
| query_url | 提数地址 | query url | string |  | Data extraction address (提数地址) for the sheet. Datatype xsd:string. |
| sheet_id | sheet序号 | sheet id | integer | 主键 | Sheet ordinal (sheet序号), starting from 0 and incrementing. Part of the composite primary key of batch_sheet. Datatype xsd:integer. 源系统注释：sheet序号(从0开始递增) |
| sheet_name | sheet名称 | sheet name | string |  | Sheet name (sheet名称), expected to match the query type. Datatype xsd:string. 源系统注释：sheet名称(与查询类型一致) |
| start_pos | 输出首行位置 | start pos；start position | integer |  | Position of the first output row (输出首行位置). Datatype xsd:integer. |
