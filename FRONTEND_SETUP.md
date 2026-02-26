# On The Go - Frontend Setup

A modern, responsive bus booking application built with Vue 3.

## Quick Start

### Installation

```bash
# Install frontend dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
src/
├── components/          # Reusable Vue components
│   ├── BottomNav.vue   # Mobile bottom nav & desktop sidebar
│   ├── ProfileMenu.vue # User profile dropdown menu
│   ├── ThemeToggle.vue
│   └── ...
├── pages/              # Full page components
│   ├── AuthGatePage.vue     # Login/Signup (shows when not authenticated)
│   ├── AccountPage.vue      # User profile, wallet, transactions
│   ├── LandingPage.vue      # Home page
│   └── ...
├── composables/        # Reusable composition API hooks
├── store/              # Global reactive state
│   └── index.js        # Central store
├── translations/       # Multi-language support
│   └── index.js        # EN, RW, FR translations
├── App.vue            # Root component
└── main.js            # Router configuration
```

## Features

### Authentication Flow

1. **First Visit**: User sees AuthGatePage (login/signup)
2. **Sign Up**: Create account with name, email, phone, password
3. **Sign In**: Login with email and password
4. **Auto-Login**: Session persists via localStorage
5. **Logout**: Clears session and returns to AuthGatePage

### User Features

- **Profile Management**: View and edit user information
- **Wallet System**: Check balance, recent transactions
- **Deposits**: Add money via MTN MoMo, Airtel, or Card
- **Withdrawals**: Transfer money to bank account
- **Transaction History**: Track all deposits/withdrawals
- **Multi-Language**: English, Kinyarwanda, French support

### Location & Booking Features

- **Track Page**: Real-time location tracking with map view
- **Journey Planner**: Plan trips with distance/time estimates
- **Bus Booking**: Search and book bus tickets
- **Routine Trips**: Save favorite routes for quick booking

## Backend Connection

### API Endpoints

The frontend connects to backend at: `http://localhost:5000/api`

**Required Backend Setup:**
1. Install MongoDB
2. Run backend server: `npm run dev` (in backend directory)
3. Backend should be available at `http://localhost:5000`

### Authentication Headers

Protected API calls include JWT token:
```
Authorization: Bearer {token}
```

Token is stored in:
- localStorage (persists across sessions)
- Vuex store (reactive state)

## Routing

| Route | Purpose | Auth Required |
|-------|---------|---------------|
| `/` | Login/Signup Gate | No |
| `/home` | Landing Page | Yes |
| `/express` | Express Bus Selection | Yes |
| `/trips` | View Trips | Yes |
| `/track` | Location Tracking | Yes |
| `/planner` | Trip Planner | Yes |
| `/account` | User Account & Wallet | Yes |
| `/routine` | Routine Trips | Yes |

## Responsive Design

- **Mobile** (< 500px): Bottom navigation bar
- **Desktop** (>= 500px): Collapsible sidebar

```css
/* Mobile Navigation */
Bottom nav with 4 quick links

/* Desktop Navigation */
Left sidebar (220px)
- Collapsible to 60px
- Logo, menu sections, profile
```

## Multi-Language Support

Supported languages:
- **English** (en)
- **Kinyarwanda** (rw)
- **French** (fr)

Toggle language in settings or top menu. Current selection persists in localStorage.

## State Management

### Global Store (Vuex-like using reactive())

```javascript
store = {
  user: { name, email, phone, walletBalance, ... },
  token: "jwt_token",
  currentLang: "en",
  darkMode: false,
  sidebarOpen: true,
  bookingData: { ... },
  locationData: { ... }
}
```

Access in any component:
```vue
<script setup>
import { store } from '@/store/index.js'

const userName = computed(() => store.user?.name)
</script>
```

## Styling

### CSS Variables

- **Colors**: `--bg-primary`, `--text-primary`, `--primary-color`
- **Spacing**: `--spacing-sm`, `--spacing-md`, `--spacing-lg`
- **Borders**: `--border-radius`, `--border-color`

### Dark Mode

Toggle via theme button. Persists in localStorage:
```javascript
store.darkMode = true
```

## Build & Deployment

### Development
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Dependencies

- **Vue 3**: Frontend framework
- **Vue Router**: Client-side routing
- **Font Awesome 6.4**: Icon library
- **Fetch API**: HTTP requests to backend

## Environment Setup

Create `.env.local` if needed:
```
VITE_API_URL=http://localhost:5000/api
```

## Common Issues

### "Cannot find module" error
```bash
npm install
```

### Port 5173 already in use
```bash
npm run dev -- --port 5174
```

### Authentication not persisting
- Check if localStorage is enabled
- Verify token is being saved after login
- Clear browser cache and try again

### Backend connection errors
- Ensure backend is running on port 5000
- Check CORS configuration in backend .env
- Verify MONGODB_URI is correct
- Check browser console for detailed error

## Development Tips

1. **Vue DevTools**: Install browser extension for debugging
2. **Network Tab**: Monitor API calls in DevTools
3. **Console Errors**: Check browser console for issues
4. **Hot Reload**: Changes to components auto-refresh
5. **Component Structure**: Keep components reusable and focused

## Contributing

1. Follow Vue 3 Composition API best practices
2. Use scoped CSS for component styling
3. Add translations for new text strings
4. Test on both mobile and desktop
5. Maintain consistent code formatting

## License

MIT

## Support

For issues or questions, check:
- Backend error messages in backend console
- Frontend errors in browser console
- Check backend MONGODB_URI configuration
- Verify both frontend and backend are running
