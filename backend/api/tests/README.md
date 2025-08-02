# Order Stock Management Tests

This directory contains comprehensive tests for the order creation and stock management system, focusing on inventory reduction and increase when orders are created and their status changes.

## Test Coverage

### Main Test File: `order-stock-management.test.ts`

This test suite covers the following scenarios:

#### 1. Order Creation - Stock Reduction on Assignment
- **Product without variations**: Tests that stock is correctly reduced when an order is assigned with a pickup date
- **Product with variations**: Tests that stock is correctly reduced for specific product attributes/variations

#### 2. Order Creation - Stock Reduction on Pickup Date
- Tests that stock is reduced when a pickup date is added to an existing order

#### 3. Multiple Orders - Stock Accumulation
- **Sequential orders**: Tests that multiple orders correctly accumulate stock reduction
- **Mixed product types**: Tests orders with both regular products and products with variations

#### 4. Edge Cases and Error Handling
- Tests that stock is not reduced when order status changes to non-assignment statuses
- Tests graceful handling of orders with non-existent products

## Key Business Logic Tested

### Stock Reduction Triggers
Stock reduction occurs when:
1. Order status changes to `ASSIGNED` AND the order has a pickup date
2. A pickup date is added to an order (regardless of status)

### Stock Reduction Logic
- **Products without variations**: Stock is reduced from `inventoryDetails.remainingStock` and added to `inventoryDetails.usedStock`
- **Products with variations**: Stock is reduced from specific attribute `remainingStock` and added to attribute `usedStock`

### Preventing Double Reduction
The system prevents double stock reduction by:
- Tracking whether pickup date changed in the same update
- Only reducing stock once per order, even if both pickup date and assignment happen simultaneously

## Test Setup

### Dependencies
- Jest for testing framework
- MongoDB Memory Server for isolated database testing
- Supertest for API testing capabilities

### Test Data
Each test creates:
- Test user with required fields (including gender)
- Test category
- Test products (with and without variations)
- Test orders with proper structure

### Key Configuration
- Uses `{ new: true }` in `findByIdAndUpdate` calls to ensure hooks receive updated documents
- Mocks console methods to reduce test noise
- Cleans database between tests for isolation

## Running Tests

```bash
# Run all order stock management tests
npm test order-stock-management.test.ts

# Run with coverage
npm test order-stock-management.test.ts -- --coverage

# Run specific test
npm test order-stock-management.test.ts -- --testNamePattern="should reduce stock for product without variations"
```

## Important Notes

### Database Hooks
The tests rely on Mongoose post-update hooks in the Order model that:
- Detect order status changes
- Detect pickup date changes
- Trigger appropriate stock reduction functions

### Stock Calculation
The stock reduction uses simple addition/subtraction:
- `usedStock += quantity`
- `remainingStock -= quantity`

This assumes each order's stock reduction is only called once per order.

### Test Isolation
Each test is isolated with:
- Fresh database state via `beforeEach` cleanup
- Unique test data creation
- No shared state between tests

## Troubleshooting

### Common Issues
1. **Tests failing with "stock not reduced"**: Ensure `{ new: true }` is used in `findByIdAndUpdate` calls
2. **Double reduction**: Check that both pickup date change and assignment hooks aren't both reducing stock
3. **Validation errors**: Ensure all required fields (like `gender` for users) are provided in test data

### Debugging
Temporarily disable console mocking in `setup.ts` to see detailed logs from the stock reduction hooks.
