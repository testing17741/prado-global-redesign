import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import { ContentProvider, useContent } from "./lib/content";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Locations from "./pages/Locations";
import Contact from "./pages/Contact";
import Legal from "./pages/Legal";
import Admin from "./pages/Admin";

function ConsoleRoute() {
  const { content } = useContent();
  const loc = useLocation();
  if (loc.pathname === `/${content.settings.adminPath}`) return <Admin />;
  return <Home />;
}

export default function App() {
  return (
    <ContentProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/products" element={<Products />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/locations" element={<Locations />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Legal kind="privacy" />} />
            <Route path="/terms" element={<Legal kind="terms" />} />
            <Route path="/cookies" element={<Legal kind="cookies" />} />
            <Route path="*" element={<ConsoleRoute />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ContentProvider>
  );
}
