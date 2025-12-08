# Quick Reference - Common Tasks

## Frequently Used Commands

```bash
# Start the app
npm start

# Type check TypeScript
npm run typecheck

# Lint code
npm run lint

# View logs
cat expo.log
```

## Quick Code Snippets

### 1. Using Zustand Store

```typescript
// Import
import { usePOSStore } from "../state/posStore";

// Get state
const currentCashier = usePOSStore((s) => s.currentCashier);

// Get action
const addSale = usePOSStore((s) => s.addSale);

// Use in effect
useEffect(() => {
  if (currentCashier) {
    // Do something
  }
}, [currentCashier]);
```

### 2. Format Currency

```typescript
import { formatCurrency } from "../utils/currency";

const currency = usePOSStore((s) => s.currency);

// Use it
<Text>{formatCurrency(100.50, currency)}</Text>
// Output: $100.50 (if USD) or ₵100.50 (if GHS)
```

### 3. Create a Modal

```typescript
const [showModal, setShowModal] = useState(false);

// JSX
<Modal
  visible={showModal}
  transparent
  animationType="fade"
>
  <View className="flex-1 bg-black/50 justify-center items-center">
    <View className="bg-white rounded-2xl p-6">
      {/* Content */}
    </View>
  </View>
</Modal>
```

### 4. Navigate to Screen

```typescript
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/RootNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const navigation = useNavigation<NavigationProp>();

// Navigate
navigation.navigate("ScreenName", { param: "value" });

// Go back
navigation.goBack();

// Reset (clear stack)
navigation.reset({
  index: 0,
  routes: [{ name: "MainTabs" }],
});
```

### 5. Display Items in List

```typescript
// Using map
{items.map((item) => (
  <View key={item.id}>
    <Text>{item.name}</Text>
  </View>
))}

// Using FlatList (for large lists)
<FlatList
  data={items}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => (
    <View>
      <Text>{item.name}</Text>
    </View>
  )}
/>
```

### 6. Show Error/Success Message

```typescript
const [showError, setShowError] = useState(false);
const [errorMessage, setErrorMessage] = useState("");

const showErrorModal = (message: string) => {
  setErrorMessage(message);
  setShowError(true);
};

// Use
showErrorModal("Invalid IMEI format");

// Modal
<Modal visible={showError} transparent animationType="fade">
  <View className="flex-1 bg-black/50 justify-center items-center">
    <View className="bg-white rounded-2xl p-6">
      <Text className="text-lg font-bold">{errorMessage}</Text>
      <Pressable
        onPress={() => setShowError(false)}
        className="mt-4 bg-blue-500 p-3 rounded"
      >
        <Text className="text-white">OK</Text>
      </Pressable>
    </View>
  </View>
</Modal>
```

### 7. Filter and Search

```typescript
const [searchQuery, setSearchQuery] = useState("");

const filteredData = useMemo(() => {
  if (!searchQuery) return data;

  return data.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.includes(searchQuery)
  );
}, [data, searchQuery]);
```

### 8. Add New State to Store

```typescript
// In src/state/posStore.ts

interface POSState {
  // ... existing
  myNewFeature: boolean;
  setMyNewFeature: (value: boolean) => void;
}

export const usePOSStore = create<POSState>()(
  persist(
    (set) => ({
      // ... existing
      myNewFeature: false,
      setMyNewFeature: (value) => set({ myNewFeature: value }),
    }),
    {
      name: "pos-store",
      version: 1,
      // Add to this array to persist:
      partialize: (state) => ({
        currentCashier: state.currentCashier,
        inventory: state.inventory,
        // Add your new feature here
        myNewFeature: state.myNewFeature,
      }),
    }
  )
);
```

### 9. Add Navigation Screen

```typescript
// 1. Add to RootStackParamList
export type RootStackParamList = {
  // ... existing
  MyNewScreen: { id: string };
};

// 2. Add Stack.Screen
<Stack.Screen
  name="MyNewScreen"
  component={MyNewScreen}
  options={{
    headerShown: true,
    headerTitle: "My New Screen",
  }}
/>

// 3. Use in component
const navigation = useNavigation<NavigationProp>();
navigation.navigate("MyNewScreen", { id: "123" });

// 4. Receive params
const route = useRoute<RouteProp<RootStackParamList, "MyNewScreen">>();
const { id } = route.params;
```

### 10. Format Date

```typescript
import { format } from "date-fns";

// Format date
<Text>{format(new Date(saleDate), "MMMM d, yyyy")}</Text>
// Output: December 8, 2024

// Other formats
format(new Date(), "yyyy-MM-dd") // 2024-12-08
format(new Date(), "EEEE") // Sunday
format(new Date(), "MMM d, yy") // Dec 8, 24
```

---

## File Locations Quick Map

| Task | File |
|------|------|
| Add state/store function | `src/state/posStore.ts` |
| Create new screen | `src/screens/NewScreen.tsx` |
| Add TypeScript types | `src/types/pos.ts` |
| Add utility function | `src/utils/utility.ts` |
| Configure navigation | `src/navigation/RootNavigator.tsx` |
| Format currency | `src/utils/currency.ts` |
| Add component | `src/components/Component.tsx` |
| API integration | `src/api/service.ts` |

---

## Common Error Solutions

### "Screen not found in navigation stack"
**Solution**: Add screen to RootStackParamList and Stack.Screen in RootNavigator.tsx

### "Cannot read property of undefined"
**Solution**: Add proper type checking and optional chaining
```typescript
// Good
{sale?.items?.map(...)}

// Also good
if (sale && sale.items) {
  // Use sale.items
}
```

### "Text strings must be rendered in Text component"
**Solution**: Wrap text in `<Text>` component
```typescript
// Wrong
<View>Hello</View>

// Correct
<View><Text>Hello</Text></View>
```

### "useEffect infinite loop"
**Solution**: Add proper dependencies
```typescript
// Wrong - runs every render
useEffect(() => {
  fetchData();
});

// Correct
useEffect(() => {
  fetchData();
}, [id]); // Depends only on id
```

### "Zustand object selector causes re-renders"
**Solution**: Use individual selectors
```typescript
// Wrong - creates new object every render
const { a, b } = usePOSStore((s) => ({ a: s.a, b: s.b }));

// Correct - primitive selectors
const a = usePOSStore((s) => s.a);
const b = usePOSStore((s) => s.b);
```

### "IMEI not showing in multi-device sales"
**Solution**: Ensure cart items are expanded with IMEI data before saving
```typescript
// In proceedToPayment:
const cartWithIMEI = cart.flatMap((item) => {
  if (item.type === "device") {
    // Expand each quantity unit with IMEI
    return Array.from({ length: item.quantity }).map((_, i) => ({
      ...item,
      quantity: 1,
      id: `${item.id}-unit-${i}`,
      details: {
        ...item.details,
        imei: imeiInputs[`${item.id}-${i}`]?.imei || "",
      },
    }));
  }
  return [item];
});
```

---

## Testing IMEI Features

### Manual Testing Checklist
- [ ] Add single device with IMEI → shows in history
- [ ] Add 3 of same device with different IMEIs → all show in history
- [ ] Add multiple different devices → each shows own IMEI
- [ ] Search by IMEI → finds all matching sales
- [ ] Edit and resave → IMEIs preserved
- [ ] Delete sale → doesn't affect other sales' IMEIs

### Test Data Setup
1. Open Admin screen
2. Click "Test Data" button
3. Adds 10 of each iPhone model
4. Adds common accessories
5. Use these for testing

---

## Performance Monitoring

### Check for Re-renders
Add this to component:
```typescript
useEffect(() => {
  console.log("Component rendered");
});
```
If logged many times unnecessarily, optimize.

### Check for Memory Leaks
1. Navigate between screens multiple times
2. Check if app slows down
3. Look for growing console logs

### Monitor State Updates
```typescript
const items = usePOSStore((s) => s.items);
useEffect(() => {
  console.log("Items changed:", items);
}, [items]);
```

---

## Before Each Release

Checklist:
```bash
# 1. Type check
npm run typecheck

# 2. Lint
npm run lint

# 3. Test features manually
# - Single device sale
# - Multi-device sale with IMEIs
# - Cashier login/logout/back
# - Currency switching
# - Search functionality

# 4. Check logs
cat expo.log

# 5. View in Vibecode app
# Test on actual device
```

---

## Useful Links & Resources

- **React Native Docs**: https://reactnative.dev
- **Expo Docs**: https://docs.expo.dev
- **React Navigation**: https://reactnavigation.org
- **TailwindCSS**: https://tailwindcss.com
- **Zustand**: https://github.com/pmndrs/zustand
- **TypeScript Handbook**: https://www.typescriptlang.org/docs

---

## Getting Help

1. **Check Documentation**
   - DEVELOPMENT_GUIDE.md - Architecture
   - CONTRIBUTING.md - Code patterns
   - VERSION_HISTORY.md - What was added

2. **Look at Similar Code**
   - Search for similar feature implementation
   - Check how it was done before
   - Reuse patterns

3. **Debug Systematically**
   - Add console.log statements
   - Check TypeScript errors: `npm run typecheck`
   - Review Vibecode logs
   - Test with simpler data first

4. **Reference Implementation**
   - How IMEI is captured in CashierPOSScreen
   - How multi-currency is handled
   - How search is implemented in SalesScreen
   - How admin features work in AdminScreen

---

**Last Updated**: December 8, 2024
**App Version**: 1.0.0 Production Ready
