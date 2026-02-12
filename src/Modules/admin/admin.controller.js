import { Router } from "express";
import isAuthinticated from "../../Middleware/authentication.middleware.js";
import isAuthorized from "../../Middleware/authorization.middleware.js";
import { roles } from "../../DB/models/user.model.js";
import validation from "../../Middleware/validation.middleware.js";
import asyncHandler from "../../Utils/error handling/asyncHandler.js";
import { checkRoles } from "./canChangeRole.middleware.js";
import { changeRoleSchema } from './admin.validation.js';
import { changeRole } from "./admin.service.js";

let adminRouter=Router();
adminRouter.patch("/",
    isAuthinticated,
    isAuthorized([roles.admin,roles.superAdmin]),
    validation(changeRoleSchema),
    checkRoles,
    asyncHandler(changeRole)
)

export default adminRouter