# 数据表：批量模板字段关系表(cmp_battmpl_field)

- 物理表名：cmp_battmpl_field
- 中文名：批量模板字段关系表；英文名：Cmp Battmpl Field；Batch Template Field Relation
- 所属系统：物联网连接管理平台
- 用途：Association between a batch template (cmp_batch_template) and a batch field definition (cmp_batch_field), capturing ordering, default/nullable/needed flags, and business conversion rules for the field within the template.
- 源系统表注释：批量模板字段关系表
- 主键：tmpl_field_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| action_trans | 业务转换规则 | action trans；business conversion rule | string |  | Business conversion rule mapping Excel action codes to service identifiers, encoded as 'code=serviceId' pairs joined by '#' (e.g. 1=1031000116#2=1031000118#3=1031000118). 源系统注释：业务转换规则字段用于记录当前模板对应字段是否涉及业务转换，业务转换即通过excel录入字段类型转换成对应的服务提供标识，例如达量断网业务，excel录入的action字段为，表示新增，2表示修改，3表示删除，则该字段配置为 1=1031000116#2=1031000118#3=1031000118 |
| create_date | 创建时间 | create date；creation date | dateTime |  | Timestamp when the record was created (cmp_battmpl_field.create_date). |
| create_staff | 创建人 | create staff；created by staff id | integer |  | Identifier of the staff member who created the record (cmp_battmpl_field.create_staff). |
| default_value | 默认值 | default value | string |  | Default value applied to the field when none is supplied (cmp_battmpl_field.default_value). |
| field_id | 字段ID | field id | integer |  | Reference to the batch field definition (cmp_battmpl_field.field_id); corresponds to cmp_batch_field.field_id. |
| field_index | 字段排序 | field index；field order index | integer |  | Ordinal position of the field within the template (cmp_battmpl_field.field_index); lower values appear earlier. |
| is_default | 是否默认 | is default；is default flag | integer |  | Categorical integer flag indicating whether the field has a default value (cmp_battmpl_field.is_default). Encoding: 0 = no default, 1 = has default. |
| is_needed | 是否需要 | is needed；is required flag | integer |  | Categorical integer flag indicating whether the field is mandatory (cmp_battmpl_field.is_needed). Encoding: 0 = optional, 1 = required. |
| is_nullable | 是否为空 | is nullable；is nullable flag | integer |  | Categorical integer flag indicating whether the field may be left empty (cmp_battmpl_field.is_nullable). Encoding: 0 = not nullable, 1 = nullable. |
| status_cd | 状态编码 | status cd；status code | string |  | Status code of the template-field relation (cmp_battmpl_field.status_cd). |
| status_date | 状态时间 | status date | dateTime |  | Timestamp when the status code was last set (cmp_battmpl_field.status_date). |
| tmpl_field_id | 模板字段ID | tmpl field id；template field id | integer | 主键 | Primary key. Unique identifier of the template-field relation row (cmp_battmpl_field.tmpl_field_id). |
| tmpl_id | 模板ID | tmpl id；template id | integer |  | Reference to the owning batch template (cmp_battmpl_field.tmpl_id); corresponds to cmp_batch_template.tmpl_id. |
| update_date | 更新时间 | update date | dateTime |  | Timestamp when the record was last updated (cmp_battmpl_field.update_date). |
| update_staff | 更新人 | update staff；updated by staff id | integer |  | Identifier of the staff member who last updated the record (cmp_battmpl_field.update_staff). |
