import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

// Pages
import Home from "@/pages/Home";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Checkout from "@/pages/Checkout";
import Profile from "@/pages/Profile";
import Orders from "@/pages/Orders";
import Wishlist from "@/pages/Wishlist";
import AdminLayout from "@/pages/admin/AdminLayout";
import Dashboard from "@/pages/admin/Dashboard";
import AdminProducts from "@/pages/admin/Products";
import AdminOrders from "@/pages/admin/Orders";
import AdminUsers from "@/pages/admin/Users";
import NotFound from "@/pages/not-found";

// Components
import { Navbar } from "@/components/shared/Navbar";
import { CategoryNav } from "@/components/shared/CategoryNav";
import { BottomNav } from "@/components/shared/BottomNav";
import { Footer } from "@/components/shared/Footer";
import { AuthModal } from "@/components/shared/AuthModal";
import { CartDrawer } from "@/components/shared/CartDrawer";
import { CartAnimation } from "@/components/shared/CartAnimation";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col w-full relative">
      <Navbar />
      <CategoryNav />
      <main className="flex-1 w-full relative z-0 pb-16 md:pb-0">
        {children}
      </main>
      <Footer />
      <AuthModal />
      <CartDrawer />
      <CartAnimation />
      <BottomNav />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/admin" component={() => <AdminLayout><Dashboard /></AdminLayout>} />
      <Route path="/admin/products" component={() => <AdminLayout><AdminProducts /></AdminLayout>} />
      <Route path="/admin/orders" component={() => <AdminLayout><AdminOrders /></AdminLayout>} />
      <Route path="/admin/users" component={() => <AdminLayout><AdminUsers /></AdminLayout>} />

      <Route path="/">
        <PublicLayout><Home /></PublicLayout>
      </Route>
      <Route path="/products">
        <PublicLayout><Products /></PublicLayout>
      </Route>
      <Route path="/products/:id">
        <PublicLayout><ProductDetail /></PublicLayout>
      </Route>
      <Route path="/checkout">
        <PublicLayout><Checkout /></PublicLayout>
      </Route>
      <Route path="/profile">
        <PublicLayout><Profile /></PublicLayout>
      </Route>
      <Route path="/orders">
        <PublicLayout><Orders /></PublicLayout>
      </Route>
      <Route path="/wishlist">
        <PublicLayout><Wishlist /></PublicLayout>
      </Route>

      <Route>
        <PublicLayout><NotFound /></PublicLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
