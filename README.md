# APPLE BAZAAR

A Point of Sale app for an iPhone selling shop that tracks buyers, device IMEI records, inventory, and purchase history with full admin controls.

## Features

- **Dashboard**: View today's sales, total sales, revenue stats, and recent transactions
- **New Sale**: Record sales with buyer info, device details, IMEI numbers, and pricing
- **Sales History**: Browse all sales grouped by date with search functionality
- **Customer Management**: Add and manage customer records with contact info
- **IMEI Tracking**: Record IMEI 1, IMEI 2 (dual SIM), and serial numbers for each device
- **Admin Panel**: Password-protected inventory management system
  - Add devices with model, storage, color, condition, quantity, and price
  - View total inventory value
  - Adjust quantities with +/- controls
  - Auto-populate prices from inventory during sales
  - Real-time stock availability warnings

## App Structure

```
src/
├── screens/
│   ├── HomeScreen.tsx       # Dashboard with stats and recent sales
│   ├── NewSaleScreen.tsx    # Form to record new iPhone sales (with inventory integration)
│   ├── SalesScreen.tsx      # Sales history list
│   ├── SaleDetailScreen.tsx # Individual sale details
│   ├── BuyersScreen.tsx     # Customer list
│   ├── BuyerDetailScreen.tsx# Customer details and purchase history
│   ├── AddBuyerScreen.tsx   # Add new customer form
│   └── AdminScreen.tsx      # Password-protected inventory management
├── navigation/
│   └── RootNavigator.tsx    # Tab and stack navigation setup
├── state/
│   └── posStore.ts          # Zustand store with AsyncStorage persistence
└── types/
    └── pos.ts               # TypeScript types and iPhone models data
```

## Data Tracked

### Inventory Item
- iPhone model
- Storage capacity and color
- Condition (New/Refurbished/Used)
- Quantity available
- Price per unit
- Last updated timestamp

### Sales Record
- Device model (all current iPhone models)
- Storage capacity and color
- Condition (New/Refurbished/Used)
- IMEI 1 and IMEI 2
- Serial number
- Sale price
- Date and time
- Notes
- Auto-decrement inventory on sale

### Customer Record
- Full name
- Phone number
- Email address
- Physical address
- Purchase history

## Admin Access

Default admin password: `admin123`

The admin panel allows authorized users to:
- Add new inventory items with pricing
- Update quantities in real-time
- View total inventory value
- Delete items from inventory
- Track stock levels
