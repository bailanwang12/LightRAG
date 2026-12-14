# 数据表：SIM开卡日报记录表(sim_card_active_report)

- 物理表名：sim_card_active_report
- 中文名：SIM开卡日报记录表；英文名：Sim Card Active Report；SIM Card Activation Daily Report
- 所属系统：物联网连接管理平台
- 用途：Daily report record of SIM card activation (sim开卡日报记录表). Each instance represents one activation report row keyed by report_id.
- 主键：report_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| accept_date | 受理时间 | accept date；acceptance date | date |  | Acceptance date of the activation request (accept_date, 受理时间). Stored as xsd:date in the ontology. |
| address_id | 供应商标识 | address id；supplier identifier | string |  | Supplier identifier (address_id, 供应商标识). References the supplier that provided the SIM card. |
| busi_order_number | 商机单号 | busi order number；business opportunity order number | string |  | Business opportunity order number (busi_order_number, 商机单号). |
| create_staff | 创建人 | create staff；creator staff id | integer |  | Identifier of the staff member who created the record (create_staff, 创建人). |
| create_time | 创建时间 | create time；creation time | dateTime |  | Timestamp when the record was created (create_time, 创建时间). |
| cust_id | 终端客户标识 | cust id；end customer identifier | string |  | End customer identifier (cust_id, 终端客户标识). |
| cust_name | 终端客户名称 | cust name；end customer name | string |  | Name of the end customer (cust_name, 终端客户名称). |
| group_order_number | 集团订单号 | group order number | string |  | Group order number associated with the activation (group_order_number, 集团订单号). |
| msisdn | 接入号 | msisdn；MSISDN | string |  | Access number / mobile subscriber number of the SIM card (msisdn, 接入号). |
| offer_name | 套餐名称 | offer name | string |  | Name of the subscribed offer/package (offer_name, 套餐名称). |
| remark | 备注 | remark | string |  | Free-text remark for the record (remark, 备注). |
| remark1 | 备注1 | remark1；reserved remark | string |  | Reserved free-text remark field (remark1, 备注1,预留字段). 源系统注释：备注1,预留字段 |
| report_id | 主键 | report id | integer | 主键 | Primary key of the SIM card activation report (report_id, BIGINT UNSIGNED). Uniquely identifies each report row. |
| supplier_name | 供应商名称 | supplier name | string |  | Name of the supplier (supplier_name, 供应商名称). |
| update_staff | 更新人 | update staff；updater staff id | integer |  | Identifier of the staff member who last updated the record (update_staff, 更新人). |
| update_time | 更新时间 | update time | dateTime |  | Timestamp when the record was last updated (update_time, 更新时间). |
