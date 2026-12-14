# 数据表：国家字典表(country_code_dictionary)

- 物理表名：country_code_dictionary
- 中文名：国家字典表；英文名：Country Code Dictionary
- 所属系统：物联网连接管理平台
- 用途：Reference dictionary of countries with ISO 3166-1 alpha-2, alpha-3 and numeric codes plus Chinese and English names. Source table comment: 国家字典表.
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| alpha2_code | ISO 3166-1 Alpha-2 | alpha2 code | string |  | ISO 3166-1 alpha-2 two-letter country code. Column country_code_dictionary.alpha2_code; datatype xsd:string; NOT NULL. |
| alpha3_code | ISO 3166-1 Alpha-3 | alpha3 code | string |  | ISO 3166-1 alpha-3 three-letter country code. Column country_code_dictionary.alpha3_code; datatype xsd:string; NOT NULL. |
| chinese_name | 中文名 | chinese name | string |  | Full Chinese name of the country. Column country_code_dictionary.chinese_name; datatype xsd:string; NOT NULL. |
| chinese_short_name | 中文简称 | chinese short name | string |  | Short Chinese name of the country. Column country_code_dictionary.chinese_short_name; datatype xsd:string; NOT NULL. |
| english_name | 英文名 | english name | string |  | Full English name of the country. Column country_code_dictionary.english_name; datatype xsd:string; NOT NULL. |
| english_short_name | 英文简称 | english short name | string |  | Short English name of the country. Column country_code_dictionary.english_short_name; datatype xsd:string; NOT NULL. |
| id | 主键 | id；country code dictionary id | integer | 主键 | Primary key identifier of the country dictionary entry. Column country_code_dictionary.id; datatype xsd:integer; NOT NULL. |
| numeric_code | ISO 3166-1 Numeric-3 | numeric code | string |  | ISO 3166-1 numeric-3 country code, stored as a string. Column country_code_dictionary.numeric_code; datatype xsd:string; NOT NULL. |
| remark | 备注 | remark | string |  | Free-text remark for the dictionary entry. Column country_code_dictionary.remark; datatype xsd:string; NOT NULL. |
| status_cd | 状态 | status cd | string |  | Status code of the dictionary entry (categorical code, not an ordinal measure). Column country_code_dictionary.status_cd; datatype xsd:string; NOT NULL. Encoding: categorical status code; allowed values are defined by the source system's status code lookup (not enumerated in source schema). |
