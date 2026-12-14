# 数据表：系统资料表(sys_document)

- 物理表名：sys_document
- 中文名：系统资料表；英文名：Sys Document；System Document
- 所属系统：物联网连接管理平台
- 用途：A system document record (系统资料表). Represents a stored document such as a system help document, identified by doc_id.
- 主键：doc_id
- 记录子集 有效文档(sys_document子集)：A SysDocument whose status_cd is '1000' (有效 / valid).
- 记录子集 无效文档(sys_document子集)：A SysDocument whose status_cd is '1100' (无效 / invalid).
- 记录子集 系统帮助文档(sys_document子集)：A specialization of SysDocument whose doc_type is '1000' (系统帮助文档).

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_staff | 创建人 | create staff；creator staff id | integer |  | Identifier of the staff member who created the record (创建人); datatype xsd:integer. |
| create_time | 创建时间 | create time；creation time | dateTime |  | Timestamp when the record was created (创建时间); datatype xsd:datetime. |
| doc_desc | 文档描述 | doc desc；document description | string |  | Document description (文档描述); datatype xsd:string. |
| doc_id | 文档ID | doc id；document id | integer | 主键 | Primary key doc_id (文档id); datatype xsd:integer. Uniquely identifies a SysDocument. |
| doc_name | 文档名称 | doc name；document name | string |  | Document name (文档名称); datatype xsd:string. |
| doc_type | 文档类型 | doc type；document type | string |  | Document type code (文档类型); datatype xsd:string. Categorical encoding: '1000' = system help document (系统帮助文档). |
| doc_url | 文档路径 | doc url；document path | string |  | Document storage path/URL (文档路径); datatype xsd:string. |
| remark | 备注 | remark | string |  | Free-text remark (备注); datatype xsd:string. |
| remark1 | 备注1 | remark1；reserved remark 1 | string |  | Reserved remark field 1 (备注1，预留字段); datatype xsd:string. |
| remark2 | 备注2 | remark2；reserved remark 2 | string |  | Reserved remark field 2 (备注2，预留字段); datatype xsd:string. |
| remark3 | 备注3 | remark3；reserved remark 3 | string |  | Reserved remark field 3 (备注3，预留字段); datatype xsd:string. |
| remark4 | 备注4 | remark4；reserved remark 4 | string |  | Reserved remark field 4 (备注4，预留字段); datatype xsd:string. |
| remark5 | 备注5 | remark5；reserved remark 5 | string |  | Reserved remark field 5 (备注5，预留字段); datatype xsd:string. |
| status_cd | 状态 | status cd；status code | string |  | Status code (状态); datatype xsd:string. Categorical encoding: '1000' = valid (有效), '1100' = invalid (无效). |
| update_staff | 更新人 | update staff；updater staff id | integer |  | Identifier of the staff member who last updated the record (更新人); datatype xsd:integer. |
| update_time | 更新时间 | update time | dateTime |  | Timestamp when the record was last updated (更新时间); datatype xsd:datetime. |
