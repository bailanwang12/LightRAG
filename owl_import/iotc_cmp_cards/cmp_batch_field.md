# 数据表：批量模板字段定义(cmp_batch_field)

- 物理表名：cmp_batch_field
- 中文名：批量模板字段定义；英文名：Cmp Batch Field
- 所属系统：物联网连接管理平台
- 源系统表注释：批量模板字段定义表
- 主键：field_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date | dateTime |  | Column cmp_batch_field.create_date; datatype xsd:datetime. Timestamp when the record was created. |
| create_staff | 创建人 | create staff | integer |  | Column cmp_batch_field.create_staff; datatype xsd:integer. Identifier of the staff member who created the record. |
| field_code | 字段编码 | field code | string |  | Column cmp_batch_field.field_code; datatype xsd:string. Short code identifying the field within a batch template. |
| field_desc | 字段描述 | field desc；field description | string |  | Column cmp_batch_field.field_desc; datatype xsd:string. Description of the field. |
| field_expr | 字段补充 | field expr；field expression | string |  | Column cmp_batch_field.field_expr; datatype xsd:string. Supplementary expression/configuration for the field. |
| field_id | 字段id | field id | integer | 主键 | Column cmp_batch_field.field_id; datatype xsd:integer. Primary key of CmpBatchField; uniquely identifies a batch template field definition. |
| field_name | 字段名称 | field name | string |  | Column cmp_batch_field.field_name; datatype xsd:string. Human-readable name of the field. |
| field_value | 字段值 | field value | string |  | Column cmp_batch_field.field_value; datatype xsd:string. Configured value for the field. |
| status_cd | 状态 | status cd；status code | string |  | Column cmp_batch_field.status_cd; datatype xsd:string. Status code of the field definition. |
| status_date | 状态时间 | status date | dateTime |  | Column cmp_batch_field.status_date; datatype xsd:datetime. Timestamp when the status was last changed. |
| update_date | 更新时间 | update date | dateTime |  | Column cmp_batch_field.update_date; datatype xsd:datetime. Timestamp when the record was last updated. |
| update_staff | 更新人 | update staff | integer |  | Column cmp_batch_field.update_staff; datatype xsd:integer. Identifier of the staff member who last updated the record. |
| value_trans_type | 值翻译类型 | value trans type；value translation type | integer |  | Column cmp_batch_field.value_trans_type; datatype xsd:integer. Integer-valued code indicating the value translation type applied to this field's values; consult source documentation for the meaning of each code. |
