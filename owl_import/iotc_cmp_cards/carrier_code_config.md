# 数据表：运营商编码配置(carrier_code_config)

- 物理表名：carrier_code_config
- 中文名：运营商编码配置；英文名：Carrier Code Config
- 所属系统：物联网连接管理平台
- 用途：理想AC码文件上传运营商编码配置表；每行定义某供应商/地区/国家属性组合下的运营商编码及ICCID长度与补位规则。 Configuration of carrier (operator) codes used for ideal AC-code file uploads; each row defines the ICCID length and padding rules for a supplier/region/nation combination.
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| amend_desc | 补位描述 | amend desc；carrier code config amend desc | string |  | Padding/amendment description (column amend_desc); datatype xsd:string. Nullable. |
| carrier_code | 运营商编码 | carrier code；carrier code config carrier code | string |  | Carrier (network operator) code (column carrier_code); datatype xsd:string. Not null. |
| create_time | 创建时间 | create time；carrier code config create time | dateTime |  | Row creation timestamp (column create_time); datatype xsd:datetime. Not null. |
| iccid_length | ICCID长度 | iccid length；carrier code config iccid length | integer |  | Expected ICCID length (column iccid_length); datatype xsd:integer. Not null; a positive count of digits. |
| id | 主键 | id；carrier code config id | integer | 主键 | Primary key of carrier_code_config (column id); datatype xsd:integer. Uniquely identifies each carrier code configuration row. |
| nation_attr | 国家属性编码 | nation attr；carrier code config nation attr | string |  | Nation attribute code (column nation_attr); datatype xsd:string. Not null. |
| region | 地区名称 | region；carrier code config region | string |  | Region name (column region); datatype xsd:string. Not null. |
| remark | 备注 | remark；carrier code config remark | string |  | Free-text remark (column remark); datatype xsd:string. Nullable. |
| supplier_id | 供应商ID | supplier id；carrier code config supplier id | string |  | Supplier identifier (column supplier_id); datatype xsd:string. Not null. Note: stored as string here, whereas esim_cmp_manage_card.supplier_id is a BIGINT. |
| supplier_name | 供应商名称 | supplier name；carrier code config supplier name | string |  | Supplier name (column supplier_name); datatype xsd:string. Not null. |
