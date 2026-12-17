export type Product = {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  features: string[];
  unit: string;
  priceLabel: string;
  availability: string;
  image: string;
  badge?: string;
};

export type Content = {
  site: { name: string; tagline: string; subtitle: string; description: string; email: string; phone: string; whatsapp: string; address: string; developedBy: string; developedByUrl: string };
  hero: { eyebrow: string; line1: string; line2: string; sub: string; cta1: string; cta2: string; stats: { value: string; label: string }[] };
  home: { servicesEyebrow: string; servicesTitle: string; servicesSub: string; whyEyebrow: string; whyTitle: string; whySub: string; rmcEyebrow: string; rmcTitle: string; rmcSub: string; foundersEyebrow: string; foundersTitle: string; quoteEyebrow: string; quoteTitle: string; quoteSub: string };
  servicesPage: { eyebrow: string; title: string; sub: string; detailTitle1: string; detailTitle2: string; detailText1: string; detailText2: string; bullets1: string[]; bullets2: string[]; process: { n: string; title: string; desc: string }[]; faqs: { q: string; a: string }[]; ctaTitle: string; ctaSub: string };
  productsPage: { eyebrow: string; title: string; sub: string; specsTitle: string; specsSub: string; qualityTitle: string; qualitySub: string; qualityPoints: string[]; ctaTitle: string; ctaSub: string };
  about: { eyebrow: string; title: string; intro1: string; intro2: string; missionTitle: string; missionText: string; visionTitle: string; visionText: string; journeyTitle: string; journey: { v: string; t: string; d: string }[]; ctaTitle: string; ctaSub: string };
  locations: { eyebrow: string; title: string; sub: string; networkTitle: string; networkSub: string; regions: { name: string; cities: string[] }[]; advantages: { title: string; desc: string }[]; ctaTitle: string; ctaSub: string };
  contact: { eyebrow: string; title: string; sub: string; formTitle: string; formSub: string; hours: string; faqs: { q: string; a: string }[] };
  footer: { blurb: string; copyright: string; privacy: string; terms: string; cookies: string };
  catalog: Product[];
  whyUs: { title: string; desc: string; icon: string }[];
  founders: { name: string; role: string; image: string }[];
  rmcPlants: string[];
  settings: { ecommerceEnabled: boolean; adminPath: string; superAdminEmail: string; teamEmails: string[] };
};

export const defaultContent: Content = {
  site: {
    name: "Prado Global",
    tagline: "From Earth To Excellence",
    subtitle: "Premium supplier of construction materials across India",
    description: "Prado Global LLP supplies Ready Mix Concrete, AAC Blocks, River Sand and Ready Mix Plaster across India. Ten years on the job, 50+ projects delivered, and material that shows up when it should.",
    email: "info@pradoglobal.in",
    phone: "+91 7777063593",
    whatsapp: "https://wa.me/917777063593?text=Hello%20Prado%20Global%2C%20I%20need%20a%20quote%20for%20construction%20material.",
    address: "405, 4th Floor, Marol Maroshi Rd, Marol, Andheri East, Mumbai, Maharashtra 400059",
    developedBy: "esitesz",
    developedByUrl: "https://esitesz.com",
  },
  hero: {
    eyebrow: "Construction materials, supplied across India",
    line1: "From Earth",
    line2: "To Excellence",
    sub: "Concrete, blocks, sand and plaster — mixed, tested and delivered to your site. We have been doing this for over a decade, across 18 cities.",
    cta1: "Request a Quote",
    cta2: "Explore Services",
    stats: [
      { value: "100%", label: "Quality Assured" },
      { value: "50+", label: "Projects Delivered" },
      { value: "10+", label: "Years Experience" },
      { value: "18", label: "RMC Plant Cities" },
    ],
  },
  home: {
    servicesEyebrow: "What we supply",
    servicesTitle: "Material for every stage of the build",
    servicesSub: "Four core product lines, one standard of quality — from the foundation pour to the final finish.",
    whyEyebrow: "Why builders come back to us",
    whyTitle: "We do the simple things reliably",
    whySub: "Tested material, honest pricing and trucks that arrive when they say they will. That is the whole idea.",
    rmcEyebrow: "Our RMC plant locations",
    rmcTitle: "Close to your site. Across India.",
    rmcSub: "Our ready-mix concrete plants sit in the major metropolitan cities, and we are adding more as we go. Wherever you build, we can reach you.",
    foundersEyebrow: "The people running it",
    foundersTitle: "Built on friendship, driven by the work",
    quoteEyebrow: "Need something specific?",
    quoteTitle: "Tell us what you are building.",
    quoteSub: "Send the details and our team will come back with pricing and a delivery plan.",
  },
  servicesPage: {
    eyebrow: "Our Services",
    title: "What We Supply",
    sub: "Certified construction material, supplied and delivered across India.",
    detailTitle1: "Ready Mix Concrete — M10 to M70",
    detailTitle2: "AAC Blocks, River Sand & Plaster",
    detailText1: "Batched to specification at the plant, tested before dispatch and delivered fresh. We handle everything from M10 for simple works to M70 for demanding structural jobs.",
    detailText2: "Lightweight blocks that keep walls manageable, washed and graded sand for clean mortar, and pre-mixed plaster that saves a day on site. Simple products, done properly.",
    bullets1: ["Grades M10 through M70", "Foundations, slabs, columns and bridges", "Slump and cube test records with delivery"],
    bullets2: ["AAC blocks: lighter walls, better insulation", "River sand: washed, graded and clean", "Ready mix plaster: just add water"],
    process: [
      { n: "01", title: "Send your requirements", desc: "Material, grade, quantity, site location and timeline." },
      { n: "02", title: "Get a real quote", desc: "Pricing and delivery dates, usually within 24 hours." },
      { n: "03", title: "We test the batch", desc: "Quality checks and records before anything leaves the plant." },
      { n: "04", title: "Delivery to site", desc: "Our logistics team gets it to you, on the agreed date." },
    ],
    faqs: [
      { q: "Which RMC grades do you supply?", a: "M10 to M70, mixed to your project specification and tested before dispatch." },
      { q: "Do you deliver outside the 18 plant cities?", a: "Yes. Plants are in 18 cities, but our delivery network reaches surrounding regions too. Tell us your site and we will confirm." },
      { q: "Are test records available?", a: "Yes. Slump and cube test records can be shared with each delivery." },
      { q: "How fast is a quote?", a: "Most enquiries get a response within one working day." },
    ],
    ctaTitle: "Need something else?",
    ctaSub: "Tell us the requirement. We will source it and quote.",
  },
  productsPage: {
    eyebrow: "Our Products",
    title: "Materials That Hold Up",
    sub: "Add what you need to the enquiry list and we will send pricing. Or just call us — whichever is easier.",
    specsTitle: "At a glance",
    specsSub: "A quick comparison. Final specifications are confirmed in your quote.",
    qualityTitle: "Tested before it reaches you",
    qualitySub: "Every batch is checked. Raw material, mixing, dispatch — quality is part of the process, not an afterthought.",
    qualityPoints: ["100% quality checked", "Batch-level test records", "On-time delivery", "50+ projects delivered"],
    ctaTitle: "Looking for another material?",
    ctaSub: "We can source it. Just ask.",
  },
  about: {
    eyebrow: "About Prado Global",
    title: "Built on Friendship. Driven by the Work.",
    intro1: "Prado Global started with a simple idea: supply good construction material and be easy to deal with. Ten years and 50-plus projects later, that is still the approach.",
    intro2: "Our plants sit in 18 major cities, and our team handles everything from the first site visit to the last truck of the day. We are large enough to deliver at scale and small enough to pick up the phone.",
    missionTitle: "Our mission",
    missionText: "Make reliable material easy to get — tested, fairly priced and delivered when promised.",
    visionTitle: "Our vision",
    visionText: "Be the supplier builders call first, in every region we serve.",
    journeyTitle: "A decade on site",
    journey: [
      { v: "10+ Years", t: "Experience", d: "A decade of supply across India." },
      { v: "50+ Projects", t: "Delivered", d: "From small builds to large developments." },
      { v: "18 Cities", t: "Plant Network", d: "Ready-mix plants across the country." },
    ],
    ctaTitle: "Let's talk about your project",
    ctaSub: "Tell us the material and the timeline. We will take it from there.",
  },
  locations: {
    eyebrow: "PAN-India Reach",
    title: "Our RMC Plant Locations",
    sub: "Plants in the major cities, delivery across the regions around them.",
    networkTitle: "18 cities. One standard.",
    networkSub: "Wherever the plant is, the checks are the same.",
    regions: [
      { name: "West India", cities: ["Mumbai Metropolitan Region", "Pune", "Ahmedabad", "Surat", "Goa"] },
      { name: "North India", cities: ["Delhi NCR", "Jaipur", "Lucknow", "Patna"] },
      { name: "South India", cities: ["Bengaluru", "Hyderabad", "Chennai", "Coimbatore"] },
      { name: "East & Central India", cities: ["Kolkata", "Bhubaneshwar", "Guwahati", "Nagpur", "Indore"] },
    ],
    advantages: [
      { title: "Reliable logistics", desc: "Delivery planned around your site schedule." },
      { title: "Consistent quality", desc: "The same checks at every plant." },
      { title: "Round-the-clock support", desc: "A team you can reach when plans change." },
      { title: "Growing network", desc: "New plants added as demand moves." },
    ],
    ctaTitle: "Not on the list?",
    ctaSub: "We still deliver across India. Tell us where your site is.",
  },
  contact: {
    eyebrow: "Contact Us",
    title: "Let's Talk",
    sub: "Send the site details and we will get back with pricing and a delivery plan.",
    formTitle: "Request a quote",
    formSub: "Most enquiries get a reply within one working day.",
    hours: "Monday – Saturday, 9:00 AM – 7:00 PM IST",
    faqs: [
      { q: "What should I include?", a: "Material, grade, quantity, site location and timeline. If you are unsure, just describe the job — we will help." },
      { q: "Can I ask for more than one material?", a: "Yes. List them in the message box, or add them to the enquiry list on the Products page." },
      { q: "Do you take small orders?", a: "Yes. We work with projects of every size." },
    ],
  },
  footer: {
    blurb: "Construction material supplied across India. Built on friendship, driven by the work.",
    copyright: "© Prado Global LLP. All rights reserved.",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    cookies: "Cookie Policy",
  },
  catalog: [
    {
      id: "rmc", name: "Ready Mix Concrete", category: "Concrete", tagline: "Mixed to spec, delivered fresh",
      description: "High-quality concrete mixed to precise specifications, delivered fresh to your construction site for optimal performance and durability.",
      features: ["M10 to M70 Grade", "On-time Delivery", "Quality Certified"], unit: "per cubic meter", priceLabel: "Request Quote", availability: "18 RMC plant cities · site delivery",
      image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80", badge: "Best Seller",
    },
    {
      id: "aac-blocks", name: "AAC Blocks", category: "Blocks", tagline: "Light walls, less load",
      description: "Lightweight, eco-friendly autoclaved aerated concrete blocks that provide excellent thermal insulation and fire resistance.",
      features: ["Lightweight", "Energy Efficient", "Cost Effective"], unit: "per block", priceLabel: "Request Quote", availability: "Supplied across India",
      image: "https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "river-sand", name: "River Sand", category: "Aggregates", tagline: "Washed, graded, clean",
      description: "Premium quality natural river sand, thoroughly washed and graded — perfect for all construction and plastering needs.",
      features: ["Natural Quality", "Properly Graded", "Washed & Clean"], unit: "per ton", priceLabel: "Request Quote", availability: "Supplied across India",
      image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=900&q=80",
    },
    {
      id: "ready-mix-plaster", name: "Ready Mix Plaster", category: "Plaster", tagline: "Add water, get a clean finish",
      description: "Pre-mixed plaster solution ensuring consistent quality, reduced waste and faster application for a smooth, durable finish.",
      features: ["Ready to Use", "Consistent Quality", "Time Saving"], unit: "per bag", priceLabel: "Request Quote", availability: "Supplied across India",
      image: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=80", badge: "New",
    },
  ],
  whyUs: [
    { title: "Quality you can check", desc: "Every product is tested, with records available on request.", icon: "shield" },
    { title: "Delivery that shows up", desc: "A logistics network that plans around your site schedule.", icon: "truck" },
    { title: "Pricing without drama", desc: "Fair rates, quoted clearly, with no surprises later.", icon: "tag" },
    { title: "PAN-India network", desc: "Plants and partners across the major cities.", icon: "map" },
    { title: "A team on call", desc: "Reachable when the plan changes — which it always does.", icon: "headphones" },
    { title: "Work we can show you", desc: "50+ delivered projects and clients who call us back.", icon: "award" },
  ],
  founders: [
    { name: "Prajeet Rajan", role: "Founder & CEO", image: "/founders/prajeet.png" },
    { name: "Abhyudaya Das", role: "Founder & Director", image: "/founders/abhyudaya.jpg" },
  ],
  rmcPlants: [
    "Mumbai Metropolitan Region", "Delhi NCR", "Pune", "Bengaluru", "Hyderabad", "Chennai",
    "Coimbatore", "Ahmedabad", "Surat", "Jaipur", "Kolkata", "Bhubaneshwar",
    "Guwahati", "Lucknow", "Patna", "Nagpur", "Indore", "Goa",
  ],
  settings: { ecommerceEnabled: true, adminPath: "pgl-console", superAdminEmail: "admin@esitesz.com", teamEmails: ["admin@esitesz.com"] },
};
