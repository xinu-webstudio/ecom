"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateVerificationCode = void 0;
const generateVerificationCode = (length = 6) => {
    let verificationCode = "";
    for (let i = 0; i < length; i++) {
        verificationCode += Math.floor(Math.random() * 10); // Random number between 0 and 9
    }
    return verificationCode;
};
exports.generateVerificationCode = generateVerificationCode;
