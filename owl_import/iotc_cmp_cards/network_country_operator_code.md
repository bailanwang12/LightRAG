# 数据表：国家供应商编码字典(network_country_operator_code)

- 物理表名：network_country_operator_code
- 中文名：国家供应商编码字典；英文名：Network Country Operator Code
- 所属系统：物联网连接管理平台
- 用途：Dictionary entry mapping a numeric network/country/operator code to its English destination name, Chinese area name, TADIG code, network operator, and ISO 3166-1 Alpha-3 country code.
- 源系统表注释：国家供应商编码字典表
- 主键：code

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| alpha3_code | ISO 3166-1 Alpha-3 | alpha3 code | string |  | ISO 3166-1 Alpha-3 country code associated with the entry; datatype xsd:string, non-nullable. |
| area | 中文名 | area | string |  | Chinese area name for the network/country/operator entry; datatype xsd:string, non-nullable. |
| code | 数字编码 | code | integer | 主键 | Numeric primary-key code identifying the network/country/operator entry; datatype xsd:integer, non-nullable. |
| destination | 英文名 | destination | string |  | English destination name for the network/country/operator entry; datatype xsd:string, non-nullable. |
| network_operator | 网络供应商 | network operator | string |  | Name of the network operator/supplier; datatype xsd:string, non-nullable. |
| tadig | 编码 | tadig | string |  | TADIG code (Transferred Account Data Interchange Group) identifying the network; datatype xsd:string, non-nullable. |
