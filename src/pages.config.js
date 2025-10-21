import Home from './pages/Home';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import DriverDashboard from './pages/DriverDashboard';
import DriverRegister from './pages/DriverRegister';
import CorporateDashboard from './pages/CorporateDashboard';
import HotelDashboard from './pages/HotelDashboard';
import DispatcherDashboard from './pages/DispatcherDashboard';
import Wallet from './pages/Wallet';
import Support from './pages/Support';
import Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "Register": Register,
    "UserDashboard": UserDashboard,
    "DriverDashboard": DriverDashboard,
    "DriverRegister": DriverRegister,
    "CorporateDashboard": CorporateDashboard,
    "HotelDashboard": HotelDashboard,
    "DispatcherDashboard": DispatcherDashboard,
    "Wallet": Wallet,
    "Support": Support,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: Layout,
};