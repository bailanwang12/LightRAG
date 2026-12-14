# 数据表：操作表(operation)

- 物理表名：operation
- 中文名：操作表；英文名：Operation
- 所属系统：物联网连接管理平台
- 用途：An operation (操作) defined in the operation table. Represents an actionable operation with a unique operation code, a name, and its organizational placement (center, module, system).
- 源系统表注释：操作表
- 主键：oper_code

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| center_code | 所属中心 | center code | string |  | Code of the center to which the operation belongs (所属中心). Non-null. |
| module_code | 所属模块 | module code | string |  | Code of the module to which the operation belongs (所属模块). Non-null. |
| oper_code | 操作编码 | oper code；operation code | string | 主键 | Unique code identifying the operation (操作编码). Primary key of the operation table; non-null. |
| oper_detail_tmpl | 附加信息模版 | oper detail tmpl；operation detail template | string |  | Template for additional information of the operation (附加信息模版). Non-null. |
| oper_name | 操作名称 | oper name；operation name | string |  | Human-readable name of the operation (操作名称). Non-null. |
| remark | 备注 | remark | string |  | Free-text remark (备注). Non-null. |
| remark1 | 备注1 | remark1；remark 1 | string |  | Reserved remark field 1 (备注1，预留字段). Non-null. |
| remark2 | 备注2 | remark2；remark 2 | string |  | Reserved remark field 2 (备注2，预留字段). Non-null. |
| remark3 | 备注3 | remark3；remark 3 | string |  | Reserved remark field 3 (备注3，预留字段). Non-null. |
| remark4 | 备注4 | remark4；remark 4 | string |  | Reserved remark field 4 (备注4，预留字段). Non-null. |
| remark5 | 备注5 | remark5；remark 5 | string |  | Reserved remark field 5 (备注5，预留字段). Non-null. |
| system_code | 所属系统编码 | system code | string |  | Code of the system to which the operation belongs (所属系统编码). Non-null. |
