import { logger } from "../../utils/logger";
import constants from "../constants";
import { User } from "../models/user.model";
import bcrypt from "bcryptjs";
//* Create SUPERADMIN
const adminSeeder = async () => {
  try {
    //* Check if a default admin already exists
    const email = constants.SUPERADMIN.email;
    const password = constants.SUPERADMIN.password;
    if (email === "" || password === "") {
      logger.error(
        "Please set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASS in .env file"
      );
      return;
    }
    logger.info(email, "email");
    const existingAdmin = await User.findOne({
      role: "superadmin",
    });
    if (existingAdmin) {
      logger.info("Default admin user already exists.");
      return;
    }
    //* Create hashed password
    const hashedPassword = await bcrypt.hash(password, 10);
    //* Create the admin user
    const adminUser = new User({
      name: "SuperAdmin",
      role: constants.USERROLE.SUPERADMIN,
      isSuperAdmin: true,
      password: hashedPassword,
      email: email,
      gender: constants.GENDER.MALE,
    });

    await adminUser.save();
    logger.info("Default admin user created successfully.");
  } catch (error: any) {
    logger.error("Error seeding admin user:", error);
  }
};
export { adminSeeder };
