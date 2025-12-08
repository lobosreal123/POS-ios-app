# First Time Setup & Launch Checklist

Welcome! This checklist helps you get started with Apple Bazaar POS System.

## ✅ Initial Setup (First Time Only)

### 1. App Installation
- [ ] App is running in Vibecode
- [ ] No errors in LOGS tab
- [ ] Dashboard displays correctly
- [ ] All tabs visible at bottom (Home, Sales, Buyers, Admin)

### 2. First Time Configuration
- [ ] Log in to Admin (password: `admin123`)
- [ ] Change admin password (IMPORTANT for security)
- [ ] Set preferred currency (USD or GHS) in Admin → Settings
- [ ] Verify currency displays correctly across app

### 3. Populate Test Data (Optional but Recommended)
- [ ] In Admin → Inventory tab, click "Test Data" button
- [ ] Verify test iPhone models appear in inventory
- [ ] Verify accessories appear in inventory
- [ ] Verify stock counts are correct

### 4. Create Cashier Users
- [ ] Go to Admin → Users tab
- [ ] Create at least one cashier user
  - Example: Username: `cashier1`, Password: `pass123`, Name: `John Doe`
- [ ] Make sure user is Active

### 5. Test Cashier Login
- [ ] Click "Cashier POS" button on Home
- [ ] See login screen
- [ ] Login with cashier credentials
- [ ] Verify you enter POS successfully

---

## 🚀 First Sale - Step by Step

### Step 1: Select Device
1. In Cashier POS, click "Add Device"
2. Select iPhone model (e.g., iPhone 17 Pro)
3. Select Storage (e.g., 256GB)
4. Select Color (e.g., Midnight Black)
5. Confirm condition (New/Refurbished/Used)
6. Device appears in cart

### Step 2: Add Customer
1. Click "Add Customer" button
2. Scroll to find or create customer
3. If new customer, fill in name (phone optional)
4. Select/create customer

### Step 3: Enter IMEI
1. Click "Enter IMEI Numbers"
2. Modal appears showing device count
3. For single device: Enter 15-digit IMEI
4. iPhone won't show IMEI 2 or Serial fields
5. Click button to complete IMEI entry

### Step 4: Process Payment
1. Review cart total
2. Choose payment method (Cash or Mobile Money)
3. Enter amount
4. "Complete Sale" button appears when amount entered
5. Click to confirm sale

### Step 5: Verify Sale
1. Return to Home
2. Check "Today's Revenue" updated
3. Go to Sales tab
4. Find your sale in history
5. IMEI should display in card

---

## 📝 Daily Workflow

### Morning (Opening)
- [ ] Open app
- [ ] Login with cashier credentials
- [ ] Check unpaid orders (if any from yesterday)
- [ ] Verify currency setting (if needed)

### Throughout Day
- [ ] Process sales through Cashier POS
- [ ] Multiple devices: add all to cart before payment
- [ ] Verify IMEI captured for each device
- [ ] Handle partial/unpaid orders as needed

### Evening (Closing)
- [ ] Logout from Cashier POS
- [ ] Check Sales History (should show all day's sales)
- [ ] Verify revenue in Home tab
- [ ] Note any unpaid orders for follow-up

---

## 🔧 Common First-Time Issues

### Issue: "Can't Login to POS"
**Solution**:
1. Verify username and password are correct
2. Check that cashier user is "Active" in Admin
3. Try logout and login again
4. Restart app if needed

### Issue: "IMEI field won't appear"
**Solution**:
1. Close IMEI modal
2. Re-open by clicking "Enter IMEI Numbers"
3. Check that device is added to cart
4. Verify quantity shows correctly

### Issue: "Sale not appearing in history"
**Solution**:
1. Complete full sale process (don't cancel)
2. Check Sales History is filtering correctly (clear search)
3. Wait a moment for display to update
4. Switch to different tab and back

### Issue: "Currency shows wrong symbol"
**Solution**:
1. Go to Admin → Settings
2. Verify currency is set correctly (USD or GHS)
3. Close and reopen app
4. Check all screens for updated currency

---

## 🎯 Key Features to Try

### Test Each Feature Once
- [ ] Add single device sale with IMEI
- [ ] Add multiple devices (quantity > 1) with different IMEIs
- [ ] Test search in Sales History (search by IMEI)
- [ ] Toggle currency between USD and GHS
- [ ] Create unpaid order and complete payment later
- [ ] View sale details with full IMEI information
- [ ] Add customer manually
- [ ] Add custom item (not iPhone) to sale

### Verify Data Persistence
- [ ] Complete a sale
- [ ] Restart app
- [ ] Check sale still appears in Sales History
- [ ] Verify currency setting persists
- [ ] Verify cashier login persists

---

## 🛠️ Troubleshooting Commands

### Check for Errors
View logs in Vibecode app LOGS tab

### TypeScript Check
```bash
npm run typecheck
```
Should show: `Successfully compiled 0 errors`

### Linting
```bash
npm run lint
```

---

## ❓ Quick Questions

**Q: What's the default admin password?**
A: `admin123` - Change it in Admin panel after first login

**Q: Can I add products that aren't iPhones?**
A: Yes! Use "Custom Items" tab in Admin to add any product

**Q: Do IMEIs need to be real?**
A: No, use test data or any 15-digit numbers for testing

**Q: What happens when stock runs out?**
A: Device becomes unavailable for selection in POS

**Q: Can I change currency?**
A: Yes, in Admin → Settings. Changes apply everywhere

**Q: Will my data be saved?**
A: Yes, all sales, inventory, and settings persist automatically

**Q: How do I reset to factory settings?**
A: Reinstall app (data will be cleared)

---

## 📞 Getting Help

1. **Check documentation**:
   - README.md - Features overview
   - DEVELOPMENT_GUIDE.md - How things work
   - QUICK_REFERENCE.md - Code examples

2. **Check logs**:
   - Vibecode LOGS tab shows runtime errors
   - expo.log file in app directory

3. **Test with sample data**:
   - Use "Test Data" button to populate inventory
   - Use test IMEIs (any 15-digit number)
   - Create test customers easily

---

## 🎓 Learning Path

### Day 1: Getting Familiar
- [ ] Setup and configure app
- [ ] Create test cashier users
- [ ] Load test data
- [ ] Process one test sale

### Day 2: Daily Operations
- [ ] Process multiple sales
- [ ] Try multi-device sale
- [ ] Search for sales by IMEI
- [ ] Complete unpaid order

### Day 3: Advanced
- [ ] Add custom item
- [ ] Test with different currency
- [ ] Manage inventory
- [ ] View analytics in Home

### Week 1: Confident User
- [ ] All features used regularly
- [ ] Comfortable with IMEI entry
- [ ] Quick payment processing
- [ ] Familiar with sales history

---

## 📋 Maintenance Checklist (Weekly)

- [ ] Verify all sales recorded correctly
- [ ] Check inventory levels (restock if needed)
- [ ] Review unpaid orders (follow up on payment)
- [ ] Verify cashier users are current
- [ ] Check for any app errors in logs

---

## 🚀 Next Steps

After you're comfortable:

1. **Read [DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md)** to understand code structure
2. **Check [VERSION_HISTORY.md](./VERSION_HISTORY.md)** for planned features
3. **See [CONTRIBUTING.md](./CONTRIBUTING.md)** if you want to add features

---

**App Version**: 1.0.0
**Status**: Production Ready
**Last Updated**: December 8, 2024

Enjoy using Apple Bazaar! 🎉
