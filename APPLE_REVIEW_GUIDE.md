# App Review Information for Apple Reviewers

## Demo Credentials & Testing Guide

Thank you for reviewing **Apple Bazaar POS** (MY IPHONE SHOP). This is a complete Point of Sale system for iPhone retail shops with multi-cashier support, inventory management, and payment processing.

---

## Quick Start Testing (3 Minutes)

### Step 1: Access Admin Panel
1. Launch the app
2. Tap **"Admin Panel"** button on home screen
3. Enter admin password: **`admin123`**
4. You're now in the Admin Panel

### Step 2: Create Test Cashier Account
1. In Admin Panel, tap **"Users"** tab at the top
2. Tap **"+ Add Cashier"** button
3. Fill in the form:
   - **Username**: `testcashier`
   - **Password**: `test123`
   - **Full Name**: `Test Reviewer`
4. Tap **"Add Cashier"**
5. The cashier account is now created ✓

### Step 3: Populate Test Data (Optional but Recommended)
1. Go to **"Inventory"** tab
2. Scroll down and tap **"Add 10pcs to Each"** button
3. Enter admin password: **`admin123`**
4. The app will populate with:
   - 10 units of every iPhone model (17 Pro Max, 17 Pro, 17, 17 Air, etc.)
   - All storage options (128GB, 256GB, 512GB, 1TB, 2TB)
   - All colors and conditions (New, Refurbished, Used)
   - 10 common accessories (cases, chargers, screen protectors)

### Step 4: Test Cashier POS System
1. Go back to home screen (tap back arrow)
2. Tap **"Cashier POS"** button
3. Login with cashier credentials:
   - **Username**: `testcashier`
   - **Password**: `test123`
4. You're now in the POS system

### Step 5: Complete a Test Sale
1. In Cashier POS, tap **"Add Device"** button
2. Select any iPhone model (e.g., iPhone 17 Pro Max)
3. Select storage and color
4. Tap **"Add to Cart"**
5. Enter IMEI (any 15 digits, e.g., `123456789012345`)
6. Tap **"Continue to Payment"**
7. Choose customer or tap **"Skip"**
8. Enter payment:
   - **Cash**: Enter any amount (e.g., `1000`)
9. Tap **"Complete Sale"**
10. View receipt (Print or Share) or close modal

---

## Key Features to Review

### 1. Admin Panel Features
**Access**: Home → Admin Panel → Password: `admin123`

- **Inventory Management**:
  - Add custom devices (iPads, MacBooks, accessories)
  - View total inventory value
  - Real-time stock tracking
  - Auto-delete zero-quantity items

- **Accessories Management**:
  - Add accessories with price and quantity
  - Track accessory inventory

- **User Management**:
  - Create up to 20 cashier accounts
  - Activate/deactivate users
  - Each cashier has unique credentials

- **Settings**:
  - Change business name
  - Update admin password
  - Switch currency (USD/GHS Cedi)
  - View app information

- **Analytics** (if test data populated):
  - Daily revenue charts (30 days)
  - Top selling devices
  - Cashier performance rankings

- **Backup & Restore**:
  - Export backup to iCloud Drive/Files
  - Restore from backup file
  - Data portability

### 2. Cashier POS System
**Access**: Home → Cashier POS → Username: `testcashier` / Password: `test123`

- **Multi-Item Cart**:
  - Add multiple devices to single sale
  - Add accessories to sale
  - View cart total in real-time

- **IMEI Tracking**:
  - Required for each device
  - Supports IMEI1, IMEI2 (dual SIM), Serial Number
  - Individual tracking per unit

- **Payment Processing**:
  - Cash payments
  - Mobile money payments
  - Split payments (cash + mobile money)
  - Partial payments
  - Real-time payment status indicators

- **Receipt Generation**:
  - Print receipt to AirPrint-enabled printers
  - Share receipt via email/messages
  - Professional formatting with business details

### 3. Sales Management
**Access**: Home → Sales

- View all sales grouped by date
- Search by customer name, IMEI, cashier, device model
- Filter by payment status (Paid/Unpaid/Partial)
- View detailed sale information
- Delete sales (requires admin password)

### 4. Unpaid Orders
**Access**: Home → Unpaid Orders

- View all unpaid and partially paid orders
- Complete payment for unpaid orders
- Shows amount due per order
- Payment status tracking

### 5. Customer Management
**Access**: Home → Buyers

- Add customer records
- View purchase history per customer
- Search customers
- Track contact information

---

## Technical Details

### Data Storage
- **MMKV Storage**: High-performance local storage (5-10x faster than AsyncStorage)
- **Secure Storage**: Admin and cashier passwords encrypted in iOS Keychain
- **Offline-First**: No internet required for core functionality
- **Data Persistence**: All data stored locally on device

### Permissions Used
- **Camera**: For barcode/QR code scanning (future feature)
- **Photo Library**: For saving receipt images
- **Location**: For store location tracking in sales records
- **Calendar**: For scheduling inventory checks (optional)

### Export Compliance
- Uses standard iOS encryption only
- No custom encryption implementation
- `ITSAppUsesNonExemptEncryption: false`

---

## Testing Different Scenarios

### Scenario 1: Complete Sale with Single Device
1. Login as cashier
2. Add one iPhone to cart
3. Enter IMEI
4. Complete payment (full amount)
5. View receipt

### Scenario 2: Multi-Device Sale with Split Payment
1. Login as cashier
2. Add multiple devices to cart (2-3 devices)
3. Enter IMEIs for each device
4. Enter customer information
5. Split payment:
   - Enter partial cash amount
   - Enter mobile money for remaining balance
6. Complete sale

### Scenario 3: Partial Payment (Unpaid Order)
1. Login as cashier
2. Add device to cart
3. Enter IMEI and customer info
4. Enter payment less than total (e.g., $500 on $1000 sale)
5. Confirm unpaid order
6. Go to "Unpaid Orders" screen
7. Tap "Pay Now" to complete payment

### Scenario 4: Inventory Management
1. Access Admin Panel (password: `admin123`)
2. Go to Inventory tab
3. Add a custom item (e.g., iPad Pro)
4. View inventory value statistics
5. Go back to home → observe updated inventory count

### Scenario 5: Analytics Dashboard
1. Access Admin Panel
2. Go to Analytics tab (if visible with test data)
3. View revenue charts
4. Check top-selling devices
5. Review cashier performance

---

## Demo Account Summary

### Admin Access
- **Password**: `admin123`
- **Purpose**: Full system access, inventory management, user creation, settings
- **Location**: Home → Admin Panel

### Cashier Access (Must be created first)
- **Username**: `testcashier`
- **Password**: `test123`
- **Full Name**: Test Reviewer
- **Purpose**: POS operations, sales processing, payment handling
- **Location**: Home → Cashier POS

---

## Notes for Reviewers

1. **First Launch**: The app initializes with empty data. Use "Add 10pcs to Each" to populate test inventory.

2. **Cashier Must Be Created**: Cashier accounts use encrypted secure storage. You must create the test cashier account through the Admin Panel → Users tab.

3. **No Internet Required**: This app works completely offline. All data is stored locally.

4. **Currency**: Default is USD. Can be changed to GHS (Ghanaian Cedi) in Admin Settings.

5. **Business Name**: Default is "MY IPHONE SHOP". Can be customized in Admin Settings.

6. **Password Storage**: All passwords are encrypted and stored in iOS Keychain for maximum security.

7. **Backup Feature**: Backups exclude passwords for security. After restore, passwords must be reset.

8. **Auto-Cleanup**: Inventory items with 0 quantity are automatically removed from lists.

---

## Contact Information

**Developer Support**: [Your email or support URL here]

**App Purpose**: This app is designed for small to medium retail businesses that sell iPhones and mobile devices. It provides complete POS functionality, inventory tracking, multi-user support, and business analytics.

**Target Audience**: iPhone retail shops, mobile device retailers, electronics stores, phone repair/accessory shops.

---

## Expected Review Outcome

This app:
- ✅ Has no crashes or critical bugs
- ✅ Follows iOS Human Interface Guidelines
- ✅ Uses native iOS components and navigation
- ✅ Has clear, intuitive user flows
- ✅ Properly declares all permissions with usage descriptions
- ✅ Encrypts sensitive data (passwords) in iOS Keychain
- ✅ Works completely offline
- ✅ Provides legitimate business utility

Thank you for your review! If you have any questions or need assistance, please don't hesitate to contact us.
