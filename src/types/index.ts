export type TriageLevel = "low" | "moderate" | "urgent";

export interface Doctor {
  id: string;
  name: string;
  specialty: "General Practitioner" | "Pediatrician" | "Dermatologist";
  avatarUrl: string;
  rating: number;
  reviewCount: number;
  yearsExp: number;
  consultFee: number;
  available: boolean;
  nextSlot: string;
  bio: string;
  languages: string[];
}

export interface ScanPrediction {
  label: string;
  confidence: number;
}

export interface ScanResult {
  id: string;
  imageUrl: string;
  predictions: ScanPrediction[];
  triageLevel: TriageLevel;
  createdAt: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  type: "chat" | "video";
  status: "pending" | "confirmed" | "in_progress" | "completed" | "cancelled";
  scheduledAt: string;
  fee: number;
}

export interface Prescription {
  id: string;
  doctorName: string;
  issuedAt: string;
  status: "active" | "fulfilled" | "expired";
  medications: { name: string; dosage: string; frequency: string; duration: string }[];
}

export interface PharmacyOrder {
  id: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: "pending" | "processing" | "dispatched" | "delivered" | "cancelled";
  placedAt: string;
  eta: string;
}

export interface ChatMessage {
  id: string;
  sender: "patient" | "doctor";
  text: string;
  time: string;
}
