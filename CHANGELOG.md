# Changelog

Summary of all tooling fixes, architecture additions, role-based workflows, and UI/UX updates made in the repository.

## 1. Dependencies & Tooling Fixes

- **`package.json` & `package-lock.json`**
  - Updated `expo` to `~58.1.3` to match the rest of the Expo SDK 58 packages (`expo-router`, `react-native`, etc.), resolving the Metro `ERR_PACKAGE_PATH_NOT_EXPORTED` error for `./src/lib/TerminalReporter`.
- **`tsconfig.json`**
  - Removed the deprecated `"baseUrl": "."` compiler option and updated `paths` to `{"@/*": ["./src/*"]}` to resolve TypeScript 6 deprecation error `TS5101`.
- **`src/services/api/client.ts` & `src/services/api/errors.ts`**
  - Replaced `axios.create(...)` and `axios.isAxiosError(...)` with named imports (`create` and `isAxiosError`) from `"axios"` to clear ESLint `import/no-named-as-default-member` warnings.

## 2. State Management, Fake Auth & Role-Based Routing

- **`src/features/store/types.ts` (New)**
  - Defined shared types for `UserRole` (`client`, `admin`, `employee`, `accountant`), `UserSession`, `CardLayout` (`grid` | `horizontal`), `Product` (`pricesBySize`, `showOnHome`, `showOnMenu`, `available`), `Order` (`not_processed`, `processed`, `delivered`, `rating`, `feedbackText`), `Driver`, and `RoleAccessConfig`.
- **`src/features/store/seed-data.ts` (New)**
  - Added fake-auth test accounts (`admin@anabtawi.de`, `employee@anabtawi.de`, `accountant@anabtawi.de`, `client@anabtawi.de`), Berlin delivery districts (`DISTRICTS`), weight tiers (`WEIGHTS`), Berlin drivers (`INITIAL_DRIVERS`), products (`INITIAL_PRODUCTS`), and sample orders (`INITIAL_ORDERS`).
- **`src/features/store/use-app-store.ts` (New)**
  - Created a Zustand store (`useAppStore`) managing fake-auth sign-in/sign-out, Admin role-access permissions, client card layout mode, product visibility/descriptions/size-based pricing, order placement, driver assignment (`getBestDriverForDistrict`), delivery completion, and client feedback submission.
- **`src/components/layout/BottomNavBar.tsx` (New)**
  - Created a standalone floating bottom navigation bar positioned `8px` from the left and right edges (`left: 8`, `right: 8`) and offset above the bottom safe area (`Math.max(bottomInset, 8)`).
  - Displays `home`, `menu`, `cart`, and `account` tabs, plus dynamically shows `admin`, `employee`, or `accountant` based on the signed-in role and Admin's access permissions.

## 3. Role Workspaces & Button-Driven UX

- **Admin Panel — `src/features/views/AdminView.tsx` (New)**
  - Organized into a **4-button Feature Hub** so each tool opens in its own focused view with an **All Admin Features** back button:
    1. **Role Access:** Enable/disable `Employee` and `Accountant` access and granular permissions (`Process Orders`, `Assign Drivers`, `View Revenue`, `Order Ledger`).
    2. **Client Item Layout:** Switch client Home and Menu cards between **2-Column Grid** and **Horizontal (`4px` gap)** (`gap: 4`).
    3. **Menu & Size Pricing:** Compact item list with an **Edit** button per product to update `Available`, `Show on Home`, `Show on Menu`, descriptions, and all 5 size prices (`½ oz`, `1 oz`, `0.5 kg`, `1.0 kg`, `1.5 kg`).
    4. **Feedback & Analysis:** Visual bar-chart rating distribution (`5 ★` to `1 ★`), average score, and grouped feedback sections for **Ratings 1 & 2**, **Ratings 3 & 4**, and **Rating 5**.
- **Employee Workspace — `src/features/views/EmployeeView.tsx` (New)**
  - Enforces Admin's `employee.enabled` access setting.
  - Features two top selector buttons:
    - **Not Processed (N):** Lists pending orders with customer name, phone number, selected Berlin district, village/address description, items, automatic **Best Driver** recommendation (`getBestDriverForDistrict`), and **Assign Driver & Mark Processed**.
    - **Processed (N):** Lists processed/delivered orders with assigned driver details and **Mark as Delivered**.
- **Accountant Dashboard — `src/features/views/AccountantView.tsx` (New)**
  - Enforces Admin's `accountant.enabled` access setting.
  - Features two top selector buttons (**Revenue Summary** for total/cash/card revenue and **Order Ledger** for per-order financial records).

## 4. Storefront, Checkout & Client Feedback (`src/app/(tabs)/index.tsx`)

- **Header & Hero:** Set `styles.header` `paddingLeft` to `4`, enlarged `"حلويات العنبتاوي · Berlin"` (`heroKicker`) with `4px` extra top spacing, scaled down `heroTitle` / `heroSub` and shifted `heroContent` left, and reduced the "Explore the menu" heading so `Menu →` stays aligned.
- **Our Story Shortcut:** Replaced the large inline story card with a compact `storyShortcut` button that opens the full story inside a `Modal`.
- **Product Cards:** Kept the card layout intact, moved the price onto the same bottom row as a `+` button (`cardAddButton`), and wired Home/Menu to respect `cardLayout` (`grid` or `horizontal` with `4px` gap), `showOnHome`, `showOnMenu`, `available`, and `pricesBySize`.
- **Checkout:** Controlled inputs for Customer Name, German Mobile Number, Berlin Delivery Place (from `DISTRICTS`), Village / Street Description, and Payment Method (`cash` / `card`), creating live `not_processed` orders in `useAppStore`.
- **Account & Post-Delivery Feedback:** Centered `flyingAuthCard` with one-tap **Quick Test Login** role buttons (`admin`, `employee`, `accountant`, `client`); delivered orders in Order History prompt the client for a **1–5 ★** rating that opens a centered **flying feedback modal** to submit their written review.

## 5. Verification

- `tsc --noEmit`: Passed with 0 errors.
- `npm run lint`: Passed with 0 errors and 0 warnings.
