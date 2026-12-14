# 数据表：计费充值日志表(billing_recharge_log)

- 物理表名：billing_recharge_log
- 中文名：计费充值日志表；英文名：Billing Recharge Log
- 所属系统：物联网连接管理平台
- 源系统表注释：计费充值日志表
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| acct_id | 账户ID | acct id | integer |  |  |
| amount | 充值金额 | amount | decimal |  |  |
| bank_id | 银行信息ID | bank id | integer |  |  |
| cheque_no | Emcp充值流水号 | cheque no | string |  |  |
| code | 计费接口返回码 | code | string |  |  |
| create_date | 充值开始时间 | create date | dateTime |  |  |
| icc_id | 卡ICCID | icc id | string |  |  |
| id | 自增主键ID | id | integer | 主键 |  |
| message | 计费接口返回信息 | message | string |  |  |
| state | 充值状态 | state | string |  | 源系统注释：充值状态：0：初始  1完成 2错单 |
| state_date | 充值完成时间 | state date | dateTime |  |  |
| system_type | 业务类型 | system type | integer |  |  |
| transaction_id | 订购流水号 | transaction id | string |  |  |
| transfer_date | 充值时间 | transfer date | date |  |  |
