# 数据表：供应商客户关系配置表(supplier_customer_config)

- 物理表名：supplier_customer_config
- 中文名：供应商客户关系配置表；英文名：Supplier Customer Config
- 所属系统：物联网连接管理平台
- 用途：Configuration of the relationship between a supplier and a terminal customer, including supplier/customer identifiers, names, external customer identifiers and SFTP settings. Source table 'supplier_customer_config' (供应商客户关系配置表).
- 主键：config_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| config_id | 配置主键 | config id | integer | 主键 | Primary key of the supplier-customer configuration record (config_id, BIGINT UNSIGNED). |
| create_staff | 创建人 | create staff | integer |  | Identifier of the staff member who created the record (create_staff, 创建人). |
| create_time | 创建时间 | create time | dateTime |  | Timestamp when the record was created (create_time, 创建时间). |
| cust_id | 终端客户标识 | cust id；customer id | integer |  | Identifier of the terminal customer (cust_id, 终端客户标识). |
| cust_name | 终端客户名称 | cust name；customer name | string |  | Name of the terminal customer (cust_name, 终端客户名称). |
| cust_nbr | 终端客户编码 | cust nbr；customer number | string |  | Business code of the terminal customer (cust_nbr, 终端客户编码). |
| ext_cust_id_one | 外部客户标识1 | ext cust id one；external customer id one | string |  | First external customer identifier (ext_cust_id_one, 外部客户标识-1). |
| ext_cust_id_two | 外部客户标识2 | ext cust id two；external customer id two | string |  | Second external customer identifier (ext_cust_id_two, 外部客户标识-2). |
| remark | 备注 | remark | string |  | Free-text remark for the record (remark, 备注). |
| remark1 | 备注1 | remark1；remark 1 | string |  | Reserved free-text remark field (remark1, 备注1，预留字段). 源系统注释：备注1，预留字段 |
| sftp_property | SFTP配置 | sftp property | string |  | SFTP configuration for the supplier-customer relationship (sftp_property, sftp配置). |
| supplier_cust_chinese_name | 供应商客户中文名 | supplier cust chinese name；supplier customer Chinese name | string |  | Chinese name of the supplier-customer relationship (supplier_cust_chinese_name, 供应商客户名称-中文). |
| supplier_cust_english_name | 供应商客户英文名 | supplier cust english name；supplier customer English name | string |  | English name of the supplier-customer relationship (supplier_cust_english_name, 供应商客户名称-英文). |
| supplier_id | 供应商标识 | supplier id | string |  | Identifier of the supplier (supplier_id, 供应商标识). |
| supplier_name | 供应商名称 | supplier name | string |  | Name of the supplier (supplier_name, 供应商名称). |
| supplier_simple_name | 供应商简称 | supplier simple name | string |  | Short name of the supplier (supplier_simple_name, 供应商简称). |
| update_staff | 更新人 | update staff | integer |  | Identifier of the staff member who last updated the record (update_staff, 更新人). |
| update_time | 更新时间 | update time | dateTime |  | Timestamp when the record was last updated (update_time, 更新时间). |
