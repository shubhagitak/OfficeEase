import {
  PenTool,
  BookOpen,
  Paperclip,
  FolderKanban,
  Printer,
  StickyNote,
  Package,
} from 'lucide-react';

export const SUPPLY_CATEGORIES = [
  'Writing Instruments',
  'Paper & Notebooks',
  'Desk Accessories',
  'Filing & Storage',
  'Printer Supplies',
  'Stationery & Other',
];

export const CATEGORY_META = {
  'Writing Instruments': {
    icon: PenTool,
    bg: 'bg-indigo-50',
    text: 'text-indigo-600',
    border: 'border-indigo-100',
  },
  'Paper & Notebooks': {
    icon: BookOpen,
    bg: 'bg-sky-50',
    text: 'text-sky-600',
    border: 'border-sky-100',
  },
  'Desk Accessories': {
    icon: Paperclip,
    bg: 'bg-violet-50',
    text: 'text-violet-600',
    border: 'border-violet-100',
  },
  'Filing & Storage': {
    icon: FolderKanban,
    bg: 'bg-amber-50',
    text: 'text-amber-600',
    border: 'border-amber-100',
  },
  'Printer Supplies': {
    icon: Printer,
    bg: 'bg-emerald-50',
    text: 'text-emerald-600',
    border: 'border-emerald-100',
  },
  'Stationery & Other': {
    icon: StickyNote,
    bg: 'bg-rose-50',
    text: 'text-rose-600',
    border: 'border-rose-100',
  },
};

export function SupplyThumbnail({ supply, size = 'md' }) {
  const meta = CATEGORY_META[supply?.category] || {
    icon: Package,
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    border: 'border-slate-200',
  };
  const Icon = meta.icon;

  const sizeClasses = {
    sm: 'h-9 w-9 rounded-lg',
    md: 'h-12 w-12 rounded-xl',
    lg: 'h-16 w-16 rounded-2xl',
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
  };

  if (supply?.image) {
    return (
      <img
        src={supply.image}
        alt={supply.name}
        className={`${sizeClasses[size]} object-cover border border-slate-200 bg-white shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} ${meta.bg} ${meta.text} border ${meta.border} flex items-center justify-center shrink-0`}
    >
      <Icon className={iconSizes[size]} />
    </div>
  );
}

export function OfficeWorkspaceIllustration() {
  return (
    <svg
      viewBox="0 0 480 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-label="Organized office supply workstation illustration"
    >
      <rect width="480" height="340" rx="24" fill="#F8FAFC" />
      <circle cx="410" cy="64" r="70" fill="#EEF2FF" />
      <circle cx="70" cy="276" r="56" fill="#E0F2FE" />
      {/* Desk surface */}
      <rect x="44" y="250" width="392" height="16" rx="8" fill="#CBD5E1" />
      {/* Notebook */}
      <rect x="78" y="138" width="128" height="112" rx="10" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
      <rect x="78" y="138" width="20" height="112" rx="6" fill="#4F46E5" />
      <line x1="114" y1="164" x2="188" y2="164" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
      <line x1="114" y1="184" x2="176" y2="184" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
      <line x1="114" y1="204" x2="184" y2="204" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
      <line x1="114" y1="224" x2="162" y2="224" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
      {/* Pen cup */}
      <rect x="234" y="172" width="54" height="78" rx="10" fill="#1E293B" />
      <rect x="244" y="128" width="8" height="44" rx="4" transform="rotate(-8 244 128)" fill="#6366F1" />
      <rect x="258" y="120" width="8" height="52" rx="4" fill="#0EA5E9" />
      <rect x="272" y="132" width="8" height="40" rx="4" transform="rotate(8 272 132)" fill="#10B981" />
      {/* Supply box / folders */}
      <rect x="314" y="156" width="94" height="94" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
      <rect x="328" y="172" width="66" height="16" rx="4" fill="#EEF2FF" />
      <rect x="328" y="196" width="66" height="16" rx="4" fill="#ECFDF5" />
      <rect x="328" y="220" width="66" height="16" rx="4" fill="#FEF3C7" />
      {/* Floating approval badge */}
      <rect x="190" y="52" width="212" height="58" rx="14" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
      <circle cx="222" cy="81" r="14" fill="#ECFDF5" />
      <path d="M216 81L220 85L229 76" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="246" y="71" width="96" height="8" rx="4" fill="#0F172A" />
      <rect x="246" y="85" width="132" height="6" rx="3" fill="#94A3B8" />
    </svg>
  );
}
