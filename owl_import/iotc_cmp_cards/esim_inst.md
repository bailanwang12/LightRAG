# 数据表：eSIM卡实例表(esim_inst)

- 物理表名：esim_inst
- 中文名：eSIM卡实例表；英文名：Esim Inst；eSIM Instance
- 所属系统：物联网连接管理平台
- 用途：An eSIM card instance representing a provisioned eSIM profile on a device, including its identifiers (ICCID, EID, IMSI, MSISDN), usage direction, profile type, and lifecycle status.
- 源系统表注释：esim卡实例表
- 主键：record_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date | dateTime |  | Timestamp when the record was created. |
| create_user | 创建人 | create user | integer |  | Identifier of the user who created the record. |
| direction | 使用方向 | direction；usage direction | string |  | Usage direction of the eSIM instance (e.g. inbound/outbound). |
| eid | EID | eid；EID | string |  | Embedded Identity Document (EID) identifier of the eSIM device. |
| iccid | 卡ICCID | iccid；ICCID | string |  | Integrated Circuit Card Identifier (ICCID) of the eSIM card. |
| imsi | 卡IMSI | imsi；IMSI | string |  | International Mobile Subscriber Identity (IMSI) of the eSIM. |
| msisdn | 卡号码 | msisdn；MSISDN | string |  | Mobile Station International Subscriber Directory Number (phone number) of the eSIM. |
| profile_type | 卡类型 | profile type | string |  | Card profile type. Categorical encoding: 1 = bootstrap profile, 2 = operation profile. |
| record_id | 主键 | record id | integer | 主键 | Primary key identifier of the eSIM instance record. |
| remark | 备注 | remark | string |  | Free-text remark or note about the eSIM instance. |
| status_cd | 状态 | status cd；status code | string |  | Lifecycle status of the eSIM instance. Categorical encoding: 0 = invalid, 1 = valid. |
| update_date | 更新时间 | update date | dateTime |  | Timestamp when the record was last updated. |
| update_user | 更新人 | update user | integer |  | Identifier of the user who last updated the record. |
