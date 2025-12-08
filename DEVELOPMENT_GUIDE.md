# Apple Bazaar - Development Guide

This guide helps you and future developers understand the app structure, add features, and maintain code quality.

## Project Overview

Apple Bazaar is a Point of Sale (POS) system for iPhone retail management. It tracks sales, inventory, customers, and cashier operations with IMEI tracking for device identifiers.

**Tech Stack:**
- React Native 0.79.2 + Expo 53
- TypeScript for type safety
- Zustand for state management with AsyncStorage persistence
- React Navigation for navigation
- NativeWind for styling (TailwindCSS)
- Date-fns for date handling

## Directory Structure

```
src/
├── screens/           # Full-screen components
├── components/        # Reusable UI components
├── navigation/        # Navigation configuration
├── state/            # Zustand store definitions
├── types/            # TypeScript interfaces
├── utils/            # Utility functions
└── api/              # API integrations
```

## Core Features & Files

### 1. State Management (src/state/posStore.ts)
- **Purpose**: Central Zustand store with AsyncStorage persistence
- **Key Features**:
  - Cashier authentication
  - Inventory management
  - Sales tracking
  - Customer data
  - Currency preferences
- **How to Add**: Create new store slices following the existing pattern

### 2. Screens
- **HomeScreen.tsx**: Dashboard with stats and quick actions
- **CashierLoginScreen.tsx**: Cashier authentication with persistent sessions
- **CashierPOSScreen.tsx**: Main POS interface with cart, IMEI entry, payments
- **SalesScreen.tsx**: Sales history with search by IMEI, model, cashier
- **SaleDetailScreen.tsx**: Individual sale details with all items and IMEIs
- **AdminScreen.tsx**: Inventory, accessories, cashier user management
- **BuyersScreen.tsx**: Customer management and history

### 3. Types (src/types/pos.ts)
All TypeScript interfaces are defined here:
- `Sale`: Sales records with multi-device support
- `CartItem`: Items in POS cart with IMEI data
- `Inventory`: Device inventory items
- `iPhoneModels`: Predefined iPhone model list

### 4. Utils
- **currency.ts**: Currency formatting (USD/GHS)
- **cn.ts**: TailwindCSS class name merging

## Common Development Tasks

### Adding a New Feature

1. **Add State** (if needed)
   - Open `src/state/posStore.ts`
   - Add interface to POSState
   - Add function to store actions
   - Add to persist configuration if data needs persistence

2. **Create Screen/Component**
   - Create file in `src/screens/` or `src/components/`
   - Use functional components with hooks
   - Import and use store selectors with individual fields (avoid object destructuring)

3. **Add Navigation**
   - Update `RootStackParamList` in `src/navigation/RootNavigator.tsx`
   - Add `Stack.Screen` in RootNavigator

4. **Style**
   - Use NativeWind classes (TailwindCSS)
   - Use `className` prop for View and Text
   - Use inline `style` prop for special components (Camera, LinearGradient)

### Modifying Existing Features

1. **Search Functionality**: Update filter logic in relevant screen
2. **Display Changes**: Modify JSX in screen component
3. **Data Storage**: Update state management in posStore.ts
4. **IMEI Display**: All IMEIs in multi-device sales are in `sale.items[].details`

### Fixing Bugs

1. Check error logs in Vibecode app (LOGS tab)
2. Review recent changes in CHANGELOG.md
3. Verify TypeScript types match data structure
4. Test with sample data using "Test Data" button in Admin

## IMEI Tracking System

**Key Concept**: Multi-device sales expand quantity items into individual tracked units.

**Data Flow**:
1. Cashier adds device to cart
2. For quantity > 1, IMEI modal shows form for each unit
3. On sale completion, items are expanded and IMEIs attached
4. In SalesScreen, each item displays with its IMEI

**Important**: When modifying IMEI logic, ensure:
- Each quantity gets unique key: `${itemId}-${index}`
- IMEI data transfers to cart item details before saving
- Display shows all IMEIs from `sale.items[].details.imei`

## Multi-Device Sales

**How They Work**:
- Single cart item with quantity: 3 becomes 3 separate items in sale
- Each has unique ID: `${originalId}-unit-${index}`
- Search and display iterate through all individual items

**Code Location**: `CashierPOSScreen.tsx` lines 410-434

## Best Practices

### State Management
```typescript
// Good: Individual selectors prevent unnecessary re-renders
const currency = usePOSStore((s) => s.currency);
const addSale = usePOSStore((s) => s.addSale);

// Avoid: Object selector creates new object every render
const { currency, addSale } = usePOSStore((s) => ({
  currency: s.currency,
  addSale: s.addSale
}));
```

### Styling
```typescript
// Good: Use className for View and Text
<View className="flex-1 bg-gray-50 p-4">

// Good: Use inline style for special components
<CameraView style={{ flex: 1 }} facing="back" />

// Avoid: className on Camera or LinearGradient
```

### Error Handling
- Use custom modals instead of Alert.alert()
- Show user-friendly error messages in UI
- Log errors for debugging

### Navigation
- Always register screens in RootNavigator before using
- Use `navigation.reset()` when changing navigation stacks
- Preserve user session with `useEffect` checks

## Testing Checklist

Before considering the app complete:

- [ ] Test single device sale with IMEI
- [ ] Test multi-device sale (3+ devices)
- [ ] Verify all IMEIs show in Sales History
- [ ] Test cashier login/logout/back button flow
- [ ] Test currency switching (USD/GHS)
- [ ] Test search by IMEI, model, cashier, buyer
- [ ] Test unpaid orders and partial payments
- [ ] Test custom items in POS
- [ ] Verify iPhone models don't show IMEI 2/Serial fields
- [ ] Test sale deletion with admin password

## Performance Tips

1. **Use individual Zustand selectors** to prevent unnecessary re-renders
2. **Memoize expensive calculations** with useMemo
3. **Use FlatList** for large lists (SalesScreen does this correctly)
4. **Avoid creating objects in selectors** - return primitives

## Troubleshooting

### IMEIs Not Showing
- Check that cartWithIMEI is properly populated
- Verify sale.items contains device items with details
- Check SalesScreen filter logic

### Navigation Issues
- Ensure screen is registered in RootStackParamList
- Check navigation.reset() vs navigation.navigate()
- Verify useEffect dependencies

### State Not Persisting
- Check persist configuration in posStore.ts
- Verify AsyncStorage is available
- Check that returned values are serializable (no functions)

## Future Enhancement Ideas

1. **Export/Import Data**: CSV export of sales and inventory
2. **Advanced Reporting**: Charts, analytics, trends
3. **Backup System**: Automatic cloud backup
4. **Multiple Stores**: Support for multi-location management
5. **Barcode Scanner**: QR/barcode scanning for quick entry
6. **Real-time Sync**: Multi-device syncing
7. **Inventory Alerts**: Low stock notifications
8. **Customer Loyalty**: Points/rewards system
9. **Photo Attachments**: Device condition photos
10. **Receipt Printing**: Thermal printer integration

## Code Quality

- Use TypeScript strictly (no `any` type)
- Write clear variable names
- Add comments for complex logic
- Keep functions focused and small
- Use consistent formatting (Prettier configured)

## Questions & Updates

For future development, reference:
- CLAUDE.md: System instructions
- DEVELOPMENT_GUIDE.md: This file
- README.md: Feature documentation
- changelog.txt: History of changes
