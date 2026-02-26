import { createRootRoute, createRoute, createRouter, RouterProvider, Outlet } from '@tanstack/react-router';
import Landing from './pages/Landing';
import Login from './pages/Login';
import RiderRegister from './pages/RiderRegister';
import CaptainRegister from './pages/CaptainRegister';
import RiderDashboard from './pages/RiderDashboard';
import RiderBooking from './pages/RiderBooking';
import RiderActiveRide from './pages/RiderActiveRide';
import CaptainDashboard from './pages/CaptainDashboard';
import CaptainActiveRide from './pages/CaptainActiveRide';
import AdminPanel from './pages/AdminPanel';
import AppLayout from './components/AppLayout';

// Root route with layout (used for all non-admin routes)
const rootRoute = createRootRoute({
    component: () => (
        <AppLayout>
            <Outlet />
        </AppLayout>
    ),
});

const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: Landing,
});

const loginRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/login',
    component: Login,
});

const riderRegisterRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/rider/register',
    component: RiderRegister,
});

const captainRegisterRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/captain/register',
    component: CaptainRegister,
});

const riderDashboardRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/rider/dashboard',
    component: RiderDashboard,
});

const riderBookRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/rider/book',
    component: RiderBooking,
});

const riderActiveRideRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/rider/active-ride',
    component: RiderActiveRide,
});

const captainDashboardRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/captain/dashboard',
    component: CaptainDashboard,
});

const captainActiveRideRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/captain/active-ride',
    component: CaptainActiveRide,
});

// Admin route — uses rootRoute but AdminPanel manages its own full-page layout
const adminRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/admin',
    component: AdminPanel,
});

const routeTree = rootRoute.addChildren([
    indexRoute,
    loginRoute,
    riderRegisterRoute,
    captainRegisterRoute,
    riderDashboardRoute,
    riderBookRoute,
    riderActiveRideRoute,
    captainDashboardRoute,
    captainActiveRideRoute,
    adminRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router;
    }
}

export default function App() {
    return <RouterProvider router={router} />;
}
