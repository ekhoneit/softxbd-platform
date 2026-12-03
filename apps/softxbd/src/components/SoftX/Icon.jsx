import {
  Store, ClipboardList, PhoneCall, Wallet, MapPin, Layers, BarChart3, LifeBuoy, Zap, Truck,
  LayoutGrid, ShieldCheck, Package, Boxes, Users, Rocket, Code2, Smartphone, Globe, Megaphone,
  CreditCard, Headphones, Gauge, Lock, Sparkles, Settings, FileText, PieChart, Search, Clock, Circle,
} from "lucide-react";

// Must match ICONS in lib/resources.js and the website's icon map
export const ICON_MAP = {
  Store, ClipboardList, PhoneCall, Wallet, MapPin, Layers, BarChart3, LifeBuoy, Zap, Truck,
  LayoutGrid, ShieldCheck, Package, Boxes, Users, Rocket, Code2, Smartphone, Globe, Megaphone,
  CreditCard, Headphones, Gauge, Lock, Sparkles, Settings, FileText, PieChart, Search, Clock,
};

export default function Icon({ name, ...rest }) {
  const C = ICON_MAP[name] || Circle;
  return <C {...rest} />;
}
