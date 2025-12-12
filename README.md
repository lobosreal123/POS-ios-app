# MY IPHONE SHOP - Point of Sale System

**Version**: 1.2.0 - Performance & Security Enhancement
**Last Updated**: December 12, 2025

A complete Point of Sale system for iPhone retail management. Track buyers, device IMEI records, inventory, purchase history, and includes a full cashier system with split payment support.

---

## Latest Updates - Version 1.2.0 (December 12, 2025)

### ⚡ MMKV Storage Migration
- **5-10x Faster Performance**: Migrated from AsyncStorage to MMKV for blazing-fast data operations
- **Synchronous API**: Instant data access without async overhead
- **Optimized for Frequent Updates**: Perfect for high-volume POS transactions
- **Zero Breaking Changes**: Drop-in replacement with no data loss

### 🔐 Enhanced Security with SecureStore
- **Admin Password Protection**: Admin passwords now stored in iOS Keychain/Android Keystore
- **Cashier Password Encryption**: All cashier passwords encrypted using native secure storage
- **Automatic Migration**: Existing passwords seamlessly migrated to secure storage on first launch
- **Hardware-Backed Encryption**: Leverages device security features for maximum protection

### 💾 Backup & Restore to iCloud Drive
- **Export Backup**: One-tap backup export to iCloud Drive or any file location
- **Restore from Backup**: Import backup files to restore all data
- **Timestamped Backups**: Each backup includes export date for easy organization
- **Password Security**: Passwords excluded from backups for security (must be recreated after restore)
- **Data Included**: Buyers, sales, inventory, accessories, app settings, and currency preferences
- **JSON Format**: Human-readable backup files for transparency and portability

### 🏪 Business Rebranding
- **Default Name Updated**: App now defaults to "MY IPHONE SHOP" (fully customizable)
- **Settings Panel**: Change business name anytime from Admin Settings
- **Consistent Branding**: Name appears throughout app and on all receipts

---

## Previous Updates - Version 1.1.0 (December 12, 2024)

### 🗑️ Auto-Delete Zero Quantity Items
- **Automatic Cleanup**: Inventory items with 0 quantity are automatically removed
- **Applies to All Items**: Works for both inventory devices and accessories
- **Real-Time Updates**: Items disappear from admin panel as soon as quantity reaches 0
- **Cleaner Interface**: No need to manually delete out-of-stock items
- **Inventory Management**: Keeps inventory list focused on available stock only

### 🏠 Home Screen Improvements
- **Unpaid Orders Card**: Replaced "Total Sales" with prominent "Unpaid Orders" card
  - Shows real-time count of unpaid orders
  - Displays total amount due with red alert styling when orders are unpaid
  - Shows green checkmark with "All paid" when no unpaid orders
  - Tappable to navigate directly to Unpaid Orders screen
  - Dynamic color coding (red for unpaid, green for all paid)

### 📊 Admin Panel Analytics Tab
- **New Analytics Section**: Complete sales analytics dashboard
  - **Summary Stats**: Total Sales count and Total Revenue with gradient cards
  - **Daily Revenue Chart**: Visual bar chart showing last 30 days of paid sales revenue
    - Horizontal scrollable chart with date labels
    - Hover shows exact revenue amount per day
    - Automatically adjusts bar height based on maximum revenue
  - **Top Selling Devices**: Ranked list of best-selling products
    - Shows top 10 devices by quantity sold
    - Gold/Silver/Bronze medals for top 3 performers
    - Badge showing quantity sold for each device
  - **Top Cashiers**: Performance ranking of cashier staff
    - Sorted by total revenue generated
    - Shows sales count and revenue per cashier
    - Avatar with initial for each cashier
    - Gold/Silver/Bronze highlighting for top 3
  - All analytics filter to paid sales only for accurate reporting

### 💎 Enhanced Admin Inventory Stats
- **Larger, More Visible Panels**:
  - Increased icon size to 36px in 16x16 containers
  - Text-5xl font for numbers (large, bold, and prominent)
  - Icons positioned at top of cards for better visual hierarchy
  - Added elevation shadows for depth (shadowOpacity: 0.3, elevation: 8)
  - 24px border radius for premium look
  - 24px padding for breathing room
  - Brighter icon backgrounds (25% opacity)
- **Enhanced Information Display**:
  - Shows total quantity across all products
  - Displays count of unique products
  - Total inventory value with currency formatting
  - "Inventory worth" subtitle for context
- Beautiful gradient cards (Orange for Total Items, Green for Total Value)
- Auto-adjusting text size to prevent overflow

### 🔒 Admin Security Enhancement
- **Removed Quantity Controls**: +/- buttons removed from inventory and accessories
  - Prevents accidental inventory adjustments
  - Quantity now displayed as read-only
  - Still can use "Reset to 0" and "Add 10 Each" buttons (both require password)
  - Safer inventory management workflow

---

## Previous Updates - December 11, 2024

### Enhanced Payment System with Direct Input
- **Direct Cash & Mobile Money Inputs**: Enter payment amounts directly without "Add Payment" buttons
- **Real-Time Calculations**: Payment summary updates instantly as you type
- **Visual Status Indicators**:
  - Green badge for COMPLETE payments (paid in full)
  - Blue badge for PARTIAL payments (partially paid)
  - Red badge for OVERPAID amounts
  - Gray badge for UNPAID orders
- **Smart Overpayment Handling**:
  - Input fields turn red when overpayment detected
  - Shows exact overpayment amount with warning icon
  - "Override & Process" button allows intentional overpayment
- **Payment Complete Indicator**: Green checkmark when payment is exact
- **Split Payment Support**: Combine cash and mobile money in single transaction
- **Unpaid Order Confirmation**: Confirmation modal for orders that aren't fully paid
- **Consistent UX**: Same payment interface for new sales and unpaid orders

### Liquid Glass Interface Design
- Modern dark theme with frosted glass effects throughout the app
- Translucent blur cards using expo-blur for a premium iOS feel
- Gradient backgrounds and buttons for a polished look
- Dark slate color palette with vibrant accent colors
- Updated HomeScreen, UnpaidOrdersScreen with the new design language

### Receipt Modal Improvements
- Print or Share buttons trigger 5-second auto-close timer
- Modal stays open until receipt action is taken
- X button available for immediate close
- Clean UX for quick checkout flow

### Admin Panel Scroll Controls
- Scroll toggle button to enable/disable scrolling in inventory list
- Scroll to Top button for quick navigation
- Scroll to Bottom button for accessing items at the end

### Inventory Reset Feature
- Reset all inventory to zero with admin password confirmation
- Useful for stock takes and inventory recounts
- Protected by admin authentication

### Add 10pcs Test Feature
- Add 10 pieces to all inventory items for testing
- Requires admin password confirmation
- Great for demo purposes and testing

### Enhanced Unpaid Orders Bar
- Shows total unpaid value and order count on dashboard
- Displays partial payment count
- Clickable to navigate to full unpaid orders list
- Call-to-action text for collecting payments

### Pay Button on Unpaid Orders
- Direct Pay Now button on each unpaid order card
- Opens payment modal with cash and mobile money inputs
- Auto-calculation of remaining balance
- Overpayment warning displayed to cashier

### Dual Payment Input
- Cash and Mobile Money amount inputs side by side
- Real-time calculation as you type
- Shows new payment total and remaining balance
- Handles partial payments elegantly

### Dashboard-Style Add Device Modal
- Cashier POS add item page redesigned to match dashboard style
- Shows all in-stock devices in a clean list format
- One-tap add to cart for any device
- Displays stock quantity, price, and device details

### Optional Customer Name
- Customer selection is now optional
- Prompt appears asking to add customer or skip
- Uses "Unspecified Customer" when skipped
- Faster checkout for walk-in sales

---

**Receipt Printing After Sale** 🧾
- After completing a sale, cashiers can immediately print or share the receipt
- Success modal offers three options:
  - Print Receipt: Opens system print dialog for connected printers
  - Share Receipt: Share receipt via email, messaging, or other apps
  - Continue Without Receipt: Skip printing and return to POS
- Professional receipts include all sale details, IMEIs, and payment breakdown

**Payment Confirmation for Unpaid Orders** ⚠️
- Smart warning when trying to complete an order without full payment
- Shows clear breakdown: Total Amount, Amount Paid, and Amount Due
- Two options presented to cashier:
  - Confirm Unpaid Order: Proceed with partial/unpaid status
  - Go Back to Payment: Return to add more payments
- Prevents accidental incomplete payments
- Helps maintain accurate payment records

**Customizable App Store Name** 🏪
- Change your app's display name from Admin Panel → Settings
- Customize to match your business name (e.g., "APPLE BAZAAR" → "Tech Store")
- Name appears on home screen and all receipts
- Persists after app restart
- Easy inline editing with save/cancel buttons

**Enhanced Security - Password Change** 🔐
- Change admin password directly from Settings tab
- Requires current password confirmation
- Minimum 6 characters for new password
- Confirm new password to prevent typos
- Old password verification before updating

**Professional Receipt Generation** 🧾
- Print or share receipts for any completed sale
- Beautiful HTML receipt with your business name
- Two options: Print Receipt or Share as PDF
- Includes all sale details: items, IMEIs, payment breakdown
- Customer information and cashier name
- Payment status clearly displayed
- Works on both mobile and Mac devices
- Share via email, messaging, or print to connected printers
- Professional formatting with clean layout

### December 2025 - Latest Release

**Advanced Cart Builder from Dashboard** 🛒
- Select multiple devices with +/- quantity controls directly from dashboard
- Floating "Add to Cart" button appears when items are selected
- Shows total number of items being added
- Build complete orders before accessing Cashier POS
- Auto-redirects to POS with all selected items pre-loaded in cart
- Supports multiple devices with different quantities in single order
- Perfect for bulk orders and walk-in customers with multiple purchases

**In-Stock Filtering in Cashier POS** 📋
- Add Device modal now shows only items with available inventory
- Add Accessories modal filtered to display only in-stock items
- Clear stock indicators (green text showing quantity available)
- Eliminates confusion by hiding out-of-stock items
- iPhone models always visible, custom items filtered by availability
- Cleaner interface focused on sellable inventory

**Quick Start from In Stock** 🚀
- Click any device in the "In Stock" section on dashboard to instantly start a sale
- Automatically navigates to Cashier POS after login
- Selected device is pre-added to cart with quantity of 1
- Seamlessly add more items to the same sale
- Perfect for walk-in customers looking for specific devices
- Streamlined workflow from inventory view to sale completion

**Quick Close Button in Cashier POS** ⚡
- New X close button in the Cashier POS header
- Instantly return to dashboard without logging out
- Cashier session remains active for quick access
- Three navigation options: Close (to dashboard), Back, and Logout
- Streamlined workflow for busy cashiers

**Enhanced Dashboard Layout** 📊
- Recent Sales and In Stock sections now displayed side-by-side in two columns
- More efficient use of screen space on the dashboard
- In Stock section shows available devices with quantity > 0
- Quick access to device inventory directly from home screen
- See up to 6 recent sales and 6 available devices at a glance

**Beautiful Inter Font** ✨
- Premium Inter font family integrated throughout the app
- Regular, Medium, SemiBold, and Bold weights for perfect typography hierarchy
- Improved readability and modern aesthetic
- Professional appearance across all screens
- Cleaner, more polished user interface

**Smart IMEI Entry with Auto-Advance** ⚡
- Cursor automatically focuses on first IMEI field when entering device identifiers
- Auto-advances to next device's IMEI field after entering 15 digits
- Seamless flow for multiple device purchases without manual navigation
- Cursor skips optional IMEI 2 and Serial Number fields (only required IMEI 1)
- Faster checkout process with intelligent field navigation
- Reduces data entry time significantly for bulk sales

**Multi-Device IMEI Display Fixed** 📱
- IMEI now displays correctly for multi-device sales in Sales History
- Each device in a multi-item purchase shows its own IMEI
- Previously only single-device orders showed IMEI; now all orders display complete IMEI information
- Each device unit is tracked individually with its unique IMEI
- Search includes all IMEIs from all devices in multi-device sales

**iPhone IMEI Fields Streamlined** 📱
- iPhone models now only require IMEI 1 entry
- IMEI 2 and Serial Number fields hidden for all iPhone models
- Custom items retain full IMEI 1, IMEI 2, and Serial Number options
- Cleaner, faster checkout process for iPhone sales
- Reduces data entry complexity for the most common products

**Custom Items in Cashier POS** 🛍️
- All custom items (created in Admin Panel) now appear in the device selection
- "OTHER ITEMS" section shows all non-iPhone inventory
- Easy one-tap selection of any custom item
- Shows item storage, color, and stock availability
- Item details card displays configuration for selected custom item
- Perfect for selling iPads, MacBooks, accessories, or any other products
- Seamlessly integrated with iPhone models in the same selection interface

**Improved IMEI Display in Sales History** 🔍
- IMEI is now the primary device identifier
- Sales History shows full IMEI numbers (not truncated)
- Multi-device sales display all IMEIs in organized cards
- Shows IMEI, IMEI2, and Serial Number where applicable
- Better visual grouping with gray background cards
- Makes searching by IMEI easier and more accurate

**Seamless Cashier Session** 🔄
- Back button no longer requires re-login
- Pressing back button minimizes POS and returns to home
- Cashier session persists when using back button
- Only requires login again if explicitly logging out
- If cashier is already logged in, skip login screen automatically
- Perfect for quick breaks without losing session

**Currency Integration Complete** 💱
- USD and Ghanaian Cedi (₵) formatting applied across entire app
- Consistent currency display in all screens
- HomeScreen: Today's revenue, total revenue, recent sales
- CashierPOSScreen: Cart totals, payment breakdown, unpaid orders
- SalesScreen & SaleDetailScreen: All price displays
- Admin Panel: Inventory and accessories valuations
- Admin Settings: Select preferred currency

**Enhanced Sales Details** 📋
- Device quantity now displayed prominently on each device card
- Shows "Qty: X" in blue badge for easy visibility
- All IMEIs clearly visible in organized format
- Better visual hierarchy of device information

**Multi-Currency Support** 🌍
- Choose between USD ($) and Ghanaian Cedi (₵)
- Configure in Admin Panel → Settings tab
- All prices automatically formatted
- Setting persists across sessions

**Custom Items** ✨
- Add ANY device manually (not limited to iPhones)
- Perfect for iPads, MacBooks, accessories, or any custom product
- New "Custom Items" tab in Admin Panel
- Full control: model name, storage, color, condition, price

**Complete IMEI Display** 📱
- Sale Detail screen now shows ALL devices with their IMEIs
- Each device displayed in its own card
- IMEI1, IMEI2, Serial Number visible for every device
- Cashier name shown in sale information
- Payment breakdown with all methods used

**Enhanced Search** 🔍
- Sales History search includes:
  - All IMEI numbers from all devices
  - Cashier names
  - Device models
  - Customer names
- Shows "X Devices" for multi-device sales
- Payment status badges

### Previous Updates - Cashier System Enhancements

**Unpaid Orders Management**
- Unpaid orders section now visible directly in Cashier POS screen
- Quick "Complete Payment" button for each unpaid order
- Dedicated payment modal to add payments to unpaid orders
- Real-time calculation of remaining balance
- Shows previously paid amount + new payments

**Simplified Requirements**
- Customer phone number is now optional (only name required)
- IMEI requirements streamlined:
  - iPhones: Only IMEI1 required (15 digits)
  - iPads: Only Serial Number required
  - Other devices: IMEI1 or Serial Number
- IMEI2 is optional for dual SIM devices

**Enhanced Security**
- Admin password now required to delete sale records
- Protected deletion with confirmation modal
- Prevents accidental or unauthorized deletions

**Session Management**
- Cashier login now persists across app sessions
- No need to log in again after completing sales
- Only logs out when explicitly requested or app is closed
- Improved user experience for busy cashiers

**Better Validation**
- IMEI validation happens before moving to payment page
- Clear error messages indicating which device needs IMEI
- Prevents incomplete sales from progressing

### Device Catalog
- **iPhone 17 Lineup**: Added all iPhone 17 models (Pro Max, Pro, standard, Air)
- **Latest Colors**: Desert Titanium, Midnight Black, Arctic Blue, Rose Gold, Natural Titanium
- **Storage Options**: Up to 2TB for iPhone 17 Pro Max
- **Test Data**: One-click button to populate test inventory with 10 pieces of each device
- **Stock Display**: Real-time stock availability shown when selecting devices
- **Sold Out Indicators**: Clear visual indicators when items are out of stock

### Enhanced Cashier Experience
- **Smart Stock Management**: Shows remaining quantity for each color/storage combination
- **Disabled Options**: Out-of-stock options are grayed out and disabled
- **Improved Button Response**: Enhanced Complete Sale button with better keyboard handling
- **Debug Logging**: Console logs for troubleshooting cart and sale operations

## Features

### Dashboard
- View today's sales, total sales, revenue stats, and recent transactions
- Quick access to Cashier POS system
- Unpaid orders alert with count
- Customer overview

### Cashier System
- **Cashier Login**: Secure login for up to 20 cashier users
- **Multi-Item Cart**: Add multiple devices and accessories to a single sale
- **Device Selection**: Browse inventory with real-time stock checking
- **Accessory Management**: Add accessories to sales (cases, chargers, etc.)
- **IMEI Tracking**: Individual IMEI entry for each device in the cart (IMEI 1, IMEI 2 for dual SIM, Serial Number)
- **Flexible Payments**:
  - Cash payments
  - Mobile money payments
  - Split payments (combine multiple payment methods)
  - Partial payments supported
- **Payment Status Tracking**:
  - Paid: Fully paid orders
  - Unpaid: No payment received
  - Partial: Partially paid orders
- **Sales Tracking**: All sales tracked by cashier user

### Unpaid Orders
- View all unpaid and partially paid orders
- See amount due for each order
- Quick access to order details
- Total unpaid amount summary

### Admin Panel
- Password-protected access (default: admin123)
- **Settings Management**:
  - **App Store Name**: Customize your business name displayed throughout the app
  - **Admin Password**: Change admin password with current password verification
  - **Currency**: Select between USD ($) and Ghanaian Cedi (₵)
  - **App Information**: View app version, total devices, and sales count
- **Three Management Tabs**:
  1. **Inventory Management**
     - Add devices with model, storage, color, condition, quantity, and price
     - Real-time stock updates with +/- controls
     - View total inventory value
     - Delete items from inventory
     - **Test Data Button**: One-click to populate inventory with 10pcs of each iPhone model (all storage/color/condition combinations) plus 10 common accessories
  2. **Accessories Management**
     - Add accessories with name, price, and quantity
     - Manage accessory stock levels
     - Track accessory inventory value
  3. **User Management**
     - Create up to 20 cashier users
     - Set username and password for each user
     - Activate/deactivate user accounts
     - View all cashier accounts

### Sales Management
- Record sales with buyer info, device details, IMEI numbers, and pricing
- Browse all sales grouped by date with search functionality
- View detailed sale information including payment status
- **Receipt Generation**: Print or share professional receipts
  - Print directly to connected printers (mobile/Mac)
  - Share as HTML file via email, messaging, or other apps
  - Includes business name, sale details, IMEIs, and payment breakdown
  - Professional formatting suitable for business records
- Auto-decrement inventory on sale

### Customer Management
- Add and manage customer records with contact info
- View customer purchase history
- Search customers by name or phone

## App Structure

```
src/
├── screens/
│   ├── HomeScreen.tsx            # Dashboard with stats and quick actions
│   ├── CashierLoginScreen.tsx    # Cashier authentication
│   ├── CashierPOSScreen.tsx      # Full POS interface with cart
│   ├── UnpaidOrdersScreen.tsx    # View all unpaid/partial orders
│   ├── NewSaleScreen.tsx         # Legacy single-item sale form
│   ├── SalesScreen.tsx           # Sales history list
│   ├── SaleDetailScreen.tsx      # Individual sale details
│   ├── BuyersScreen.tsx          # Customer list
│   ├── BuyerDetailScreen.tsx     # Customer details and purchase history
│   ├── AddBuyerScreen.tsx        # Add new customer form
│   └── AdminScreen.tsx           # Admin panel with inventory, accessories, and users
├── navigation/
│   └── RootNavigator.tsx         # Tab and stack navigation setup
├── state/
│   └── posStore.ts               # Zustand store with AsyncStorage persistence
└── types/
    └── pos.ts                    # TypeScript types and iPhone models data
```

## Data Tracked

### Cashier User
- Username and password
- Full name
- Account status (active/inactive)
- Creation date

### Inventory Item
- iPhone model
- Storage capacity and color
- Condition (New/Refurbished/Used)
- Quantity available
- Price per unit
- Last updated timestamp

### Accessory
- Name (e.g., iPhone Case, Charger, Screen Protector)
- Price
- Quantity available
- Last updated timestamp

### Cart Item
- Type (device or accessory)
- Name and price
- Quantity
- Device details (model, storage, color, condition, IMEI, serial number)

### Payment
- Method (cash or mobile money)
- Amount
- Timestamp

### Sales Record
- Customer information
- Cashier who processed the sale
- Cart items (multiple devices/accessories)
- Total amount
- Payment records (can have multiple payments)
- Amount paid and amount due
- Payment status (paid/unpaid/partial)
- Date and time
- Individual IMEI tracking for each device

### Customer Record
- Full name
- Phone number
- Email address
- Physical address
- Purchase history

## Access & Authentication

### Admin Access
- Default password: `admin123`
- Manage inventory, accessories, and cashier users
- View inventory values and statistics

### Cashier Access
- Created by admin (up to 20 users)
- Each user has unique username and password
- Can be activated/deactivated by admin
- All sales tracked by cashier ID

## Payment Features

### Real-Time Payment Processing
- **Live Status Indicators**: Color-coded badges show payment status instantly
  - 🟢 Green = Complete (fully paid)
  - 🔵 Blue = Partial (partially paid)
  - 🔴 Red = Overpaid (amount exceeds total)
  - ⚫ Gray = Unpaid (no payment received)
- **Dynamic Summary**: Payment summary updates in real-time as payments are added
- **Overpayment Protection**: Automatically detects and prevents overpayment
  - Shows exact overpayment amount with warning icon
  - Prevents sale completion until payments are adjusted
- **Smart Validation**: Validates all payment totals before completing sale

### Split Payments
- Add multiple payments to a single order
- Mix payment methods (cash + mobile money)
- Track each payment separately
- Automatically calculate remaining balance
- Remove payments if entered incorrectly

### Payment Status
- **Paid**: Total amount = amount paid (Green indicator)
- **Unpaid**: No payment received - amount paid = $0 (Gray indicator)
- **Partial**: Partial payment received - 0 < amount paid < total amount (Blue indicator)
- **Overpaid**: Amount paid exceeds total (Red indicator - blocked from completion)

### Unpaid Orders Management
- Dedicated screen for unpaid/partial orders
- Shows customer info and order details
- Displays amount due with color coding
- Easy access to complete payment
- Same real-time status indicators apply
