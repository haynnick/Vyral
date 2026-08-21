import { Campaign } from '../types';

export const INITIAL_MOCK_CAMPAIGNS: Campaign[] = [
  // 1. Inactive Mockup: Hair Product ($2,000 Budget - Inactive / Filled)
  {
    id: 'camp_hair_product_inactive',
    ownerId: 'user_silkluxe_brand',
    ownerEmail: 'contact@silkluxe.com',
    title: 'SilkLuxe Moroccan Argan Hair Oil & Scalp Treatment',
    brandOrCreator: 'SilkLuxe Haircare Labs',
    category: 'Beauty & Hair',
    description:
      'Showcase instant frizz control and split-end shine before/after transformations using SilkLuxe hair oil droplets.',
    budget: 2000,
    spent: 2000, // 100% Filled
    rateAmount: 20, // $20 per 10,000 views ($2.00 CPM)
    rateViews: 10000,
    status: 'inactive',
    guidelines: [
      'Show clear before & after application in first 3 seconds',
      'Mention formula is 100% organic cold-pressed argan oil',
      'Include official audio track & tag @SilkLuxeHair in caption',
      'Link in bio must be added within 1 hour of publishing',
    ],
    assetsUrl: 'https://drive.google.com/drive/folders/silkluxe-b-roll-assets',
    targetPlatforms: ['TikTok', 'Instagram Reels'],
    totalViewsTarget: 1000000,
    totalViewsDelivered: 1000000,
    createdAt: '2026-08-01T10:00:00Z',
  },

  // 2. Inactive Mockup: Random YouTuber ($3,500 Budget - Inactive / Filled)
  {
    id: 'camp_youtuber_inactive',
    ownerId: 'user_zack_creator',
    ownerEmail: 'zack@reacts.com',
    title: 'Zack Reacts - Daily Stream Highlights & Fails',
    brandOrCreator: 'Zack Reacts (1.8M Subs)',
    category: 'YouTube & Gaming',
    description:
      'Clip funniest jumpscare moments, unhinged banter, and high-energy chat debates from nightly 8-hour IRL streams.',
    budget: 3500,
    spent: 3500, // 100% Filled
    rateAmount: 25, // $25 per 10,000 views ($2.50 CPM)
    rateViews: 10000,
    status: 'inactive',
    guidelines: [
      'Keep clips fast-paced under 45 seconds with dynamic subtitles',
      'Include animated facecam zoom on funny sound bites',
      'Credit @ZackReacts in caption and watermark bottom right',
      'No copyrighted background music outside of stream vod',
    ],
    assetsUrl: 'https://youtube.com/@zackreacts/vods-archive',
    targetPlatforms: ['TikTok', 'YouTube Shorts', 'Instagram Reels'],
    totalViewsTarget: 1400000,
    totalViewsDelivered: 1400000,
    createdAt: '2026-08-05T14:30:00Z',
  },

  // 3. Active Campaign: Clean Energy Drink (Owned by VoltX Team demo brand)
  {
    id: 'camp_voltx_energy_active',
    ownerId: 'user_brand_demo',
    ownerEmail: 'brand@voltx.com',
    title: 'VoltX Clean Focus Nootropic Energy Drink',
    brandOrCreator: 'VoltX Nutrition',
    category: 'Fitness & Health',
    description:
      'Create high-energy gaming sessions, study sprints, or gym workout clips featuring VoltX Zero-Sugar cans.',
    budget: 5000,
    spent: 1750, // 35% filled
    rateAmount: 30, // $30 per 10,000 views ($3.00 CPM)
    rateViews: 10000,
    status: 'active',
    guidelines: [
      'Hook the viewer with an intense editing style or relatable tiredness scenario',
      'Crisp can-opening ASMR sound effect within first 2 seconds',
      'Highlight 0g Sugar + 200mg Natural Caffeine + Alpha-GPC',
      'Must use #VoltXEnergy and include creator discount code',
    ],
    assetsUrl: 'https://drive.google.com/drive/folders/voltx-brand-pack',
    targetPlatforms: ['TikTok', 'YouTube Shorts', 'Instagram Reels'],
    totalViewsTarget: 1666667,
    totalViewsDelivered: 583333,
    createdAt: '2026-08-15T09:00:00Z',
    featured: true,
  },

  // 4. Active Campaign: Cyberpunk RPG Game Launch
  {
    id: 'camp_aetheria_rpg_active',
    ownerId: 'user_aetheria_studio',
    ownerEmail: 'partnerships@aetheriagame.com',
    title: 'Aetheria: Neon Cyberpunk RPG (Steam Global Launch)',
    brandOrCreator: 'Aetheria Game Studios',
    category: 'YouTube & Gaming',
    description:
      'Cut thrilling boss fights, weapon crafting combos, and ultra-graphic cyber-katana gameplay clips from official media kit.',
    budget: 4000,
    spent: 2400, // 60% filled
    rateAmount: 35, // $35 per 10,000 views ($3.50 CPM)
    rateViews: 10000,
    status: 'active',
    guidelines: [
      'High-FPS 1080p+ vertical 9:16 crop of action sequences',
      'Use high-tempo electronic synth soundtrack provided in asset folder',
      'Call-to-action: "Wishlist now on Steam — Out this Friday!"',
      'Tag #AetheriaGame #SteamGaming #RPGClips',
    ],
    assetsUrl: 'https://drive.google.com/drive/folders/aetheria-gameplay-raw-4k',
    targetPlatforms: ['TikTok', 'YouTube Shorts'],
    totalViewsTarget: 1142857,
    totalViewsDelivered: 685714,
    createdAt: '2026-08-16T12:00:00Z',
    featured: true,
  },

  // 5. Active Campaign: GripMaster Fitness
  {
    id: 'camp_gripmaster_active',
    ownerId: 'user_gripmaster_brand',
    ownerEmail: 'team@gripmaster.com',
    title: 'GripMaster Pro Adjustable Forearm Trainer',
    brandOrCreator: 'GripMaster Gear',
    category: 'Fitness & Health',
    description:
      'Demonstrate crushing grip strength tests, forearm vein vascularity pop, and 100-rep challenge reels.',
    budget: 1500,
    spent: 450, // 30% filled
    rateAmount: 20, // $20 per 10,000 views ($2.00 CPM)
    rateViews: 10000,
    status: 'active',
    guidelines: [
      'Film in good gym/daylight lighting with high contrast',
      'Show setting the resistance dial from 10kg to 60kg',
      'Hook: "Can you squeeze 60KG for 30 seconds?"',
      'Add shop link in bio with coupon code',
    ],
    assetsUrl: 'https://drive.google.com/drive/folders/gripmaster-raw-footage',
    targetPlatforms: ['TikTok', 'Instagram Reels'],
    totalViewsTarget: 750000,
    totalViewsDelivered: 225000,
    createdAt: '2026-08-18T16:00:00Z',
  },
];
