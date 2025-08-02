import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { User } from '../models/user.model';
import { generateToken } from '../utilities/generateToken';
import { Types } from 'mongoose';
import app from './testApp';
import constants from '../constants';
import generateReferralCode from '../utilities/generateReferralCode';

describe('Change Password API Tests', () => {
  let testUser: any;
  let googleUser: any;
  let testUserToken: string;
  let googleUserToken: string;

  beforeEach(async () => {
    // Clear all test data
    await User.deleteMany({});

    // Create regular user with password
    const hashedPassword = await bcrypt.hash('oldPassword123', 10);
    testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      gender: constants.GENDER.MALE,
      password: hashedPassword,
      isVerified: true,
      referralCode: generateReferralCode()
    });

    // Create Google OAuth user without password
    googleUser = await User.create({
      name: 'Google User',
      email: 'google@example.com',
      gender: constants.GENDER.FEMALE,
      isVerified: true,
      referralCode: generateReferralCode()
      // No password field - simulating Google OAuth user
    });

    // Generate tokens for authentication
    testUserToken = generateToken({} as any, testUser);
    googleUserToken = generateToken({} as any, googleUser);
  });

  afterEach(async () => {
    // Clean up after each test
    await User.deleteMany({});
  });

  describe('POST /api/user/change-password', () => {
    describe('Regular User (with existing password)', () => {
      it('should successfully change password with correct old password', async () => {
        const response = await request(app)
          .post('/api/v1/en/change-password')
          .set('Authorization', `Bearer ${testUserToken}`)
          .send({
            oldPassword: 'oldPassword123',
            newPassword: 'newPassword456'
          });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Password changed successfully.');

        // Verify password was actually changed
        const updatedUser = await User.findById(testUser._id);
        const isNewPasswordValid = await bcrypt.compare('newPassword456', updatedUser!.password);
        expect(isNewPasswordValid).toBe(true);
      });

      it('should fail when old password is incorrect', async () => {
        const response = await request(app)
          .post('/api/v1/en/change-password')
          .set('Authorization', `Bearer ${testUserToken}`)
          .send({
            oldPassword: 'wrongPassword',
            newPassword: 'newPassword456'
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Current password does not match.');

        // Verify password was not changed
        const unchangedUser = await User.findById(testUser._id);
        const isOldPasswordStillValid = await bcrypt.compare('oldPassword123', unchangedUser!.password);
        expect(isOldPasswordStillValid).toBe(true);
      });

      it('should fail when old password is not provided', async () => {
        const response = await request(app)
          .post('/api/v1/en/change-password')
          .set('Authorization', `Bearer ${testUserToken}`)
          .send({
            newPassword: 'newPassword456'
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Current password is required to change password.');
      });
    });

    describe('Google OAuth User (without existing password)', () => {
      it('should successfully set password for Google user without requiring old password', async () => {
        const response = await request(app)
          .post('/api/v1/en/change-password')
          .set('Authorization', `Bearer ${googleUserToken}`)
          .send({
            newPassword: 'newPassword456'
          });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Password changed successfully.');

        // Verify password was set
        const updatedUser = await User.findById(googleUser._id);
        expect(updatedUser!.password).toBeTruthy();
        const isNewPasswordValid = await bcrypt.compare('newPassword456', updatedUser!.password);
        expect(isNewPasswordValid).toBe(true);
      });

      it('should successfully set password for Google user even when old password is provided', async () => {
        const response = await request(app)
          .post('/api/v1/en/change-password')
          .set('Authorization', `Bearer ${googleUserToken}`)
          .send({
            oldPassword: 'someRandomPassword',
            newPassword: 'newPassword456'
          });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Password changed successfully.');

        // Verify password was set
        const updatedUser = await User.findById(googleUser._id);
        expect(updatedUser!.password).toBeTruthy();
        const isNewPasswordValid = await bcrypt.compare('newPassword456', updatedUser!.password);
        expect(isNewPasswordValid).toBe(true);
      });
    });

    describe('Common Validation', () => {
      it('should fail when new password is not provided', async () => {
        const response = await request(app)
          .post('/api/v1/en/change-password')
          .set('Authorization', `Bearer ${testUserToken}`)
          .send({
            oldPassword: 'oldPassword123'
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('New password is required.');
      });

      it('should fail when user is not authenticated', async () => {
        const response = await request(app)
          .post('/api/v1/en/change-password')
          .send({
            oldPassword: 'oldPassword123',
            newPassword: 'newPassword456'
          });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('User not authenticated');
      });

      it('should fail with invalid token', async () => {
        const response = await request(app)
          .post('/api/v1/en/change-password')
          .set('Authorization', 'Bearer invalidtoken')
          .send({
            oldPassword: 'oldPassword123',
            newPassword: 'newPassword456'
          });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Invalid token');
      });
    });

    describe('Edge Cases', () => {
      it('should handle user with empty password string (edge case)', async () => {
        // Create user with empty password string
        const emptyPasswordUser = await User.create({
          name: 'Empty Password User',
          email: 'empty@example.com',
          gender: constants.GENDER.PREFER_NOT_TO_SAY,
          password: '',
          isVerified: true
        });

        const emptyPasswordToken = generateToken({} as any, emptyPasswordUser);

        const response = await request(app)
          .post('/api/v1/en/change-password')
          .set('Authorization', `Bearer ${emptyPasswordToken}`)
          .send({
            newPassword: 'newPassword456'
          });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('Password changed successfully.');

        // Verify password was set
        const updatedUser = await User.findById(emptyPasswordUser._id);
        const isNewPasswordValid = await bcrypt.compare('newPassword456', updatedUser!.password);
        expect(isNewPasswordValid).toBe(true);
      });

      it('should fail when user does not exist', async () => {
        const nonExistentUserId = new Types.ObjectId();
        const fakeUser = {
          _id: nonExistentUserId,
          name: 'Fake User',
          email: 'fake@example.com',
          gender: constants.GENDER.MALE
        } as any;
        const fakeToken = generateToken({} as any, fakeUser);

        const response = await request(app)
          .post('/api/v1/en/change-password')
          .set('Authorization', `Bearer ${fakeToken}`)
          .send({
            oldPassword: 'oldPassword123',
            newPassword: 'newPassword456'
          });

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('User not found.');
      });
    });
  });
});
