# 数据表：MTS客户实名制配置表(mts_auth_info)

- 物理表名：mts_auth_info
- 中文名：MTS客户实名制配置表；英文名：Mts Auth Info；MTS Customer Real-Name Configuration
- 所属系统：物联网连接管理平台
- 用途：MTS customer real-name registration configuration record (MTS客户实名制配置表). Each instance represents one real-name configuration binding a supplier, terminal customer, and identity-related reference identifiers.
- 主键：config_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| address_id | 地址ID | address id | integer |  | Reference identifier for the customer address (address_id, BIGINT UNSIGNED; 地址id). |
| birth_id | 出生日期ID | birth id；birth date id | integer |  | Reference identifier for the customer birth date (birth_id, BIGINT UNSIGNED; 出生日期id). |
| config_id | 配置主键 | config id；configuration id | integer | 主键 | Primary key of the MTS real-name configuration (config_id, BIGINT UNSIGNED). Uniquely identifies a configuration record. |
| contact_phone_num_id | 联系电话ID | contact phone num id；contact phone number id | integer |  | Reference identifier for the customer contact phone number (contact_phone_num_id, BIGINT UNSIGNED; 联系电话id). |
| create_staff | 创建人 | create staff；created by staff id | integer |  | Identifier of the staff member who created the record (create_staff, BIGINT; 创建人). |
| create_time | 创建时间 | create time；creation time | dateTime |  | Timestamp when the record was created (create_time, DATETIME; 创建时间). |
| cust_id | 终端客户标识 | cust id；terminal customer id | integer |  | Identifier of the terminal customer (cust_id, BIGINT UNSIGNED; 终端客户标识). |
| cust_name | 终端客户名称 | cust name；terminal customer name | string |  | Name of the terminal customer (cust_name, VARCHAR(128); 终端客户名称). |
| ext_cust_id | 外部客户标识 | ext cust id；external customer id | string |  | External customer identifier (ext_cust_id, VARCHAR(128); 外部客户标识), used to correlate with systems outside this database. |
| id_num_id | 身份证号ID | id num id；identity number id | integer |  | Reference identifier for the customer identity number (id_num_id, BIGINT UNSIGNED; 身份证号-时间-谁id). |
| remark | 备注 | remark | string |  | Free-text remark for the record (remark, VARCHAR(255); 备注). |
| remark1 | 备注1 | remark1；reserved remark | string |  | Reserved free-text field (remark1, VARCHAR(255); 备注1，预留字段). Currently unused; retained for future extension. 源系统注释：备注1，预留字段 |
| supplier_id | 供应商ID | supplier id | string |  | Identifier of the supplier (supplier_id, VARCHAR(64)) providing the MTS service. |
| supplier_name | 供应商名称 | supplier name | string |  | Human-readable name of the supplier (supplier_name, VARCHAR(128)). |
| surname_id | 姓名ID | surname id | integer |  | Reference identifier for the customer surname (surname_id, BIGINT UNSIGNED; 姓名id). |
| tbox_manufacturer_id | Tbox制造商ID | tbox manufacturer id；TBox manufacturer id | integer |  | Identifier of the TBox manufacturer (tbox_manufacturer_id, BIGINT UNSIGNED; Tbox制造商id). |
| update_staff | 更新人 | update staff；updated by staff id | integer |  | Identifier of the staff member who last updated the record (update_staff, BIGINT; 更新人). |
| update_time | 更新时间 | update time | dateTime |  | Timestamp when the record was last updated (update_time, DATETIME; 更新时间). |
| vehicle_id_num_id | 车辆识别号ID | vehicle id num id；vehicle identification number id | integer |  | Reference identifier for the vehicle identification number (vehicle_id_num_id, BIGINT UNSIGNED; 车辆识别号id). |
