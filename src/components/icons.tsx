import {
  Plane,
  Car,
  Footprints,
  Ship,
  Bike,
  Motorbike,
  Bus,
  UtensilsCrossed,
  Landmark,
  BedDouble,
  Mountain,
  ShoppingBag,
  BusFront,
  type LucideIcon,
} from 'lucide-react'
import type { ActivityType, TransportMode } from '../types'

export const transportIcons: Record<TransportMode, LucideIcon | null> = {
  flight: Plane,
  car: Car,
  motorbike: Motorbike,
  walk: Footprints,
  boat: Ship,
  bike: Bike,
  bus: Bus,
  none: null,
}

export const activityIcons: Record<ActivityType, LucideIcon> = {
  transport: BusFront,
  food: UtensilsCrossed,
  sight: Landmark,
  hotel: BedDouble,
  activity: Mountain,
  shopping: ShoppingBag,
}
