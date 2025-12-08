# Contributing & Adding Features

This guide helps you or other developers add new features while maintaining code quality and consistency.

## Project Structure Overview

```
/home/user/workspace/
├── src/
│   ├── screens/              # Full-page components
│   │   ├── HomeScreen.tsx
│   │   ├── CashierLoginScreen.tsx
│   │   ├── CashierPOSScreen.tsx
│   │   ├── SalesScreen.tsx
│   │   ├── SaleDetailScreen.tsx
│   │   ├── AdminScreen.tsx
│   │   ├── BuyersScreen.tsx
│   │   └── ... more screens
│   ├── components/           # Reusable components
│   ├── navigation/
│   │   └── RootNavigator.tsx # Navigation setup
│   ├── state/
│   │   └── posStore.ts      # Zustand store (state management)
│   ├── types/
│   │   └── pos.ts           # TypeScript interfaces
│   ├── utils/
│   │   ├── currency.ts      # Currency formatting
│   │   └── cn.ts            # Class name helper
│   └── api/                 # API integrations
├── CLAUDE.md                # System instructions
├── DEVELOPMENT_GUIDE.md     # Development handbook
├── VERSION_HISTORY.md       # Version tracking
├── CONTRIBUTING.md          # This file
├── README.md                # Feature documentation
├── package.json             # Dependencies
└── app.json                 # App configuration
```

## Quick Start: Adding a Feature

### Example: Adding "Discount Support"

#### Step 1: Update State (src/state/posStore.ts)

```typescript
// Add to POSState interface
export interface POSState {
  // ... existing fields
  discountPercentage: number;
  setDiscountPercentage: (percentage: number) => void;
}

// In create() function, add:
discountPercentage: 0,
setDiscountPercentage: (percentage) =>
  set({ discountPercentage: percentage }),
```

#### Step 2: Create UI Component (if needed)

```typescript
// src/components/DiscountSelector.tsx
import React from "react";
import { View, Text, Pressable } from "react-native";
import { usePOSStore } from "../state/posStore";

export default function DiscountSelector() {
  const discountPercentage = usePOSStore((s) => s.discountPercentage);
  const setDiscountPercentage = usePOSStore((s) => s.setDiscountPercentage);

  return (
    <View className="p-4">
      <Text className="font-semibold mb-2">Discount %</Text>
      {[0, 5, 10, 15].map((percent) => (
        <Pressable
          key={percent}
          onPress={() => setDiscountPercentage(percent)}
          className={`p-2 rounded ${
            discountPercentage === percent ? "bg-blue-500" : "bg-gray-200"
          }`}
        >
          <Text>{percent}%</Text>
        </Pressable>
      ))}
    </View>
  );
}
```

#### Step 3: Use in Screen

```typescript
// In CashierPOSScreen.tsx, import and use:
import DiscountSelector from "../components/DiscountSelector";

// In JSX:
<DiscountSelector />
```

#### Step 4: Update Navigation (if new screen)

```typescript
// In src/navigation/RootNavigator.tsx

// Add to RootStackParamList:
export type RootStackParamList = {
  // ... existing screens
  DiscountSettings: undefined;
};

// Add Stack.Screen:
<Stack.Screen
  name="DiscountSettings"
  component={DiscountSettingsScreen}
  options={{
    headerShown: true,
    headerTitle: "Discount Settings",
  }}
/>
```

---

## Code Style Guidelines

### TypeScript
- Always use proper types, never use `any`
- Export interfaces from `src/types/pos.ts`
- Use `interface` for object types, `type` for unions

```typescript
// Good
interface Product {
  id: string;
  name: string;
  price: number;
}

// Avoid
const product: any = {};
```

### State Management
- Use individual Zustand selectors
- Never create objects in selectors
- Store only essential data (no duplicate data)

```typescript
// Good ✅
const discountPercentage = usePOSStore((s) => s.discountPercentage);
const setDiscountPercentage = usePOSStore((s) => s.setDiscountPercentage);

// Avoid ❌
const { discountPercentage, setDiscountPercentage } = usePOSStore();

// Avoid ❌
const discount = usePOSStore((s) => ({
  percentage: s.discountPercentage,
  set: s.setDiscountPercentage,
}));
```

### Components
- Use functional components with hooks
- Keep components focused and reusable
- Pass props instead of accessing store directly when possible

```typescript
// Good ✅
interface ProductCardProps {
  product: Product;
  onPress: () => void;
}

export default function ProductCard({ product, onPress }: ProductCardProps) {
  return <Pressable onPress={onPress}>...</Pressable>;
}

// Avoid ❌
export default function ProductCard() {
  const product = usePOSStore((s) => s.currentProduct);
  return <Pressable>...</Pressable>;
}
```

### Styling
- Use `className` for View and Text
- Use inline `style` for special components (Camera, LinearGradient)
- Use TailwindCSS classes consistently

```typescript
// Good ✅
<View className="flex-1 bg-gray-50 p-4">
  <Text className="text-lg font-bold">Title</Text>
</View>

// Good ✅
<CameraView style={{ flex: 1 }} facing="back" />

// Avoid ❌
<CameraView className="flex-1" /> // Camera doesn't support className
```

---

## Common Patterns

### Pattern 1: Adding a New Admin Feature

1. Create tab in AdminScreen
2. Add UI component
3. Add store functions for data management
4. Save data to Zustand store with persistence

### Pattern 2: Adding Currency Support

1. Format numbers with `formatCurrency(amount, currency)`
2. Get current currency from store: `usePOSStore((s) => s.currency)`
3. Update README currency list
4. Test with multiple currencies

### Pattern 3: Adding Search/Filter

1. Create `useMemo` with filter logic
2. Use FlatList or map through filtered results
3. Show "No results" state when empty
4. Update search placeholder to show searchable fields

### Pattern 4: Adding Modal

1. Create `showXModal` and `setShowXModal` state
2. Use Modal component with transparent background
3. Add error/info display in modal
4. Include cancel and confirm buttons

---

## Testing Checklist

Before submitting any feature:

### TypeScript
- [ ] No TypeScript errors: `npm run typecheck`
- [ ] All types properly defined
- [ ] No `any` types used
- [ ] Imports are correct

### Functionality
- [ ] Feature works as expected
- [ ] No console errors or warnings
- [ ] State updates correctly
- [ ] Data persists across app restart

### UX
- [ ] Keyboard dismisses on back
- [ ] Keyboard doesn't obscure content
- [ ] Navigation flows smoothly
- [ ] Loading states shown
- [ ] Error messages are helpful

### Data
- [ ] Test with sample data
- [ ] Test with empty data
- [ ] Test with large dataset
- [ ] Verify IMEI features still work if modified

### Compatibility
- [ ] Works on iOS
- [ ] Works with multiple currency options
- [ ] Works with different screen sizes
- [ ] Dark mode compatible

---

## Debugging Tips

### Check App Logs
```bash
# View expo logs in Vibecode LOGS tab
# Or check expo.log file
cat expo.log
```

### TypeScript Errors
```bash
npm run typecheck
```

### State Issues
Add debug logs:
```typescript
const items = usePOSStore((s) => s.items);
useEffect(() => {
  console.log("Items updated:", items);
}, [items]);
```

### Navigation Issues
Add debug logs:
```typescript
navigation.addListener("focus", () => {
  console.log("Screen focused");
});
```

---

## Git Workflow (if using git)

```bash
# Create feature branch
git checkout -b feature/discount-support

# Make changes and test locally

# Stage changes
git add .

# Commit with clear message
git commit -m "feat: Add discount percentage support to cashier POS

- Added discountPercentage to state
- Created DiscountSelector component
- Applied discount to cart total calculation
- Updated README with new feature"

# Push to repository
git push origin feature/discount-support

# Create pull request for review
```

### Commit Message Format
```
<type>: <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting
- `refactor`: Code restructuring
- `perf`: Performance improvement
- `test`: Tests

**Example:**
```
feat: Add barcode scanner support

- Integrated expo-camera for scanning
- Added barcode parsing logic
- Shows scanned IMEI in input field
- Added camera permission check

Closes #42
```

---

## Documentation Updates

### When Adding a Feature

1. **Update README.md**
   - Add to latest updates section
   - Explain user-facing benefits
   - Update feature list if applicable

2. **Update DEVELOPMENT_GUIDE.md**
   - Add to "Core Features & Files" if major
   - Add to best practices if relevant
   - Add troubleshooting tips

3. **Update VERSION_HISTORY.md**
   - Add to appropriate version section
   - Include in checklist

### Documentation Example
```markdown
**Feature Name** 🎯
- Brief description of what it does
- Key benefits to user
- Technical details if relevant
- How to access/use it
```

---

## Performance Considerations

### Do's ✅
- Use `useMemo` for expensive calculations
- Use FlatList for long lists
- Use individual Zustand selectors
- Lazy load images
- Debounce search input

### Don'ts ❌
- Don't create object selectors in Zustand
- Don't use `map()` for large lists
- Don't re-render entire tree unnecessarily
- Don't store derived data in state
- Don't make synchronous API calls

---

## Accessibility Guidelines

- Use proper Text components (no raw text in View)
- Maintain color contrast ratios
- Use semantic components
- Test with screen readers
- Provide alt text for images

---

## Security Best Practices

- Validate all user input
- Don't store sensitive data unencrypted
- Use Expo SecureStore for tokens
- Validate admin password on sensitive operations
- Never log sensitive information

---

## Questions Before Starting

Ask yourself:

1. **State**: Do I need new state? Where should it live?
2. **Navigation**: Do I need a new screen? Routes updated?
3. **Data**: Will data be persisted? Added to persist config?
4. **Types**: Are all types properly defined?
5. **Testing**: How will I test this feature?
6. **Documentation**: What needs documenting?
7. **Breaking Changes**: Will this affect existing features?

---

## Getting Help

1. Check DEVELOPMENT_GUIDE.md for patterns
2. Review similar existing features
3. Check TypeScript errors: `npm run typecheck`
4. Look at git history for similar changes
5. Test with Vibecode app logs

---

## Submitting a Feature for Review

Checklist before submission:

- [ ] Feature implemented and tested
- [ ] TypeScript check passes
- [ ] No console errors/warnings
- [ ] Documentation updated
- [ ] README updated with feature
- [ ] Code follows style guidelines
- [ ] Commit message clear and descriptive
- [ ] All tests passing
- [ ] IMEI features still work (if relevant)
