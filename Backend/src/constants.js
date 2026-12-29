const USER_ROLES = {
    SUPER_ADMIN: "super_admin",
    ADMIN: "admin",
    MEMBER: "member",
}

const user_role_enum = Object.values(USER_ROLES);

const USER_STATUS = {
    ACTIVE: "active",
    BANNED: "banned",
}

const user_status_enum = Object.values(USER_STATUS);

export {
    USER_ROLES,
    user_role_enum,
    USER_STATUS,
    user_status_enum
};