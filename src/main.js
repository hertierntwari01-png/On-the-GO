import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import App from './App.vue'
import { createRouter, createWebHistory } from 'vue-router'

// Pages
import AuthGatePage from './pages/AuthGatePage.vue'
import LandingPage from './pages/LandingPage.vue'
import ExpressPage from './pages/ExpressPage.vue'
import TripsPage from './pages/TripsPage.vue'
import DestinationPage from './pages/DestinationPage.vue'
import SummaryPage from './pages/SummaryPage.vue'
import PaymentPage from './pages/PaymentPage.vue'
import PaymentSuccessPage from './pages/PaymentSuccessPage.vue'
import RoutineTripsPage from './pages/RoutineTripsPage.vue'
import PlannerPage from './pages/PlannerPage.vue'
import TrackPage from './pages/TrackPage.vue'
import AccountPage from './pages/AccountPage.vue'
import ProfilePage from './pages/ProfilePage.vue'

// Wallet Pages
import WalletView from './pages/wallet/WalletView.vue'
import EntryDetailView from './pages/wallet/EntryDetailView.vue'
import NewEntryView from './pages/wallet/NewEntryView.vue'

const routes = [
    { path: '/', component: AuthGatePage },
    { path: '/home', component: LandingPage },
    { path: '/express', component: ExpressPage },
    { path: '/trips', component: TripsPage },
    { path: '/destination', component: DestinationPage },
    { path: '/summary', component: SummaryPage },
    { path: '/payment', component: PaymentPage },
    { path: '/payment-success', component: PaymentSuccessPage },
    { path: '/routine', component: RoutineTripsPage },
    { path: '/planner', component: PlannerPage },
    { path: '/track', component: TrackPage },
    { path: '/account', component: AccountPage },
    { path: '/profile', component: ProfilePage },
    // Wallet routes
    { path: '/wallet', component: WalletView },
    { path: '/wallet/entry/new', component: NewEntryView },
    { path: '/wallet/entry/:id', component: EntryDetailView },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

const app = createApp(App)

// Initialize Pinia for global state management
app.use(createPinia())

// Initialize Vue Router
app.use(router)

app.mount('#app')
