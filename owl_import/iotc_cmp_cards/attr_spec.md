# 数据表：属性规格表(attr_spec)

- 物理表名：attr_spec
- 中文名：属性规格表；英文名：Attr Spec；Attribute Specification
- 所属系统：物联网连接管理平台
- 用途：Attribute specification record describing a business object attribute: its name, description, value type, format, length, default value, range, editability, displayability, nullability, uniqueness, status and versioning. Source table comment: 属性标识对应编码表 (attribute identifier code table).
- 主键：attr_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| ATTR_FORMAT_MSG | 格式提示 | ATTR FORMAT MSG；attribute format message | string |  | Format hint message for the attribute (格式提示). VARCHAR(100), not null. |
| BSN_CODE | BSN编码 | BSN CODE；BSN code | string |  | BSN code (bsn编码). VARCHAR(100), not null. |
| attr_desc | 属性规格描述 | attr desc；attribute description | string |  | Detailed description of the business object attribute specification (业务对象属性规格详细描述). VARCHAR(255), not null. |
| attr_format | 属性值格式 | attr format；attribute format | string |  | Attribute value format as a regular expression, used for value generation and validity checking (属性规格值格式(正则表达式)). VARCHAR(250), not null. |
| attr_id | 属性主键 | attr id；attribute id | integer | 主键 | Primary key of the attribute specification (属性主键). BIGINT(20), not null. |
| attr_length | 属性值长度 | attr length；attribute length | integer |  | Length of the attribute specification value (属性规格值长度). INT(11), not null. |
| attr_name | 属性规格名称 | attr name；attribute name | string |  | Human-readable name of the business object attribute specification (描叙业务对象属性规格名称). VARCHAR(250), not null. |
| attr_nbr | 属性规格编号 | attr nbr；attribute number | string |  | Attribute specification number/name describing the business object attribute (描叙业务对象属性规格名称). VARCHAR(30), not null. |
| attr_value_data_type | 属性值数据类型 | attr value data type；attribute value data type | string |  | Data type of the attribute value when the value category is input type: date, datetime, character, numeric, etc. (LOVB, 属性值数据类型). VARCHAR(20), not null. |
| attr_value_type | 属性值类型 | attr value type；attribute value type | string |  | Attribute value type, e.g. input box or dropdown (LOVE, 属性值类型，如输入框、下拉框). VARCHAR(20), not null. |
| busi_type_id | 业务大类主键 | busi type id；business type id | integer |  | Business category (business type) primary key the attribute belongs to (业务大类主键). BIGINT(20), not null. |
| create_date | 创建时间 | create date | dateTime |  | Timestamp when the record was created (记录创建的时间). DATETIME, not null. |
| create_staff | 创建员工 | create staff | integer |  | Employee who created the record (记录创建的员工). BIGINT(20), not null. |
| crt_version | 创建版本号 | crt version；create version | string |  | Version number at creation (创建版本号). VARCHAR(20), not null. |
| default_value | 默认值 | default value | string |  | Default value of the attribute specification (属性规格默认取值). VARCHAR(255), not null. |
| ext_attr_cd | 外部属性状态 | ext attr cd；external attribute code | string |  | External attribute status/code (外部属性状态). VARCHAR(30), not null. |
| is_dany_attr | 是否动态属性 | is dany attr；is dynamic attribute | integer |  | Whether the attribute is a dynamic attribute; dynamic attributes are stored in the horizontal table, static attributes in the vertical table (记录是否动态属性). INT(11), not null. |
| is_display | 是否显示 | is display | integer |  | Display flag (0 = not displayed, 1 = displayed; 0：不显示, 1：显示). INT(1), not null. 源系统注释：0：不显示 1：显示 |
| is_edit | 是否可编辑 | is edit | integer |  | Editability flag (0 = not editable, 1 = editable; 0：不可编辑, 1：可编辑). INT(1), not null. 源系统注释：0：不可编辑 1：可编辑 |
| is_nullable | 是否可空 | is nullable | string |  | Whether the attribute value may be null (是否可空). VARCHAR(20), not null. |
| is_only_cmp | 是否CMP内部属性 | is only cmp；is only CMP | integer |  | CMP-internal attribute flag (0 = no, 1 = yes; CMP内部属性，0：不是，1：是). INT(1), not null. 源系统注释：CMP内部属性，0：不是，1：是 |
| is_unique | 是否唯一 | is unique | string |  | Whether the attribute value is unique within a business object instance (属性值在业务对象实例中唯一). VARCHAR(20), not null. |
| md_nbr | 主数据编码 | md nbr；master data number | string |  | Master data code (主数据编码). VARCHAR(50), not null. |
| par_attr_id | 父级属性标识 | par attr id；parent attribute id | integer |  | Identifier of the parent attribute, enabling attribute hierarchy (父级属性标识). BIGINT(20), not null. |
| remark | 备注 | remark | string |  | Free-text remark for the record (记录备注信息). VARCHAR(255), not null. |
| shard1 | 分片键1 | shard1；shard key 1 | integer |  | Sharding key 1, fixed value -1 (分片键1，固定值-1). BIGINT(20), not null. 源系统注释：分片键1，固定值-1。 |
| shard2 | 分片键2 | shard2；shard key 2 | integer |  | Sharding key 2, fixed value -1 (分片键2，固定值-1). BIGINT(20), not null. 源系统注释：分片键2，固定值-1。 |
| status_cd | 状态 | status cd；status code | string |  | Status code of the attribute specification (状态). VARCHAR(20), not null. |
| status_date | 状态修改时间 | status date | dateTime |  | Timestamp when the status was last changed (状态修改的时间). DATETIME, not null. |
| tenant_id | 租户标识 | tenant id | integer |  | Tenant identifier (租户标识). INT(11), not null. |
| update_date | 修改时间 | update date | dateTime |  | Timestamp when the record was last modified (记录修改的时间). DATETIME, not null. |
| update_staff | 修改员工 | update staff | integer |  | Employee who last modified the record (记录修改的员工). BIGINT(20), not null. |
| use_version | 在用版本号 | use version | string |  | Version number currently in use (在用版本号). VARCHAR(20), not null. |
| value_from | 取值范围最小值 | value from | string |  | Minimum value of the attribute specification value range (属性规格取值范围之最小值). VARCHAR(50), not null. |
| value_to | 取值范围最大值 | value to | string |  | Maximum value of the attribute specification value range (属性规格取值范围之最大值). VARCHAR(255), not null. |
