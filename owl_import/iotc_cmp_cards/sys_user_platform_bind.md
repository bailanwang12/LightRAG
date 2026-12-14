# 数据表：系统账号第三方平台绑定(sys_user_platform_bind)

- 物理表名：sys_user_platform_bind
- 中文名：系统账号第三方平台绑定；英文名：Sys User Platform Bind；System User Platform Bind
- 所属系统：物联网连接管理平台
- 用途：Binding between a CMP system account (identified by principal_name / user_code) and an external third-party platform account (e.g. Feishu). Each row represents one active or inactive platform binding.
- 源系统表注释：系统账号第三方平台绑定表
- 主键：bind_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| bind_id | 绑定ID | bind id | integer | 主键 | Primary key. Unique identifier of the platform binding record. |
| bind_time | 绑定时间 | bind time | dateTime |  | Timestamp when the platform binding was created. |
| platform_app_id | 第三方平台应用ID | platform app id | string |  | Identifier of the third-party platform application the binding belongs to. |
| platform_type | 外部平台类型 | platform type | string |  | External platform type. Categorical code: 1001 = Feishu (飞书). |
| platform_union_id | 外部平台union_id | platform union id | string |  | External platform union_id, used to correlate the same user across multiple applications. |
| platform_user_id | 外部平台用户唯一ID | platform user id | string |  | Unique user identifier on the external platform (open_id / user_id). |
| platform_user_name | 外部平台用户昵称 | platform user name | string |  | Nickname or display name of the user on the external platform. |
| principal_name | CAS认证用户名 | principal name | string |  | CAS authentication user name (principal.name) of the CMP system account. |
| remark | 备注 | remark | string |  | Free-text remark for the binding record. |
| status_cd | 状态 | status cd；status code | string |  | Binding status. Categorical code: 1000 = valid (有效), 1100 = invalid (无效). |
| update_time | 更新时间 | update time | dateTime |  | Timestamp when the platform binding was last updated. |
| user_code | CMP系统账号编码 | user code | string |  | CMP system account code (system_user.user_code) that owns this binding. |
