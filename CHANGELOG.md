# Changelog

Summary of all tooling fixes, layout updates, and UI changes made in the repository.

## 1. Dependencies & Tooling Fixes

- **`package.json` & `package-lock.json`**
  - Updated `expo` to `~58.1.3` to match the rest of the Expo SDK 58 packages (`expo-router`, `react-native`, etc.), resolving the Metro `ERR_PACKAGE_PATH_NOT_EXPORTED` error for `./src/lib/TerminalReporter`.
- **`tsconfig.json`**
  - Removed the deprecated `"baseUrl": "."` compiler option and updated `paths` to `{"@/*": ["./src/*"]}` to resolve TypeScript 6 deprecation error `TS5101`.
- **`src/services/api/client.ts` & `src/services/api/errors.ts`**
  - Replaced `axios.create(...)` and `axios.isAxiosError(...)` with named imports (`create` and `isAxiosError`) from `"axios"` to clear ESLint `import/no-named-as-default-member` warnings.

## 2. Navigation & Layout

- **`src/components/layout/BottomNavBar.tsx` (New)**
  - Created a standalone floating bottom navigation bar positioned `8px` from the left and right edges (`left: 8`, `right: 8`) and offset above the bottom safe area (`Math.max(bottomInset, 8)`).
  - Displays Feather icons, labels, and a cart item count badge for `home`, `menu`, `cart`, and `account`.
  - Removed the **Admin Panel** button from the UI until database-backed authentication is implemented.
- **`src/app/(tabs)/index.tsx`**
  - Replaced the top horizontal `navScroll` bar with `BottomNavBar`.
  - Added bottom scroll padding (`92 + Math.max(insets.bottom, 8)`) to `ScrollView` so page content and the footer are not obscured by the floating navbar.

## 3. Storefront UI Updates (`src/app/(tabs)/index.tsx`)

- **Header Brand Spacing**
  - Adjusted `styles.header` `paddingLeft` to `4` so the logo and `"Al-Anabtawi Sweets"` sit `4px` from the left side of the screen.
- **Landing Hero**
  - Increased `"حلويات العنبتاوي · Berlin"` (`heroKicker`) font size to `16` and added `4px` extra top spacing (`paddingTop: 34`, `marginTop: 4`).
  - Reduced `heroTitle` (`fontSize: 32`, `lineHeight: 36`) and `heroSub` (`fontSize: 14`, `lineHeight: 20`) and shifted `heroContent` further left (`paddingLeft: 14`).
- **Our Story Shortcut**
  - Replaced the full inline story card on the home screen with a compact `storyShortcut` button that opens the full "Our Story" card inside a `Modal`.
- **Berlin Favourites Section Header**
  - Reduced `sectionHeading` to `fontSize: 22` (`lineHeight: 26`) with `flex: 1` so the `Menu →` button stays fixed and aligned on the right.
- **Product Cards**
  - Kept the card structure intact and moved the item price into the bottom row (`cardAddRow`) on the same line as a `+` button (`cardAddButton`) on the right.
  - Tapping the `+` button opens the product detail/options modal.
- **Account Sign-In**
  - Centered the Sign In / Create Account form inside a floating elevated card (`flyingAuthCard` inside `authCenterWrap`) in the middle of the Account page when signed out.

## 4. Verification

- `npm run typecheck` (`tsc --noEmit`): Passed with 0 errors.
- `npm run lint` (`eslint .`): Passed with 0 errors and 0 warnings.

