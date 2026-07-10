const sendValidationError = (res, message) => {
  return res.status(400).json({
    status: 400,
    message
  });
};

const isString = (value) => typeof value === "string";

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])\S{8,20}$/;

const validateEmailValue = (email) => {
  return isString(email) && email.trim().length > 0 && email.trim().length <= 50;
};

const validatePasswordValue = (password) => {
  return isString(password) && passwordRegex.test(password);
};

const passwordMessage =
  "Password must be 8-20 characters with at least one alphabet, one uppercase letter, one lowercase letter, one number, and one special symbol";

const validateSignup = (req, res, next) => {

  const {
    fullName,
    username,
    email,
    password,
    confirmPassword
  } = req.body;

  if (
    !isString(fullName) ||
    !isString(username) ||
    !isString(email) ||
    !isString(password) ||
    !isString(confirmPassword)
  ) {
    return sendValidationError(res, "Fill all required fields");
  }

  const fullNameRegex = /^[A-Za-z ]{1,30}$/;

  const usernameRegex = /^(?=.*[A-Za-z])[A-Za-z0-9]{1,20}$/;


  if (!fullNameRegex.test(fullName.trim())) {
    return sendValidationError(
      res,
      "Full name should contain only alphabets and spaces, max 30 characters"
    );
  }


  if (!usernameRegex.test(username.trim())) {
    return sendValidationError(
      res,
      "Invalid username. Use letters or letters with numbers only, max 20 characters"
    );
  }


  if (!validateEmailValue(email)) {
    return sendValidationError(
      res,
      "Email is required and must not exceed 50 characters"
    );
  }


  if (!validatePasswordValue(password)) {
    return sendValidationError(res, passwordMessage);
  }


  if (password !== confirmPassword) {
    return sendValidationError(res, "Password and confirm password do not match");
  }


  next();
};

const validateOtp = (req, res, next) => {
  const { email, otp } = req.body;

  if (!isString(email) || !isString(otp)) {
    return sendValidationError(res, "Email and OTP are required");
  }

  if (!validateEmailValue(email)) {
    return sendValidationError(res, "Email is required and must not exceed 50 characters");
  }

  if (!/^\d{6}$/.test(otp.trim())) {
    return sendValidationError(res, "OTP must be 6 digits");
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { username } = req.body;
  const { password } = req.body;

  if (!isString(username) || !isString(password)) {
    return sendValidationError(res, "Username and password are required");
  }

  next();
};

const validateForgotPasswordEmail = (req, res, next) => {
  const { email } = req.body;

  if (!validateEmailValue(email)) {
    return sendValidationError(res, "Email is required and must not exceed 50 characters");
  }

  next();
};

const validateResetPassword = (req, res, next) => {
  const { email, otp, password, confirmPassword } = req.body;

  if (!isString(email) || !isString(otp) || !isString(password) || !isString(confirmPassword)) {
    return sendValidationError(res, "Email, OTP, new password, and confirm password are required");
  }

  if (!validateEmailValue(email)) {
    return sendValidationError(res, "Email is required and must not exceed 50 characters");
  }

  if (!/^\d{6}$/.test(otp.trim())) {
    return sendValidationError(res, "OTP must be 6 digits");
  }

  if (!validatePasswordValue(password)) {
    return sendValidationError(res, passwordMessage);
  }

  if (password !== confirmPassword) {
    return sendValidationError(res, "New password and confirm password do not match");
  }

  next();
};
const validateChangePassword = (req, res, next) => {

    const {
        oldPassword,
        newPassword,
        confirmPassword
    } = req.body;

    if (
        !isString(oldPassword) ||
        !isString(newPassword) ||
        !isString(confirmPassword)
    ) {
        return sendValidationError(
            res,
            "Old password, new password and confirm password are required"
        );
    }

    if (!validatePasswordValue(newPassword)) {
        return sendValidationError(res, passwordMessage);
    }

    if (newPassword !== confirmPassword) {
        return sendValidationError(
            res,
            "New password and confirm password do not match"
        );
    }

    next();
};

module.exports = {
  validateSignup,
  validateOtp,
  validateLogin,
  validateForgotPasswordEmail,
  validateResetPassword,
  validateChangePassword
};
