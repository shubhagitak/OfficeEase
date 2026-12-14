import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Boxes,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  BarChart3,
  PackageCheck,
  Sparkles,
  Mail,
  MapPin,
  Phone,
  Menu,
  X,
  Send,
} from 'lucide-react';
import { supplyService } from '../services/supplyService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { OfficeWorkspaceIllustration, SupplyThumbnail } from '../assets/SupplyVisuals';
import { StockBadge } from '../components/common/Badge';

const FALLBACK_FEATURED = [
  {
    _id: 'preview-1',
    name: 'Pilot G2 Gel Pens (Box of 12)',
    category: 'Writing Instruments',
    description: 'Smooth-writing 0.7mm retractable black gel ink pens for everyday documentation.',
    availableQuantity: 45,
    lowStockThreshold: 12,
    unit: 'boxes',
  },
  {
    _id: 'preview-2',
    name: 'Executive Hardcover A5 Notebook',
    category: 'Paper & Notebooks',
    description: 'Ruled 192-page ivory paper notebook with ribbon bookmark and elastic closure.',
    availableQuantity: 32,
    lowStockThreshold: 10,
    unit: 'notebooks',
  },
  {
    _id: 'preview-3',
    name: 'Heavy-Duty Metal Stapler',
    category: 'Desk Accessories',
    description: 'Jam-resistant desktop stapler capable of binding up to 30 sheets effortlessly.',
    availableQuantity: 18,
    lowStockThreshold: 10,
    unit: 'units',
  },
  {
    _id: 'preview-4',
    name: 'A4 Copy Paper (500 Sheets)',
    category: 'Paper & Notebooks',
    description: '80 GSM bright white multipurpose printer and copier paper, FSC certified.',
    availableQuantity: 60,
    lowStockThreshold: 15,
    unit: 'reams',
  },
  {
    _id: 'preview-5',
    name: 'Expanding File Folders (Pack of 6)',
    category: 'Filing & Storage',
    description: 'Color-coded waterproof polypropylene document organizers with label tabs.',
    availableQuantity: 22,
    lowStockThreshold: 8,
    unit: 'packs',
  },
  {
    _id: 'preview-6',
    name: 'HP 58A LaserJet Toner Cartridge',
    category: 'Printer Supplies',
    description: 'High-yield original black laser toner cartridge rated for up to 3,000 pages.',
    availableQuantity: 9,
    lowStockThreshold: 6,
    unit: 'cartridges',
  },
];

const BENEFITS = [
  {
    icon: Clock,
    title: '60-Second Supply Requests',
    description:
      'Employees browse live stock levels and submit prioritized stationery requests without messy email threads or spreadsheets.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Governance',
    description:
      'Strict separation between employee requests and administrator approvals prevents unauthorized changes and self-approvals.',
  },
  {
    icon: PackageCheck,
    title: 'Automated Stock Reservations',
    description:
      'Inventory levels are validated on submission and automatically adjusted when administrators approve or fulfill requests.',
  },
  {
    icon: BarChart3,
    title: 'Low-Stock Visibility',
    description:
      'Operations teams spot depleted printer supplies, paper, and desk essentials early with real-time low-stock alerts.',
  },
];

export function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const { toast } = useToast();
  const [featuredSupplies, setFeaturedSupplies] = useState(FALLBACK_FEATURED);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    let active = true;
    supplyService
      .getAll()
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setFeaturedSupplies(res.data.slice(0, 6));
        }
      })
      .catch(() => {
        // Keep curated fallback showcase when backend is offline or empty
      });
    return () => {
      active = false;
    };
  }, []);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }
    toast.success('Thank you! Your inquiry has been received by the OfficeEase team.');
    setContactForm({ name: '', email: '', message: '' });
  };

  const dashboardPath = isAdmin ? '/admin' : '/dashboard';

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Boxes className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">OfficeEase</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#home" className="hover:text-indigo-600 transition-colors">
              Home
            </a>
            <a href="#supplies" className="hover:text-indigo-600 transition-colors">
              Supplies
            </a>
            <a href="#benefits" className="hover:text-indigo-600 transition-colors">
              Benefits
            </a>
            <a href="#about" className="hover:text-indigo-600 transition-colors">
              About
            </a>
            <a href="#contact" className="hover:text-indigo-600 transition-colors">
              Contact
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-xs"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-xs"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              <a href="#home" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Home
              </a>
              <a href="#supplies" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Featured Supplies
              </a>
              <a href="#benefits" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Benefits
              </a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                About
              </a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Contact
              </a>
            </div>
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              {isAuthenticated ? (
                <Link
                  to={dashboardPath}
                  className="flex-1 text-center py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="flex-1 text-center py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1 text-center py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section
        id="home"
        className="relative overflow-hidden bg-gradient-to-b from-indigo-50/60 via-white to-white pt-14 pb-20 sm:pt-20 sm:pb-28"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              Workplace Operations Platform
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
              Effortless office supply requests for modern teams.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Streamline stationery requests, enforce approval workflows, and keep real-time tabs on
              pens, paper, printer toner, and workplace essentials—all in one unified workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to={isAuthenticated ? dashboardPath : '/register'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all shadow-sm hover:shadow-md"
              >
                {isAuthenticated ? 'Open Workspace' : 'Get Started Free'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={isAuthenticated ? dashboardPath : '/login'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                {isAuthenticated ? 'View Requests' : 'Sign In to Portal'}
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Role-Based Approvals
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Live Stock Tracking
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Audit-Ready Remarks
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl bg-white p-3 sm:p-4 border border-slate-200/90 shadow-xl">
              <OfficeWorkspaceIllustration />
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                  <p className="text-[11px] font-medium text-slate-500">Approval Turnaround</p>
                  <p className="text-lg font-bold text-slate-900 mt-0.5">&lt; 2 hrs</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                  <p className="text-[11px] font-medium text-slate-500">Stock Accuracy</p>
                  <p className="text-lg font-bold text-emerald-600 mt-0.5">100%</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                  <p className="text-[11px] font-medium text-slate-500">Request States</p>
                  <p className="text-lg font-bold text-indigo-600 mt-0.5">4 Stages</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Office Supplies */}
      <section id="supplies" className="py-20 bg-slate-50 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Inventory Catalog
              </span>
              <h2 className="mt-1.5 text-3xl font-bold text-slate-900 tracking-tight">
                Featured Office Supplies
              </h2>
              <p className="mt-2 text-slate-600 max-w-2xl">
                Everyday workplace essentials tracked in real time across departments.
              </p>
            </div>
            <Link
              to={isAuthenticated ? (isAdmin ? '/admin/supplies' : '/dashboard/catalog') : '/login'}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Browse full catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredSupplies.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <SupplyThumbnail supply={item} size="md" />
                    <StockBadge
                      available={item.availableQuantity}
                      threshold={item.lowStockThreshold}
                    />
                  </div>
                  <p className="mt-4 text-xs font-medium text-indigo-600">{item.category}</p>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">{item.name}</h3>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-2">{item.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Available:{' '}
                    <strong className="text-slate-800">
                      {item.availableQuantity} {item.unit || 'units'}
                    </strong>
                  </span>
                  <Link
                    to={isAuthenticated ? (isAdmin ? '/admin/supplies' : '/dashboard') : '/login'}
                    className="font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Request →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Why OfficeEase
            </span>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 tracking-tight">
              Built for clarity, speed, and accountability
            </h2>
            <p className="mt-3 text-slate-600">
              Replace scattered Slack messages and manual inventory sheets with a structured supply
              lifecycle.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-slate-200/80 p-6 bg-white hover:border-indigo-200 hover:shadow-md transition-all"
                >
                  <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{benefit.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              About The Platform
            </span>
            <h2 className="text-3xl font-bold tracking-tight">
              Designed for growing teams and facility operations.
            </h2>
            <p className="text-slate-300 leading-relaxed">
              OfficeEase bridges the gap between employees who need stationery to stay productive
              and administrators responsible for budget and stock continuity. Every request moves
              transparently through Pending, Approved, Rejected, or Fulfilled stages with clear
              administrator remarks.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-4">
                <p className="text-sm font-semibold text-white">For Employees</p>
                <p className="text-xs text-slate-300 mt-1">
                  Submit prioritized requests in seconds and track fulfillment status anytime.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-800/80 border border-slate-700 p-4">
                <p className="text-sm font-semibold text-white">For Administrators</p>
                <p className="text-xs text-slate-300 mt-1">
                  Review queues, manage stock levels, and monitor low-inventory alerts centrally.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-800/70 border border-slate-700 rounded-3xl p-6 sm:p-8 space-y-5">
            <h3 className="text-lg font-semibold text-white">How the workflow operates</h3>
            {[
              {
                step: '01',
                title: 'Employee Selects Supply & Priority',
                desc: 'Choose an item from live stock, specify quantity, priority (Low/Medium/High), and business reason.',
              },
              {
                step: '02',
                title: 'Administrator Reviews Queue',
                desc: 'Filter by urgency or status, inspect stock levels, and approve or reject with transparent remarks.',
              },
              {
                step: '03',
                title: 'Fulfillment & Inventory Sync',
                desc: 'Approved items reserve stock automatically and transition to Fulfilled upon handover.',
              },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <span className="h-8 w-8 rounded-lg bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0">
                  {item.step}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Contact Us
            </span>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Need help with workplace supply operations?
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              Reach out to our operations support team for onboarding questions, custom supply
              categories, or enterprise rollout assistance.
            </p>
            <div className="space-y-3 pt-2 text-sm text-slate-700">
              <div className="flex items-center gap-3">
                <Mail className="h-4.5 w-4.5 text-indigo-600" />
                <span>operations@officeease.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4.5 w-4.5 text-indigo-600" />
                <span>+1 (555) 234-8910</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4.5 w-4.5 text-indigo-600" />
                <span>400 Enterprise Way, Suite 210</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleContactSubmit}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="Jordan Lee"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Work Email
                  </label>
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="jordan@company.com"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Message</label>
                <textarea
                  rows={4}
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="Tell us how we can support your workplace..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none resize-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <Boxes className="h-4 w-4" />
            </div>
            <span className="font-bold text-slate-900">OfficeEase</span>
            <span className="text-xs text-slate-400 ml-2">
              © {new Date().getFullYear()} OfficeEase Inc.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500">
            <a href="#home" className="hover:text-indigo-600">
              Home
            </a>
            <a href="#supplies" className="hover:text-indigo-600">
              Supplies
            </a>
            <a href="#benefits" className="hover:text-indigo-600">
              Benefits
            </a>
            <a href="#about" className="hover:text-indigo-600">
              About
            </a>
            <Link to="/login" className="hover:text-indigo-600">
              Login
            </Link>
            <Link to="/register" className="hover:text-indigo-600">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
