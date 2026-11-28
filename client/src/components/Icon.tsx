import React from 'react';
import {
  Home, Factory, Sprout, Wrench, Sun, Zap, Battery, BatteryCharging, PlugZap, ShieldCheck, Truck,
  Droplets, Building2, Lightbulb, Settings, Headphones, MessageCircle, Award, Clock, Leaf, Gauge,
  Wallet, HardHat, ThermometerSun, type LucideProps,
} from 'lucide-react';

export const ICONS = {
  Home, Factory, Sprout, Wrench, Sun, Zap, Battery, BatteryCharging, PlugZap, ShieldCheck, Truck,
  Droplets, Building2, Lightbulb, Settings, Headphones, MessageCircle, Award, Clock, Leaf, Gauge,
  Wallet, HardHat, ThermometerSun,
};

export type IconName = keyof typeof ICONS;

const Icon: React.FC<{ name?: string } & LucideProps> = ({ name, ...props }) => {
  const C = ICONS[(name as IconName) || 'Sun'] || Sun;
  return <C {...props} />;
};

export default Icon;
