export type Product = {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  features: string[];
  unit: string;
  price: number | null;
  priceLabel: string;
  image: string;
  badge?: string;
};

export const site = {
  name: "Prado Global",
  tagline: "From Earth To Excellence",
  subtitle: "Premium supplier of construction materials across India",
  founded: "10+ Years",
  projects: "50+",
  description:
    "Prado Global is a premium supplier of construction materials across India — Ready Mix Concrete, AAC Blocks, River Sand and Ready Mix Plaster — backed by 10+ years of experience, 50+ delivered projects and a PAN-India delivery network.",
  email: "info@pradoglobal.in",
  phone: "+91 98765 43210",
  address: "India",
  developedBy: "esitesz",
  developedByUrl: "https://esitesz.com",
};

export const services: Product[] = [
  {
    id: "rmc",
    name: "Ready Mix Concrete",
    category: "Concrete",
    tagline: "Engineered strength, delivered fresh",
    description:
      "High-quality concrete mixed to precise specifications, delivered fresh to your construction site for optimal performance and durability.",
    features: ["M10 to M70 Grade", "On-time Delivery", "Quality Certified"],
    unit: "per cubic meter",
    price: null,
    priceLabel: "Request Quote",
    image:
      "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80",
    badge: "Best Seller",
  },
  {
    id: "aac-blocks",
    name: "AAC Blocks",
    category: "Blocks",
    tagline: "Lightweight. Eco-friendly. Strong.",
    description:
      "Lightweight, eco-friendly autoclaved aerated concrete blocks that provide excellent thermal insulation and fire resistance.",
    features: ["Lightweight", "Energy Efficient", "Cost Effective"],
    unit: "per block",
    price: null,
    priceLabel: "Request Quote",
    image:
      "https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "river-sand",
    name: "River Sand",
    category: "Aggregates",
    tagline: "Natural quality, properly graded",
    description:
      "Premium quality natural river sand, thoroughly washed and graded, perfect for all construction and plastering needs.",
    features: ["Natural Quality", "Properly Graded", "Washed & Clean"],
    unit: "per ton",
    price: null,
    priceLabel: "Request Quote",
    image:
      "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "ready-mix-plaster",
    name: "Ready Mix Plaster",
    category: "Plaster",
    tagline: "Consistent finish, faster build",
    description:
      "Pre-mixed plaster solution ensuring consistent quality, reduced waste, and faster application for smooth, durable finishes.",
    features: ["Ready to Use", "Consistent Quality", "Time Saving"],
    unit: "per bag",
    price: null,
    priceLabel: "Request Quote",
    image:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80",
    badge: "New",
  },
];

export const rmcPlants = [
  "Mumbai Metropolitan Region",
  "Delhi NCR",
  "Pune",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Coimbatore",
  "Ahmedabad",
  "Surat",
  "Jaipur",
  "Kolkata",
  "Bhubaneshwar",
  "Guwahati",
  "Lucknow",
  "Patna",
  "Nagpur",
  "Indore",
  "Goa",
];

export const whyUs = [
  {
    title: "Quality Assurance",
    desc: "Every product is tested and certified to meet international standards.",
    icon: "shield",
  },
  {
    title: "Timely Delivery",
    desc: "Reliable logistics network ensuring on-time delivery across India.",
    icon: "truck",
  },
  {
    title: "Competitive Pricing",
    desc: "Best market rates without compromising on quality.",
    icon: "tag",
  },
  {
    title: "PAN-India Network",
    desc: "Extensive distribution network covering all major cities.",
    icon: "map",
  },
  {
    title: "24/7 Support",
    desc: "Dedicated team available round the clock.",
    icon: "headphones",
  },
  {
    title: "Proven Track Record",
    desc: "Successfully completed multiple projects with satisfied clients.",
    icon: "award",
  },
];

export const founders = [
  {
    name: "Prajeet Rajan",
    role: "Founder & CEO",
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80",
  },
  {
    name: "Abhyudaya Das",
    role: "Founder & Director",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
  },
];
