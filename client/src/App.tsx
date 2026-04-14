import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import { useEffect } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import CommunityResourcesHome from "./pages/CommunityResourcesHome";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import DesignGallery from "./pages/DesignGallery";
import Portfolio from "./pages/Portfolio";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import Resources from "./pages/Resources";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import CMSDashboard from "./pages/CMSDashboard";
import AdminOrders from "./pages/AdminOrders";
import AdminEmergencyContacts from "./pages/AdminEmergencyContacts";
import AdminSync from "./pages/AdminSync";
import AdminResourceSubmissions from "./pages/AdminResourceSubmissions";
import MyAccount from "./pages/MyAccount";
import CollectionPage from "./pages/CollectionPage";
import CommunityHub from "./pages/CommunityHub";
import CommunityResources from "./pages/CommunityResources";
import CommunityMutualAid from "./pages/CommunityMutualAid";
import TouchGrass from "./pages/TouchGrass";
import CommunityCreativeCouncil from "./pages/CommunityCreativeCouncil";
import SGVWaterQuality from "./pages/SGVWaterQuality";
import SGVAirQuality from "./pages/SGVAirQuality";

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location]);
  return null;
}

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <>
      <ScrollToTop />
      <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/community-home" component={CommunityResourcesHome} />
      <Route path="/shop" component={Shop} />
      <Route path="/collections/:collection" component={CollectionPage} />
      <Route path="/practice" component={NotFound} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/order-confirmation" component={OrderConfirmation} />
      <Route path="/gallery" component={DesignGallery} />
      <Route path="/portfolio" component={Portfolio} />
      <Route path="/contact" component={Contact} />
      <Route path="/faq" component={FAQ} />
      <Route path="/resources" component={Resources} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/cms" component={CMSDashboard} />
      <Route path="/admin/orders" component={AdminOrders} />
      <Route path="/admin/emergency-contacts" component={AdminEmergencyContacts} />
      <Route path="/admin/sync" component={AdminSync} />
      <Route path="/admin/resource-submissions" component={AdminResourceSubmissions} />
      <Route path="/my-account" component={MyAccount} />
      <Route path="/community" component={CommunityHub} />
      <Route path="/community/resources" component={CommunityResources} />
      <Route path="/community/mutual-aid" component={CommunityMutualAid} />
      <Route path="/community/touch-grass" component={TouchGrass} />
      <Route path="/community/creative-council" component={CommunityCreativeCouncil} />
      <Route path="/community/emergency" component={AdminEmergencyContacts} />
      <Route path="/water-quality" component={SGVWaterQuality} />
      <Route path="/air-quality" component={SGVAirQuality} />
      <Route path={"/404"} component={NotFound} />      {/* Final fallback route */}
      <Route component={NotFound} />
      </Switch>
    </>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
