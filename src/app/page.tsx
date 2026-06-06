"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ProductService } from "@/lib/products";
import { CartService } from "@/lib/cart";
import { Product } from "@/lib/simulation";
import {
  ArrowRight,
  Zap,
  Shield,
  Truck,
  BarChart3,
  Package,
  Layers,
  ChevronRight,
  Globe,
  Cpu,
  Search,
  ShoppingCart,
  Plus,
  Filter
} from "lucide-react";

export default function LandingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadProducts = async () => {
      const allProducts = await ProductService.getAll();
      setProducts(allProducts);

      const cats = ["All", ...Array.from(new Set(allProducts.map(p => p.category)))];
      setCategories(cats);
    };
    loadProducts();
  }, []);

  const handleAddToCart = (product: Product) => {
    if (!user) {
      CartService.savePendingAction(product);
      router.push("/login/customer");
      return;
    }

    CartService.addToCart(product);
    router.push("/orders/new");
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "All" || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#02040a] text-white selection:bg-cyan-500/30 overflow-x-hidden">
      {/* Ambient Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full animate-pulse decoration-delay-2000" />
        <div className="absolute top-[30%] left-[60%] w-[30%] h-[30%] bg-blue-500/5 blur-[100px] rounded-full" />
      </div>

      {/* Navbar */}
      <nav className="relative z-50 flex items-center justify-between px-6 py-6 md:px-12 max-w-7xl mx-auto backdrop-blur-md bg-[#02040a]/20 sticky top-0 border-b border-white/5">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="w-10 h-10 bg-gradient-to-tr from-cyan-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-110 transition-transform">
            <span className="font-black text-xl italic">I</span>
          </div>
          <span className="text-xl font-black tracking-tighter">ISDN <span className="text-cyan-400">Portal</span></span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {["Solution", "Features", "Analytics", "Network"].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} className="text-sm font-bold text-zinc-400 hover:text-white transition-colors tracking-wide">
              {item}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-bold text-zinc-400 hover:text-white transition-colors">
            Login
          </Link>
          <Link href="/login" className="bg-white/5 border border-white/10 px-6 py-2.5 rounded-full text-sm font-black hover:bg-white/10 transition-all hover:border-cyan-400/50 hover:shadow-[0_0_20px_rgba(34,211,238,0.2)]">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-6 md:px-12 max-w-7xl mx-auto overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full">
              <Zap size={14} className="text-cyan-400 animate-pulse" />
              <span className="text-[10px] uppercase font-black tracking-widest text-cyan-400">Next Generation Distribution</span>
            </div>

            <h1 className="text-6xl md:text-8xl font-black leading-[0.9] tracking-tighter">
              THE FUTURE OF <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600">ISLAND COMMERCE</span>
            </h1>

            <p className="text-xl text-zinc-400 max-w-lg leading-relaxed font-medium">
              Scale your distribution network with ultra-precision. Real-time logistics, intelligent inventory, and seamless multi-role management in one glass-morphic interface.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/login/customer" className="flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-600 text-[#02040a] font-black px-8 py-4 rounded-2xl shadow-xl shadow-cyan-500/20 hover:scale-105 active:scale-95 transition-all text-lg group">
                Start Ordering
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="flex items-center gap-6 pt-8 border-t border-white/5">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-[#02040a] bg-zinc-800 flex items-center justify-center text-[10px] font-bold">
                    USR
                  </div>
                ))}
                <div className="w-10 h-10 rounded-full border-2 border-[#02040a] bg-cyan-500 text-[#02040a] flex items-center justify-center text-[10px] font-black underline">
                  +2k
                </div>
              </div>
              <p className="text-xs text-zinc-500 font-bold tracking-tight">
                Trusted by <span className="text-white">2,400+</span> retailers across the island
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="relative"
          >
            {/* Mockup Frame */}
            <div className="glass-card p-2 rounded-3xl border border-white/10 shadow-2xl relative z-10 overflow-hidden">
              <div className="bg-[#02040a] rounded-2xl overflow-hidden aspect-[4/3] relative">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-purple-600/20" />
                <div className="absolute inset-0 flex items-center justify-center p-8 text-center flex-col gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                    <BarChart3 size={40} className="text-cyan-400" />
                  </div>
                  <h3 className="text-2xl font-black tracking-tight">ISDN Portal Active</h3>
                  <div className="w-full h-1 bg-white/10 rounded-full mt-4">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "80%" }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="h-full bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4 w-full mt-6">
                    <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Revenue</p>
                      <p className="text-lg font-black text-emerald-400">+12.4M</p>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Network</p>
                      <p className="text-lg font-black text-cyan-400">99.9%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Icons */}
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-10 -right-6 z-20 glass-card p-4 rounded-2xl border border-white/10 shadow-lg"
            >
              <Shield className="text-cyan-400" size={32} />
            </motion.div>
            <motion.div
              animate={{ y: [0, 20, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-6 -left-10 z-20 glass-card p-4 rounded-2xl border border-white/10 shadow-lg"
            >
              <Truck className="text-purple-400" size={32} />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Products Section */}
      <section id="solution" className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="space-y-4">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-cyan-400/80">Product Catalog</h2>
            <h3 className="text-5xl font-black tracking-tighter">ESSENTIAL SUPPLIES</h3>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 outline-none focus:border-cyan-400/30 transition-all text-sm font-medium w-full sm:w-64"
              />
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-8 custom-scrollbar mb-8">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${activeCategory === cat ? 'bg-cyan-400 text-black shadow-lg shadow-cyan-400/20' : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((prod) => (
              <motion.div
                key={prod.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -10 }}
                className="glass-card p-6 group border border-white/5 hover:border-cyan-400/30 transition-all relative overflow-hidden flex flex-col h-[420px]"
              >
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                  <Package size={120} className="rotate-12" />
                </div>

                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-6">
                    <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 bg-cyan-400/10 px-3 py-1 rounded-full border border-cyan-400/20">{prod.category}</span>
                    <span className="text-[10px] font-bold text-zinc-500 bg-white/5 px-3 py-1 rounded-full">In Stock</span>
                  </div>

                  <div className="w-full h-40 bg-gradient-to-br from-white/5 to-white/1 rounded-2xl mb-6 flex items-center justify-center group-hover:from-cyan-400/5 group-hover:to-blue-600/5 transition-colors">
                    <Package size={48} className="text-zinc-700 group-hover:text-cyan-400/50 transition-colors" />
                  </div>

                  <h4 className="text-2xl font-black mb-2 group-hover:text-cyan-400 transition-colors">{prod.name}</h4>
                  <p className="text-zinc-500 text-sm font-medium line-clamp-2 mb-6 group-hover:text-zinc-400 transition-colors">{prod.description}</p>

                  <div className="mt-auto flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Unit Price</p>
                      <p className="text-2xl font-black text-white">Rs. {prod.price}</p>
                    </div>
                    <button
                      onClick={() => handleAddToCart(prod)}
                      className="bg-white/5 border border-white/10 p-4 rounded-2xl hover:bg-cyan-400 hover:text-black hover:border-cyan-400 transition-all group/btn"
                    >
                      <Plus size={24} className="group-hover/btn:scale-110 transition-transform" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="text-center space-y-4 mb-20">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-cyan-400/80">Core Capabilities</h2>
          <h3 className="text-5xl md:text-6xl font-black tracking-tighter">ENGINEERED FOR EXCELLENCE</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              title: "Smart Logistics",
              desc: "Route optimization driven by real-time geolocation. Reduce fuel costs by up to 30%.",
              icon: Truck,
              color: "from-cyan-400 to-blue-500"
            },
            {
              title: "Asset Intelligence",
              desc: "Automated inventory tracking with predictive low-stock alerts and multi-warehouse sync.",
              icon: Package,
              color: "from-purple-500 to-pink-600"
            },
            {
              title: "Secure Finance",
              desc: "Precision invoicing and automated payment flows with multi-currency support.",
              icon: Shield,
              color: "from-emerald-400 to-cyan-500"
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -10 }}
              className="glass-card p-8 group border border-white/5 hover:border-white/20 transition-all cursor-default relative overflow-hidden"
            >
              <div className="relative z-10">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 shadow-lg shadow-cyan-500/10 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="text-white" size={28} />
                </div>
                <h4 className="text-2xl font-black tracking-tight mb-4">{feature.title}</h4>
                <p className="text-zinc-500 font-medium leading-relaxed group-hover:text-zinc-300 transition-colors">
                  {feature.desc}
                </p>
                <Link href="#solution" className="mt-8 flex items-center gap-2 text-cyan-400 font-black text-xs uppercase tracking-widest cursor-pointer hover:underline">
                  Learn More <ChevronRight size={14} />
                </Link>
              </div>
              {/* Decorative Grid */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 pointer-events-none opacity-20 [mask-image:radial-gradient(ellipse_at_top_right,white,transparent)]"
                style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.2) 1px, transparent 1px)', backgroundSize: '10px 10px' }}
              />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white/3 border-y border-white/5 relative">
        <div className="px-6 md:px-12 max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-12 text-center">
          {[
            { label: "Active Nodes", val: "1.2k+" },
            { label: "Daily Volume", val: "Rs. 25M+" },
            { label: "System Uptime", val: "99.98%" },
            { label: "Network Growth", val: "312%" },
          ].map((stat, i) => (
            <div key={i} className="space-y-2">
              <p className="text-4xl md:text-5xl font-black tracking-tighter text-white">{stat.val}</p>
              <p className="text-[10px] uppercase font-black tracking-[.2em] text-cyan-400/60">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-40 px-6 max-w-4xl mx-auto text-center relative">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[500px] h-[500px] bg-cyan-500/5 blur-[120px] rounded-full" />
        </div>

        <div className="relative space-y-10 z-10">
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight italic">
            READY TO DEPLOY YOUR <br />
            <span className="text-cyan-400 underline decoration-cyan-400/30 underline-offset-8">COMMERCE ENGINE?</span>
          </h2>

          <p className="text-xl text-zinc-500 font-medium max-w-xl mx-auto italic">
            Join the most advanced distribution network in the region. Setup takes less than 60 seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Link href="/login/customer" className="bg-white text-[#02040a] font-black px-12 py-5 rounded-3xl text-xl hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-white/10">
              Get Started Now
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 md:px-12 max-w-7xl mx-auto border-t border-white/5">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 text-zinc-600">
          <div className="flex items-center gap-4">
            <span className="text-sm font-black tracking-tighter text-zinc-400">ISDN PORTAL</span>
            <span className="text-[10px] uppercase font-bold tracking-widest">• © 2026 INTERNAL DISTRIBUTION NETWORK</span>
          </div>

          <div className="flex items-center gap-8 text-xs font-black uppercase tracking-widest">
            <a href="#" className="hover:text-cyan-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">Infrastructure</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">Uptime</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
