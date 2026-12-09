import { createRoot } from "react-dom/client";
import { Component, Suspense } from "react";
import "./main.css";
import { useLocation } from "../shims/router";
import { CartProvider } from "@/lib/cart";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SmoothScroll } from "@/components/SmoothScroll";
import { FormErrors } from "@/components/FormErrors";
import Home from "@/app/page";
import Shop from "@/app/shop/page";
import { ProductView } from "@/app/shop/[slug]/ProductView";
import Cart from "@/app/cart/page";
import Checkout from "@/app/checkout/page";
import Custom from "@/app/custom-order/page";
import Login from "@/app/login/page";
import Profile from "@/app/profile/page";
import About from "@/app/about/page";
import Contact from "@/app/contact/page";
import Faq from "@/app/faq/page";
import Track from "@/app/track-order/page";
import Terms from "@/app/terms/page";
import Privacy from "@/app/privacy/page";
import NotFound from "@/app/not-found";
import { getProduct } from "@/lib/data";

const routes: Record<string, () => React.ReactNode> = {
  "/": () => <Home />,
  "/shop": () => <Shop />,
  "/cart": () => <Cart />,
  "/checkout": () => <Checkout />,
  "/custom-order": () => <Custom />,
  "/login": () => <Login />,
  "/profile": () => <Profile />,
  "/about": () => <About />,
  "/contact": () => <Contact />,
  "/faq": () => <Faq />,
  "/track-order": () => <Track />,
  "/terms": () => <Terms />,
  "/privacy": () => <Privacy />,
};

class Boundary extends Component<{ children: React.ReactNode; k: string }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() { return { err: true }; }
  componentDidUpdate(prev: { k: string }) { if (prev.k !== this.props.k && this.state.err) this.setState({ err: false }); }
  render() { return this.state.err ? <NotFound /> : this.props.children; }
}

function Page() {
  const { path } = useLocation();
  if (path.startsWith("/shop/")) {
    const p = getProduct(path.slice(6));
    return p ? <ProductView key={p.slug} p={p} /> : <NotFound />;
  }
  const r = routes[path];
  return r ? r() : <NotFound />;
}

function App() {
  const { path, query } = useLocation();
  return (
    <CartProvider>
      <SmoothScroll />
      <FormErrors />
      <Nav />
      <main className="flex min-h-[100svh] flex-1 flex-col [&>*:last-child]:flex-1">
        <Boundary k={path}>
          <Suspense>
            <div key={path + "?" + query} className="flex flex-col [&>*:last-child]:flex-1"><Page /></div>
          </Suspense>
        </Boundary>
      </main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
