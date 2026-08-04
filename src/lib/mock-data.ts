import type { Doctor, Appointment, Prescription, PharmacyOrder, ScanResult } from "@/types";

export const mockDoctors: Doctor[] = [
  {
    id: "doc_1",
    name: "Dr. Amara Chukwu",
    specialty: "Dermatologist",
    avatarUrl: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=256&h=256&fit=crop&crop=faces",
    rating: 4.9,
    reviewCount: 312,
    yearsExp: 11,
    consultFee: 8500,
    available: true,
    nextSlot: "Today, 3:40 PM",
    bio: "Board-certified dermatologist specializing in inflammatory and pigmentary skin conditions.",
    languages: ["English", "Igbo"],
  },
  {
    id: "doc_2",
    name: "Dr. Felix Okoro",
    specialty: "General Practitioner",
    avatarUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=256&h=256&fit=crop&crop=faces",
    rating: 4.7,
    reviewCount: 201,
    yearsExp: 7,
    consultFee: 5000,
    available: true,
    nextSlot: "Today, 2:10 PM",
    bio: "Primary care physician focused on preventive medicine and chronic disease management.",
    languages: ["English", "Yoruba"],
  },
  {
    id: "doc_3",
    name: "Dr. Ngozi Bello",
    specialty: "Pediatrician",
    avatarUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=256&h=256&fit=crop&crop=faces",
    rating: 5.0,
    reviewCount: 178,
    yearsExp: 14,
    consultFee: 6500,
    available: false,
    nextSlot: "Tomorrow, 9:00 AM",
    bio: "Pediatric specialist with a focus on infant dermatology and early childhood care.",
    languages: ["English", "Hausa"],
  },
  {
    id: "doc_4",
    name: "Dr. Tunde Afolabi",
    specialty: "Dermatologist",
    avatarUrl: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=256&h=256&fit=crop&crop=faces",
    rating: 4.8,
    reviewCount: 264,
    yearsExp: 9,
    consultFee: 9000,
    available: true,
    nextSlot: "Today, 5:20 PM",
    bio: "Cosmetic and clinical dermatologist, specializing in acne, eczema, and pigmentation disorders.",
    languages: ["English"],
  },
];

export const mockAppointments: Appointment[] = [
  {
    id: "apt_1",
    doctorId: "doc_1",
    doctorName: "Dr. Amara Chukwu",
    specialty: "Dermatologist",
    type: "video",
    status: "confirmed",
    scheduledAt: "Today, 3:40 PM",
    fee: 8500,
  },
  {
    id: "apt_2",
    doctorId: "doc_2",
    doctorName: "Dr. Felix Okoro",
    specialty: "General Practitioner",
    type: "chat",
    status: "completed",
    scheduledAt: "Tue, Jul 28, 11:00 AM",
    fee: 5000,
  },
];

export const mockPrescriptions: Prescription[] = [
  {
    id: "rx_1",
    doctorName: "Dr. Felix Okoro",
    issuedAt: "Jul 28, 2026",
    status: "active",
    medications: [
      { name: "Amoxicillin", dosage: "500mg", frequency: "3x daily", duration: "7 days" },
      { name: "Cetirizine", dosage: "10mg", frequency: "1x daily", duration: "5 days" },
    ],
  },
  {
    id: "rx_2",
    doctorName: "Dr. Amara Chukwu",
    issuedAt: "Jun 12, 2026",
    status: "fulfilled",
    medications: [{ name: "Clindamycin Gel", dosage: "1%", frequency: "2x daily", duration: "14 days" }],
  },
];

export const mockOrders: PharmacyOrder[] = [
  {
    id: "ord_1",
    items: [
      { name: "Amoxicillin 500mg (21 caps)", qty: 1, price: 3200 },
      { name: "Cetirizine 10mg (10 tabs)", qty: 1, price: 1500 },
    ],
    total: 4700,
    status: "dispatched",
    placedAt: "Jul 28, 2026",
    eta: "Arriving today, 6:00 PM",
  },
];

export const mockScanHistory: ScanResult[] = [
  {
    id: "scan_1",
    imageUrl: "https://images.unsplash.com/photo-1580281657702-257584239a55?w=200&h=200&fit=crop",
    predictions: [
      { label: "Contact Dermatitis", confidence: 0.71 },
      { label: "Eczema", confidence: 0.19 },
      { label: "Psoriasis", confidence: 0.06 },
    ],
    triageLevel: "moderate",
    createdAt: "Jul 30, 2026",
  },
];

export const specialties = [
  { name: "General Practitioner", icon: "Stethoscope", count: 42 },
  { name: "Dermatologist", icon: "Sparkles", count: 26 },
  { name: "Pediatrician", icon: "Baby", count: 18 },
];
