const test = require("node:test");
const assert = require("node:assert/strict");
const {
    validateSignup,
    validateOtp,
    validateLogin,
    validateForgotPasswordEmail,
    validateResetPassword
} = require("../middlewares/validation");

const validSignupBody = {
    fullName: "Parishi Sharma",
    username: "Parishi37",
    email: "parishi@example.com",
    password: "Password1@",
    confirmPassword: "Password1@"
};

const runMiddleware = (middleware, body) => {
    const req = { body };
    const result = {
        statusCode: null,
        payload: null,
        nextCalled: false
    };
    const res = {
        status(code) {
            result.statusCode = code;
            return this;
        },
        json(payload) {
            result.payload = payload;
            return this;
        }
    };
    const next = () => {
        result.nextCalled = true;
    };

    middleware(req, res, next);
    return result;
};

test("signup validation accepts valid input", () => {
    const result = runMiddleware(validateSignup, validSignupBody);

    assert.equal(result.nextCalled, true);
    assert.equal(result.statusCode, null);
});

test("signup validation rejects full name with numbers", () => {
    const result = runMiddleware(validateSignup, {
        ...validSignupBody,
        fullName: "Parishi37"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /Full name/);
});

test("signup validation rejects username special symbols", () => {
    const result = runMiddleware(validateSignup, {
        ...validSignupBody,
        username: "parishi_37"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /Invalid username/);
});

test("signup validation rejects username with only numbers", () => {
    const result = runMiddleware(validateSignup, {
        ...validSignupBody,
        username: "123456"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /Invalid username/);
});

test("signup validation accepts email without dot com", () => {
    const result = runMiddleware(validateSignup, {
        ...validSignupBody,
        email: "parishi@example.in"
    });

    assert.equal(result.nextCalled, true);
});

test("signup validation rejects email above 50 characters", () => {
    const result = runMiddleware(validateSignup, {
        ...validSignupBody,
        email: "parishi123456789012345678901234567890123@example.com"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /50 characters/);
});

test("signup validation rejects password without uppercase letter", () => {
    const result = runMiddleware(validateSignup, {
        ...validSignupBody,
        password: "password1@",
        confirmPassword: "password1@"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /Password/);
});

test("signup validation rejects password without lowercase letter", () => {
    const result = runMiddleware(validateSignup, {
        ...validSignupBody,
        password: "PASSWORD1@",
        confirmPassword: "PASSWORD1@"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /Password/);
});

test("signup validation rejects password without number", () => {
    const result = runMiddleware(validateSignup, {
        ...validSignupBody,
        password: "Password@",
        confirmPassword: "Password@"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /Password/);
});

test("signup validation rejects password without special symbol", () => {
    const result = runMiddleware(validateSignup, {
        ...validSignupBody,
        password: "Password1",
        confirmPassword: "Password1"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /special symbol/);
});

test("signup validation rejects password above 20 characters", () => {
    const longPassword = "Password@1234567890123";
    const result = runMiddleware(validateSignup, {
        ...validSignupBody,
        password: longPassword,
        confirmPassword: longPassword
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /Password/);
});

test("otp validation accepts six digit OTP", () => {
    const result = runMiddleware(validateOtp, {
        email: "parishi@example.com",
        otp: "123456"
    });

    assert.equal(result.nextCalled, true);
});

test("otp validation rejects non-six digit OTP", () => {
    const result = runMiddleware(validateOtp, {
        email: "parishi@example.com",
        otp: "12345"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
});

test("login validation requires login id and password", () => {
    const result = runMiddleware(validateLogin, {
        email: "parishi@example.com"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
});

test("login validation accepts username and password", () => {
    const result = runMiddleware(validateLogin, {
        username: "Parishi37",
        password: "Password1@"
    });

    assert.equal(result.nextCalled, true);
});

test("login validation rejects email instead of username", () => {
    const result = runMiddleware(validateLogin, {
        email: "parishi@example.com",
        password: "Password1@"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /Username/);
});

test("forgot password email validation accepts valid email", () => {
    const result = runMiddleware(validateForgotPasswordEmail, {
        email: "parishi@example.com"
    });

    assert.equal(result.nextCalled, true);
});

test("forgot password email validation accepts email without dot com", () => {
    const result = runMiddleware(validateForgotPasswordEmail, {
        email: "parishi@example.in"
    });

    assert.equal(result.nextCalled, true);
});

test("forgot password email validation rejects email above 50 characters", () => {
    const result = runMiddleware(validateForgotPasswordEmail, {
        email: "parishi123456789012345678901234567890123@example.com"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
});

test("reset password validation accepts valid payload", () => {
    const result = runMiddleware(validateResetPassword, {
        email: "parishi@example.com",
        otp: "123456",
        password: "NewPassword1@",
        confirmPassword: "NewPassword1@"
    });

    assert.equal(result.nextCalled, true);
});

test("reset password validation rejects password mismatch", () => {
    const result = runMiddleware(validateResetPassword, {
        email: "parishi@example.com",
        otp: "123456",
        password: "NewPassword1@",
        confirmPassword: "NewPassword2@"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /do not match/);
});

test("reset password validation rejects weak new password", () => {
    const result = runMiddleware(validateResetPassword, {
        email: "parishi@example.com",
        otp: "123456",
        password: "newpassword",
        confirmPassword: "newpassword"
    });

    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.match(result.payload.message, /Password/);
});
