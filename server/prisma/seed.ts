import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password';
import { startEmbeddedPg, stopEmbeddedPg } from '../src/db/embeddedPg';
import { env } from '../src/config/env';

const prisma = new PrismaClient();

async function seed() {
  if (env.useEmbeddedPg) {
    await startEmbeddedPg();
  }

  console.log('Seeding Meridian Enterprise database...');

  const adminPasswordHash = await hashPassword('Admin@1234');
  const customerPasswordHash = await hashPassword('Customer@1234');

  const admin = await prisma.user.upsert({
    where: { email: 'admin@meridian.enterprise' },
    update: {},
    create: {
      name: 'Victoria Sterling',
      email: 'admin@meridian.enterprise',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      company: 'Meridian Enterprise Inc.',
      phone: '+1 (415) 890-2400',
      city: 'San Francisco',
      state: 'CA',
      country: 'United States',
    },
  });

  const customer1 = await prisma.user.upsert({
    where: { email: 'alex.morgan@acme.io' },
    update: {},
    create: {
      name: 'Alex Morgan',
      email: 'alex.morgan@acme.io',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      company: 'Acme Global Systems',
      phone: '+1 (212) 555-0194',
      addressLine1: '350 Hudson Street, Suite 900',
      city: 'New York',
      state: 'NY',
      postalCode: '10014',
      country: 'United States',
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: 'sarah.chen@globalcorp.com' },
    update: {},
    create: {
      name: 'Sarah Chen',
      email: 'sarah.chen@globalcorp.com',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      company: 'GlobalCorp Cloud',
      phone: '+1 (650) 555-0148',
      addressLine1: '2200 Geng Road',
      city: 'Palo Alto',
      state: 'CA',
      postalCode: '94303',
      country: 'United States',
    },
  });

  const customer3 = await prisma.user.upsert({
    where: { email: 'marcus.vance@finscale.io' },
    update: {},
    create: {
      name: 'Marcus Vance',
      email: 'marcus.vance@finscale.io',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      company: 'FinScale Ventures',
      phone: '+44 20 7946 0921',
      addressLine1: '18 Bishopsgate',
      city: 'London',
      state: 'Greater London',
      postalCode: 'EC2N 4BQ',
      country: 'United Kingdom',
    },
  });

  const categoryDefs = [
    {
      name: 'Compute & Workstations',
      slug: 'compute-workstations',
      description: 'Rackmount workstations, AI compute nodes, and executive desktop architectures.',
      imageUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=900&q=85',
    },
    {
      name: 'Networking & Security',
      slug: 'networking-security',
      description: 'Zero-trust hardware firewalls, multi-gigabit switches, and HSM security appliances.',
      imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=85',
    },
    {
      name: 'Acoustic & Workspace Pods',
      slug: 'acoustic-workspace',
      description: 'Soundproof modular meeting pods and architectural office privacy suites.',
      imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=85',
    },
    {
      name: 'Conference & AV Systems',
      slug: 'conference-av',
      description: '4K AI-tracking boardroom cameras, beamforming mic arrays, and unified displays.',
      imageUrl: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=900&q=85',
    },
    {
      name: 'Ergonomic Deskware',
      slug: 'ergonomic-deskware',
      description: 'Precision CNC-machined standing desks, OLED ultrawide displays, and task seating.',
      imageUrl: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=85',
    },
    {
      name: 'Enterprise Software',
      slug: 'enterprise-software',
      description: 'Annual telemetry, zero-trust identity, and fleet orchestration license bundles.',
      imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=85',
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoryDefs) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = saved.id;
  }

  const productDefs = [
    {
      name: 'Meridian Apex X9 Compute Workstation',
      slug: 'meridian-apex-x9-workstation',
      sku: 'MRD-CMP-901',
      shortDescription: 'Dual-socket AI and CAD workstation engineered with whisper-quiet liquid thermal routing.',
      description:
        'Built for quantitative modeling, neural simulation, and mission-critical engineering teams, the Meridian Apex X9 pairs 64-core workstation silicon with 256GB ECC DDR5 memory and dual 10GbE uplinks inside an anodized aerospace-aluminum chassis.',
      price: 4299,
      compareAtPrice: 4799,
      stock: 24,
      lowStockThreshold: 8,
      isFeatured: true,
      categorySlug: 'compute-workstations',
      tags: ['workstation', 'ai', 'enterprise', 'compute'],
      images: [
        'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        Processor: '64-Core Enterprise Thread Architecture (up to 5.1 GHz)',
        Memory: '256 GB DDR5-5600 ECC Registered',
        Storage: '4 TB PCIe Gen5 NVMe RAID-1',
        Networking: 'Dual 10GbE SFP+ & Wi-Fi 7 Tri-Band',
        Chassis: 'CNC Anodized Aluminum, 26 dBA Acoustic Floor',
        Warranty: '5-Year Next-Business-Day Onsite SLA',
      },
    },
    {
      name: 'Vanguard Zero-Trust Edge Gateway G4',
      slug: 'vanguard-zero-trust-edge-gateway-g4',
      sku: 'MRD-NET-404',
      shortDescription: 'Hardware-accelerated 40Gbps encrypted SD-WAN firewall and zero-trust identity appliance.',
      description:
        'Designed for distributed branch offices and cloud-hybrid headquarters, the Vanguard G4 delivers line-rate WireGuard and IPSec inspection, dual hot-swap power supplies, and automated threat telemetry.',
      price: 1890,
      compareAtPrice: 2150,
      stock: 38,
      lowStockThreshold: 10,
      isFeatured: true,
      categorySlug: 'networking-security',
      tags: ['security', 'firewall', 'zero-trust', 'networking'],
      images: [
        'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        Throughput: '40 Gbps Stateful Inspection / 18 Gbps TLS 1.3',
        Ports: '4x 25G SFP28 + 8x 10G RJ45',
        Redundancy: 'Dual Hot-Swap 450W Platinum PSUs',
        Security: 'FIPS 140-3 Hardware Root of Trust',
        FormFactor: '1U Rackmount',
      },
    },
    {
      name: 'Sanctuary Pro Acoustic Executive Pod',
      slug: 'sanctuary-pro-acoustic-executive-pod',
      sku: 'MRD-POD-210',
      shortDescription: 'Class-A 34dB sound-isolated workspace suite with smart circadian LED lighting and HEPA airflow.',
      description:
        'Transform open-plan headquarters into focused acoustic sanctuaries. Engineered with laminated acoustic glass, recycled PET felt baffles, and motion-activated laminar ventilation for uninterrupted executive briefings.',
      price: 7490,
      compareAtPrice: 8200,
      stock: 9,
      lowStockThreshold: 5,
      isFeatured: true,
      categorySlug: 'acoustic-workspace',
      tags: ['acoustic', 'pod', 'office', 'modular'],
      images: [
        'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        AcousticRating: '34 dB Speech Level Reduction (ISO 23351-1 Class A)',
        Ventilation: '60 L/s Whisper Airflow with Medical HEPA-13',
        Power: 'Dual AC + 100W USB-C PD + RJ45 Pass-Through',
        Dimensions: '2200mm H x 1500mm W x 1250mm D',
        Assembly: 'Modular Tool-Free 90-Minute Install',
      },
    },
    {
      name: 'Aether 4K Boardroom Vision Bar',
      slug: 'aether-4k-boardroom-vision-bar',
      sku: 'MRD-AV-312',
      shortDescription: 'Dual-lens 4K AI speaker-framing bar with 16-element spatial beamforming microphones.',
      description:
        'Ensure every hybrid board meeting feels face-to-face. The Aether Vision Bar automatically frames active speakers, suppresses keyboard and HVAC noise, and connects over a single USB-C or PoE++ cable.',
      price: 1299,
      compareAtPrice: 1499,
      stock: 46,
      lowStockThreshold: 12,
      isFeatured: true,
      categorySlug: 'conference-av',
      tags: ['conference', 'camera', 'audio', 'boardroom'],
      images: [
        'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        Optics: 'Dual 20MP 4K Sony CMOS Sensors (120° + 5x Tele)',
        Microphones: '16-Element Beamforming Array (8m Pickup)',
        Compatibility: 'Zoom Rooms, Microsoft Teams, Google Meet Certified',
        Connectivity: 'USB-C Alt Mode, HDMI 2.1 Out, PoE++',
      },
    },
    {
      name: 'Horizon 49" Dual-QHD Curved OLED Monitor',
      slug: 'horizon-49-dual-qhd-oled-monitor',
      sku: 'MRD-DSK-502',
      shortDescription: '32:9 factory-calibrated QD-OLED display with integrated 140W USB-C KVM dock.',
      description:
        'Replace multi-bezel monitor setups with a seamless 49-inch QD-OLED canvas. Features hardware KVM switching across two hosts, 99% DCI-P3 color accuracy, and single-cable 140W laptop charging.',
      price: 1599,
      compareAtPrice: 1799,
      stock: 31,
      lowStockThreshold: 10,
      isFeatured: false,
      categorySlug: 'ergonomic-deskware',
      tags: ['monitor', 'oled', 'display', 'deskware'],
      images: [
        'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        Panel: '49-inch 5120x1440 QD-OLED (1800R Curvature)',
        RefreshRate: '144 Hz, 0.03ms GtG',
        PowerDelivery: '140W USB-C PD + 2.5GbE Dock',
        ColorAccuracy: 'Delta-E < 1.5 Factory Calibrated',
      },
    },
    {
      name: 'Meridian Nexus Fleet OS (1-Year Enterprise Seat Pack)',
      slug: 'meridian-nexus-fleet-os-enterprise',
      sku: 'MRD-SW-100',
      shortDescription: 'Unified MDM, zero-touch hardware provisioning, and real-time endpoint compliance for 25 seats.',
      description:
        'Automate BIOS hardening, OS patching, encrypted drive escrow, and live hardware telemetry across macOS, Windows, and Linux endpoints from one unified console.',
      price: 2400,
      compareAtPrice: null,
      stock: 250,
      lowStockThreshold: 25,
      isFeatured: true,
      categorySlug: 'enterprise-software',
      tags: ['software', 'mdm', 'fleet', 'compliance'],
      images: [
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        SeatsIncluded: '25 Managed Enterprise Endpoints (12 Months)',
        Compliance: 'SOC 2 Type II, ISO 27001, HIPAA Policy Packs',
        Integrations: 'Okta, Entra ID, Slack, Jira, PagerDuty',
        Support: '24/7 Priority SLA with Dedicated TAM',
      },
    },
    {
      name: 'Stratos Core 48-Port PoE++ L3 Switch',
      slug: 'stratos-core-48-port-poe-switch',
      sku: 'MRD-NET-480',
      shortDescription: 'Managed Layer-3 campus distribution switch with 100G QSFP28 uplinks and 2,400W PoE++ budget.',
      description:
        'Power high-density Wi-Fi 7 access points, conference bars, and security cameras without external injectors. Features non-blocking 1.76 Tbps switching fabric and zero-downtime firmware staging.',
      price: 2790,
      compareAtPrice: 3100,
      stock: 14,
      lowStockThreshold: 6,
      isFeatured: false,
      categorySlug: 'networking-security',
      tags: ['switch', 'poe', 'networking', 'campus'],
      images: [
        'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        Downlinks: '48x Multi-Gigabit 1G/2.5G/5G/10G RJ45 PoE++',
        Uplinks: '4x 100G QSFP28',
        PoEBudget: '2,400W Redundant Power',
        SwitchingCapacity: '1.76 Tbps Non-Blocking',
      },
    },
    {
      name: 'Atlas Carbon Dual-Motor Executive Desk',
      slug: 'atlas-carbon-dual-motor-executive-desk',
      sku: 'MRD-DSK-710',
      shortDescription: 'Architectural solid-walnut & matte-steel sit-stand desk with concealed cable trough.',
      description:
        'Crafted for executive offices and trading floors, the Atlas Carbon Desk lifts 180 kg silently at 42 mm/s and features magnetic under-desk power channels plus programmable height presets.',
      price: 1349,
      compareAtPrice: 1550,
      stock: 19,
      lowStockThreshold: 8,
      isFeatured: false,
      categorySlug: 'ergonomic-deskware',
      tags: ['desk', 'standing', 'ergonomic', 'walnut'],
      images: [
        'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        Surface: '1800 x 800 mm FSC-Certified Matte Walnut',
        LiftCapacity: '180 kg Dual Brushless Motors (<39 dB)',
        HeightRange: '620 mm – 1280 mm',
        CableManagement: 'Full-Width Steel Power Trough & Grommets',
      },
    },
    {
      name: 'Titan Blade N4 Micro-Cluster Server',
      slug: 'titan-blade-n4-micro-cluster',
      sku: 'MRD-CMP-775',
      shortDescription: '4-node hyperconverged edge cluster in a compact 2U whisper chassis for branch AI inference.',
      description:
        'Deploy Kubernetes and local LLM inference directly at regional hubs without dedicated server rooms. Four independent hot-swap compute sleds share a dual-redundant backplane.',
      price: 6890,
      compareAtPrice: 7450,
      stock: 7,
      lowStockThreshold: 5,
      isFeatured: true,
      categorySlug: 'compute-workstations',
      tags: ['cluster', 'server', 'edge', 'kubernetes'],
      images: [
        'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        Nodes: '4x Hot-Swap Compute Sleds (32 Cores / 128GB Each)',
        TotalMemory: '512 GB DDR5 ECC',
        Interconnect: 'Internal 100GbE Mesh Fabric',
        Management: 'Redfish IPMI / Out-of-Band KVM',
      },
    },
    {
      name: 'Sentinel Hardware Key Enterprise Pack (20x)',
      slug: 'sentinel-hardware-key-enterprise-pack',
      sku: 'MRD-SEC-220',
      shortDescription: 'FIDO2 / WebAuthn USB-C + NFC phishing-resistant security keys with custom laser serialization.',
      description:
        'Eliminate credential-stuffing and MFA fatigue across your workforce. Pre-enrolled into Meridian Identity or Okta/Entra directories with FIPS 140-3 Level 3 hardware attestation.',
      price: 1180,
      compareAtPrice: 1320,
      stock: 64,
      lowStockThreshold: 15,
      isFeatured: false,
      categorySlug: 'networking-security',
      tags: ['fido2', 'security', 'mfa', 'zero-trust'],
      images: [
        'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        Quantity: '20 Hardware Security Keys',
        Protocols: 'FIDO2, WebAuthn, U2F, PIV Smart Card, OATH-TOTP',
        Interfaces: 'USB-C & NFC Tap',
        Durability: 'IP68 Waterproof Titanium Unibody',
      },
    },
    {
      name: 'Luminary 86" Interactive Collaboration Wall',
      slug: 'luminary-86-interactive-collaboration-wall',
      sku: 'MRD-AV-860',
      shortDescription: 'Anti-glare 4K multi-touch boardroom canvas with wireless 4-screen casting.',
      description:
        'Engineered for architecture reviews and executive strategy sessions, Luminary 86" delivers zero-parallax 40-point touch, encrypted AirPlay/Miracast/USB-C casting, and native whiteboard sync.',
      price: 4950,
      compareAtPrice: 5400,
      stock: 11,
      lowStockThreshold: 5,
      isFeatured: false,
      categorySlug: 'conference-av',
      tags: ['display', 'collaboration', 'boardroom', '4k'],
      images: [
        'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        ScreenSize: '86-inch 4K UHD Optical-Bonded Anti-Glare IPS',
        Touch: '40-Point Infrared + Active Stylus Support',
        Audio: 'Integrated 60W Spatial Front-Firing Array',
        Mount: 'Motorized Floor Stand or Flush Wall Bracket Included',
      },
    },
    {
      name: 'Meridian Zero-Trust Identity Suite (50 Seats)',
      slug: 'meridian-zero-trust-identity-suite',
      sku: 'MRD-SW-500',
      shortDescription: 'Enterprise SSO, SCIM lifecycle automation, and device-posture conditional access.',
      description:
        'Centralize authentication across 400+ SaaS apps with passwordless passkeys, real-time impossible-travel blocking, and automated onboarding/offboarding workflows.',
      price: 3600,
      compareAtPrice: 4000,
      stock: 180,
      lowStockThreshold: 20,
      isFeatured: false,
      categorySlug: 'enterprise-software',
      tags: ['sso', 'identity', 'security', 'saas'],
      images: [
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=85',
      ],
      specifications: {
        Coverage: '50 Enterprise Users (Annual Subscription)',
        Standards: 'SAML 2.0, OIDC, SCIM 2.0, RADIUS',
        SLA: '99.995% Multi-Region Uptime Guarantee',
        AuditLogs: '365-Day Immutable SIEM Streaming',
      },
    },
  ];

  const createdProducts: Record<string, { id: string; price: number; name: string; sku: string; image: string }> = {};

  for (const p of productDefs) {
    const { categorySlug, ...rest } = p;
    const saved = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        ...rest,
        categoryId: categories[categorySlug],
      },
      create: {
        ...rest,
        categoryId: categories[categorySlug],
      },
    });
    createdProducts[p.slug] = {
      id: saved.id,
      price: saved.price,
      name: saved.name,
      sku: saved.sku,
      image: saved.images[0],
    };
  }

  // Seed reviews
  const reviewSeeds = [
    {
      productSlug: 'meridian-apex-x9-workstation',
      userId: customer1.id,
      rating: 5,
      title: 'Silent powerhouse for our ML engineering floor',
      comment:
        'We deployed 14 Apex X9 units across our New York quant desk. Even under sustained multi-hour training loads the acoustic signature stays remarkably quiet.',
      isVerifiedPurchase: true,
    },
    {
      productSlug: 'meridian-apex-x9-workstation',
      userId: customer2.id,
      rating: 5,
      title: 'Zero throttling and rock-solid ECC stability',
      comment:
        'Dual 10GbE uplinks saturated our NAS immediately out of the box. Best enterprise workstation build quality we have standardized on.',
      isVerifiedPurchase: true,
    },
    {
      productSlug: 'vanguard-zero-trust-edge-gateway-g4',
      userId: customer3.id,
      rating: 5,
      title: 'Seamless multi-site WireGuard orchestration',
      comment:
        'Replaced legacy appliances across 8 regional offices. Cut VPN latency by 38% and passed our SOC 2 penetration audit without a single finding.',
      isVerifiedPurchase: true,
    },
    {
      productSlug: 'sanctuary-pro-acoustic-executive-pod',
      userId: customer1.id,
      rating: 5,
      title: 'Remarkable acoustic isolation in an open loft',
      comment:
        'Installed four units in under a day. Ventilation stays cool during two-hour executive calls and external floor noise virtually disappears.',
      isVerifiedPurchase: true,
    },
    {
      productSlug: 'aether-4k-boardroom-vision-bar',
      userId: customer2.id,
      rating: 4,
      title: 'Crisp speaker tracking and effortless USB-C setup',
      comment:
        'Audio pickup at the far end of our 22-foot conference table is crystal clear. Auto-framing transitions smoothly without jarring cuts.',
      isVerifiedPurchase: true,
    },
  ];

  for (const r of reviewSeeds) {
    const prod = createdProducts[r.productSlug];
    if (!prod) continue;
    await prisma.review.upsert({
      where: {
        userId_productId: {
          userId: r.userId,
          productId: prod.id,
        },
      },
      update: {
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        isVerifiedPurchase: r.isVerifiedPurchase,
      },
      create: {
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        isVerifiedPurchase: r.isVerifiedPurchase,
        userId: r.userId,
        productId: prod.id,
      },
    });
  }

  // Update product rating aggregates
  for (const prod of Object.values(createdProducts)) {
    const stats = await prisma.review.aggregate({
      where: { productId: prod.id },
      _avg: { rating: true },
      _count: { rating: true },
    });
    if (stats._count.rating > 0) {
      await prisma.product.update({
        where: { id: prod.id },
        data: {
          rating: Number((stats._avg.rating || 0).toFixed(2)),
          reviewCount: stats._count.rating,
        },
      });
    } else {
      await prisma.product.update({
        where: { id: prod.id },
        data: { rating: 4.8, reviewCount: 0 },
      });
    }
  }

  // Seed coupons
  const couponDefs = [
    {
      code: 'MERIDIAN10',
      description: '10% off enterprise orders over $200',
      discountType: 'PERCENT' as const,
      discountValue: 10,
      minOrderAmount: 200,
      isActive: true,
    },
    {
      code: 'ENTERPRISE20',
      description: '20% off infrastructure orders over $2,000',
      discountType: 'PERCENT' as const,
      discountValue: 20,
      minOrderAmount: 2000,
      isActive: true,
    },
    {
      code: 'WELCOME150',
      description: '$150 instant credit on orders over $1,000',
      discountType: 'FIXED' as const,
      discountValue: 150,
      minOrderAmount: 1000,
      isActive: true,
    },
  ];

  for (const c of couponDefs) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
  }

  // Seed historical & active orders for analytics and customer portal
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const now = new Date();
    const monthsAgo = (m: number) => {
      const d = new Date(now);
      d.setMonth(d.getMonth() - m);
      return d;
    };

    const orderSeeds = [
      {
        orderNumber: 'MRD-260711-A102',
        trackingNumber: 'TRK-8821A90C',
        userId: customer1.id,
        customerName: customer1.name,
        customerEmail: customer1.email,
        status: 'DELIVERED' as const,
        createdAt: monthsAgo(5),
        items: [
          { slug: 'meridian-apex-x9-workstation', qty: 2 },
          { slug: 'horizon-49-dual-qhd-oled-monitor', qty: 2 },
        ],
      },
      {
        orderNumber: 'MRD-260814-B204',
        trackingNumber: 'TRK-4410B72E',
        userId: customer2.id,
        customerName: customer2.name,
        customerEmail: customer2.email,
        status: 'DELIVERED' as const,
        createdAt: monthsAgo(4),
        items: [
          { slug: 'sanctuary-pro-acoustic-executive-pod', qty: 1 },
          { slug: 'aether-4k-boardroom-vision-bar', qty: 2 },
        ],
      },
      {
        orderNumber: 'MRD-260919-C309',
        trackingNumber: 'TRK-9930C12F',
        userId: customer3.id,
        customerName: customer3.name,
        customerEmail: customer3.email,
        status: 'DELIVERED' as const,
        createdAt: monthsAgo(3),
        items: [
          { slug: 'vanguard-zero-trust-edge-gateway-g4', qty: 3 },
          { slug: 'sentinel-hardware-key-enterprise-pack', qty: 2 },
        ],
      },
      {
        orderNumber: 'MRD-261022-D418',
        trackingNumber: 'TRK-7182D44A',
        userId: customer2.id,
        customerName: customer2.name,
        customerEmail: customer2.email,
        status: 'DELIVERED' as const,
        createdAt: monthsAgo(2),
        items: [
          { slug: 'titan-blade-n4-micro-cluster', qty: 1 },
          { slug: 'meridian-nexus-fleet-os-enterprise', qty: 2 },
        ],
      },
      {
        orderNumber: 'MRD-261118-E527',
        trackingNumber: 'TRK-5591E88B',
        userId: customer1.id,
        customerName: customer1.name,
        customerEmail: customer1.email,
        status: 'SHIPPED' as const,
        createdAt: monthsAgo(1),
        items: [
          { slug: 'luminary-86-interactive-collaboration-wall', qty: 1 },
          { slug: 'aether-4k-boardroom-vision-bar', qty: 1 },
        ],
      },
      {
        orderNumber: 'MRD-261224-F631',
        trackingNumber: 'TRK-3304F91D',
        userId: customer1.id,
        customerName: customer1.name,
        customerEmail: customer1.email,
        status: 'PROCESSING' as const,
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        items: [
          { slug: 'meridian-apex-x9-workstation', qty: 1 },
          { slug: 'atlas-carbon-dual-motor-executive-desk', qty: 1 },
        ],
      },
    ];

    for (const o of orderSeeds) {
      const orderItems = o.items.map((item) => {
        const p = createdProducts[item.slug];
        return {
          productId: p.id,
          productName: p.name,
          productSku: p.sku,
          productImage: p.image,
          unitPrice: p.price,
          quantity: item.qty,
          totalPrice: Number((p.price * item.qty).toFixed(2)),
        };
      });
      const subtotal = Number(
        orderItems.reduce((s, i) => s + i.totalPrice, 0).toFixed(2)
      );
      const taxAmount = Number((subtotal * 0.08).toFixed(2));
      const totalAmount = Number((subtotal + taxAmount).toFixed(2));

      await prisma.order.create({
        data: {
          orderNumber: o.orderNumber,
          trackingNumber: o.trackingNumber,
          userId: o.userId,
          customerName: o.customerName,
          customerEmail: o.customerEmail,
          customerPhone: '+1 (415) 555-0199',
          shippingAddress: {
            line1: '350 Hudson Street, Suite 900',
            city: 'New York',
            state: 'NY',
            postalCode: '10014',
            country: 'United States',
          },
          status: o.status,
          paymentStatus: 'PAID_DEMO',
          paymentMethod: 'Demo Enterprise Corporate Card',
          subtotal,
          discountAmount: 0,
          taxAmount,
          shippingCost: 0,
          totalAmount,
          createdAt: o.createdAt,
          items: { create: orderItems },
        },
      });
    }
  }

  // Seed wishlist item for customer1
  const apexProd = createdProducts['meridian-apex-x9-workstation'];
  const horizonProd = createdProducts['horizon-49-dual-qhd-oled-monitor'];
  if (apexProd && horizonProd) {
    await prisma.wishlistItem.upsert({
      where: {
        userId_productId: { userId: customer1.id, productId: horizonProd.id },
      },
      update: {},
      create: { userId: customer1.id, productId: horizonProd.id },
    });
  }

  // Seed service inquiry & contact message
  if ((await prisma.serviceInquiry.count()) === 0) {
    await prisma.serviceInquiry.create({
      data: {
        name: 'Elena Rostova',
        email: 'elena@nordiccloud.eu',
        company: 'NordicCloud Infrastructure',
        phone: '+46 8 501 234 00',
        serviceType: 'Zero-Trust Network Architecture',
        budgetRange: '$50,000 - $150,000',
        timeline: 'Q1 2027',
        message: 'Looking to roll out Vanguard G4 appliances and Sentinel keys across 14 European hubs.',
        status: 'IN_REVIEW',
      },
    });
  }

  if ((await prisma.contactMessage.count()) === 0) {
    await prisma.contactMessage.create({
      data: {
        name: 'David Park',
        email: 'dpark@heliosbiotech.com',
        company: 'Helios Biotech',
        subject: 'Volume pricing for 40 Apex X9 Workstations',
        message: 'Interested in enterprise volume procurement terms and 5-year onsite SLA coverage.',
        status: 'UNREAD',
      },
    });
  }

  await prisma.newsletterSubscriber.upsert({
    where: { email: 'briefings@acme.io' },
    update: {},
    create: { email: 'briefings@acme.io' },
  });

  console.log(`Seed complete. Admin: ${admin.email} | Customer: ${customer1.email}`);
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await stopEmbeddedPg();
  });
