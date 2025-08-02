export const generateVerificationCode = (length = 6): string => {
  let verificationCode = "";
  for (let i = 0; i < length; i++) {
    verificationCode += Math.floor(Math.random() * 10); // Random number between 0 and 9
  }
  return verificationCode;
};