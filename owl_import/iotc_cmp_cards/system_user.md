# 数据表：账号表(system_user)

- 物理表名：system_user
- 中文名：账号表；英文名：System User
- 所属系统：物联网连接管理平台
- 用途：An account (账号) in the system, representing an operator or customer-facing user. Identified by user_id; carries contact details, organizational/regional references, role assignment, lifecycle status, and audit fields.
- 源系统表注释：账号表
- 主键：user_id
- 外键（本表引用其他表）：
  - system_user.role_id = role.role_id（角色(role)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| city_region_id | 市区域标识 | city region id | integer |  | City region identifier (city_region_id); reserved field for geographic scoping. |
| corp_id | 企业客户ID | corp id | integer |  | Enterprise customer id (corp_id) that the account belongs to. |
| country_region_id | 国家区域标识 | country region id | integer |  | Country region identifier (country_region_id); reserved field for geographic scoping. |
| create_from | 账号来源 | create from | boolean |  | Origin of the account (create_from, TINYINT). Boolean encoding: 0 = CMP, 1 = CRM. 源系统注释：账号来源，0-CMP，1-CRM |
| create_staff | 创建人 | create staff | integer |  | Identifier of the staff member who created the account (create_staff). |
| create_time | 创建时间 | create time | dateTime |  | Timestamp when the account was created (create_time). |
| del_flag | 删除标记 | del flag；delete flag | boolean |  | Soft-delete marker (del_flag, TINYINT). Boolean encoding: 0 = not deleted, 1 = deleted. 源系统注释：删除标记，0-未删除，1-已删除 |
| email | 电子邮箱 | email | string |  | Electronic mail address (email, VARCHAR(64)). |
| fax | 传真 | fax | string |  | Fax number (fax, VARCHAR(20)). |
| mobile | 手机号码 | mobile | string |  | Mobile phone number (mobile, VARCHAR(20)). |
| parent_user_id | 父账号ID | parent user id | integer |  | Identifier of the parent account (parent_user_id), supporting account hierarchies. |
| password | 账号密码 | password | string |  | Account password (password, VARCHAR(255)); reserved field, sensitive. |
| phone | 办公电话 | phone；office phone | string |  | Office telephone number (phone, VARCHAR(20)). |
| prov_region_id | 省区域标识 | prov region id；province region id | integer |  | Province region identifier (prov_region_id); reserved field for geographic scoping. |
| pwd_modify_date | 密码修改时间 | pwd modify date；password modify date | dateTime |  | Timestamp when the password was last modified (pwd_modify_date). |
| remark | 备注 | remark | string |  | Free-text remark (remark, VARCHAR(255)). |
| remark1 | 备注1 | remark1；remark 1 | string |  | Reserved free-text remark field 1 (remark1, VARCHAR(255)). |
| remark2 | 备注2 | remark2；remark 2 | string |  | Reserved free-text remark field 2 (remark2, VARCHAR(255)). |
| remark3 | 备注3 | remark3；remark 3 | string |  | Reserved free-text remark field 3 (remark3, VARCHAR(255)). |
| remark4 | 备注4 | remark4；remark 4 | string |  | Reserved free-text remark field 4 (remark4, VARCHAR(255)). |
| remark5 | 备注5 | remark5；remark 5 | string |  | Reserved free-text remark field 5 (remark5, VARCHAR(255)). |
| sale_city_id | 销售单位ID | sale city id | integer |  | Sales unit id (sale_city_id); reserved field for sales organization scoping. |
| status_cd | 状态 | status cd；status code | string |  | Lifecycle status code (status_cd, CHAR(10)). Categorical encoding: 1000 = valid/active, 1100 = invalid/inactive. 源系统注释：状态，1000-有效，1100-无效 |
| status_date | 启用停用时间 | status date | dateTime |  | Timestamp of the last enable/disable transition (status_date); defaults to current time. 源系统注释：启用/停用时间，默认当前时间 |
| super_admin | 是否运营商账号 | super admin | boolean |  | Indicates whether the account is an operator (super admin) account (super_admin, TINYINT). Boolean encoding: 0 = no, 1 = yes. 源系统注释：是否运营商账号，0-否，1-是 |
| update_staff | 更新人 | update staff | integer |  | Identifier of the staff member who last updated the account (update_staff). |
| update_time | 更新时间 | update time | dateTime |  | Timestamp when the account was last updated (update_time). |
| user_code | 账号编码 | user code | string |  | Account code (user_code, VARCHAR(32)); business-facing identifier for the account. |
| user_id | 主键 | user id | integer | 主键 | Primary key of the account (user_id, BIGINT UNSIGNED). Unique identifier for a SystemUser. |
| user_name | 姓名 | user name | string |  | Name of the account holder (user_name, VARCHAR(32)). |
| role_id | 角色ID | system user has Role；has role | integer | 外键→role.role_id | Associates a SystemUser with its assigned Role (FK system_user.role_id -> role.role_id). |
