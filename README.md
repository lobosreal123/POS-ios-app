# iPhone Shop POS

A Point of Sale app for an iPhone selling shop that tracks buyers, device IMEI records, and purchase history.

## Features

- **Dashboard**: View today's sales, total sales, revenue stats, and recent transactions
- **New Sale**: Record sales with buyer info, device details, IMEI numbers, and pricing
- **Sales History**: Browse all sales grouped by date with search functionality
- **Customer Management**: Add and manage customer records with contact info
- **IMEI Tracking**: Record IMEI 1, IMEI 2 (dual SIM), and serial numbers for each device

## App Structure

```
src/
├── screens/
│   ├── HomeScreen.tsx       # Dashboard with stats and recent sales
│   ├── NewSaleScreen.tsx    # Form to record new iPhone sales
│   ├── SalesScreen.tsx      # Sales history list
│   ├── SaleDetailScreen.tsx # Individual sale details
│   ├── BuyersScreen.tsx     # Customer list
│   ├── BuyerDetailScreen.tsx# Customer details and purchase history
│   └── AddBuyerScreen.tsx   # Add new customer form
├── navigation/
│   └── RootNavigator.tsx    # Tab and stack navigation setup
├── state/
│   └── posStore.ts          # Zustand store with AsyncStorage persistence
└── types/
    └── pos.ts               # TypeScript types and iPhone models data
```

## Data Tracked

### Sales Record
- Device model (all current iPhone models)
- Storage capacity and color
- Condition (New/Refurbished/Used)
- IMEI 1 and IMEI 2
- Serial number
- Sale price
- Date and time
- Notes

### Customer Record
- Full name
- Phone number
- Email address
- Physical address
- Purchase history
