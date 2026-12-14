# 数据表：国际化翻译(locale_message)

- 物理表名：locale_message
- 中文名：国际化翻译；英文名：Locale Message
- 所属系统：物联网连接管理平台
- 用途：国际化翻译条目，由地区(locale)与编码(code)唯一确定，msg 为对应翻译文本。 A localized translation entry keyed by a (locale, code) pair. Each instance maps a message code to its translated text for a specific locale.
- 主键：locale、code

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| code | 编码 | code | string | 主键 | Message code identifying the translatable message. Part of the composite primary key. Column locale_message.code; datatype xsd:string. |
| locale | 地区 | locale | string | 主键 | Locale identifier (e.g. language/region tag) for which the message translation applies. Part of the composite primary key. Column locale_message.locale; datatype xsd:string. |
| msg | 翻译 | msg | string |  | Translated message text for the given locale and code. Column locale_message.msg; datatype xsd:string. |
