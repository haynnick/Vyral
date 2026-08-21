import { Campaign, LaunchCampaignForm } from '../types';
import { INITIAL_MOCK_CAMPAIGNS } from '../data/mockCampaigns';

const STORAGE_KEY = 'vyral_campaigns_store_v1';

export function getStoredCampaigns(): Campaign[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_CAMPAIGNS));
      return INITIAL_MOCK_CAMPAIGNS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Ensure all mock campaigns have their explicit ownerId and ownerEmail updated
      let needsResave = false;
      const verified = parsed.map((camp: Campaign) => {
        const mockMatch = INITIAL_MOCK_CAMPAIGNS.find((m) => m.id === camp.id);
        if (mockMatch) {
          if (camp.ownerId !== mockMatch.ownerId || camp.ownerEmail !== mockMatch.ownerEmail) {
            needsResave = true;
            return {
              ...camp,
              ownerId: mockMatch.ownerId,
              ownerEmail: mockMatch.ownerEmail,
            };
          }
        }
        return camp;
      });

      if (needsResave) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(verified));
      }
      return verified;
    }
    return INITIAL_MOCK_CAMPAIGNS;
  } catch (e) {
    console.error('Failed reading campaigns from storage', e);
    return INITIAL_MOCK_CAMPAIGNS;
  }
}

export function saveCampaigns(campaigns: Campaign[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(campaigns));
  } catch (e) {
    console.error('Failed writing campaigns to storage', e);
  }
}

export function createNewCampaign(form: LaunchCampaignForm, user?: { id: string; email: string }): Campaign {
  const current = getStoredCampaigns();
  
  // Calculate total views target funded by budget
  const ratePerView = form.rateAmount / Math.max(1, form.rateViews);
  const totalViewsTarget = Math.round(form.budget / Math.max(0.0001, ratePerView));

  const guidelines = form.guidelinesText
    .split('\n')
    .map((s) => s.trim().replace(/^[-*•]\s*/, ''))
    .filter(Boolean);

  const newCampaign: Campaign = {
    id: 'camp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    ownerId: user?.id || form.ownerId,
    ownerEmail: user?.email || form.contactEmail,
    title: form.title.trim(),
    brandOrCreator: form.brandOrCreator.trim(),
    category: form.category,
    description: form.description.trim(),
    budget: form.budget,
    spent: 0,
    rateAmount: form.rateAmount,
    rateViews: form.rateViews,
    status: 'active',
    guidelines: guidelines.length > 0 ? guidelines : [
      'Hook the audience in the first 3 seconds',
      'Mention key value proposition',
      'Include call to action and tags in caption',
    ],
    assetsUrl: form.assetsUrl.trim() || undefined,
    targetPlatforms: form.targetPlatforms.length > 0 ? form.targetPlatforms : ['TikTok', 'Instagram Reels'],
    totalViewsTarget,
    totalViewsDelivered: 0,
    createdAt: new Date().toISOString(),
    featured: true,
  };

  const updated = [newCampaign, ...current];
  saveCampaigns(updated);
  return newCampaign;
}

export function updateCampaign(campaignId: string, updates: Partial<Campaign>): Campaign | null {
  const current = getStoredCampaigns();
  let updatedCamp: Campaign | null = null;

  const updated = current.map((c) => {
    if (c.id === campaignId) {
      // Recalculate target views if budget or rate changed
      const newBudget = updates.budget !== undefined ? updates.budget : c.budget;
      const newRateAmount = updates.rateAmount !== undefined ? updates.rateAmount : c.rateAmount;
      const newRateViews = updates.rateViews !== undefined ? updates.rateViews : c.rateViews;
      const ratePerView = newRateAmount / Math.max(1, newRateViews);
      const totalViewsTarget = Math.round(newBudget / Math.max(0.0001, ratePerView));

      // Check if status should change based on spent
      const newSpent = updates.spent !== undefined ? updates.spent : c.spent;
      let newStatus = updates.status !== undefined ? updates.status : c.status;
      if (newSpent >= newBudget && newBudget > 0) {
        newStatus = 'inactive';
      }

      updatedCamp = {
        ...c,
        ...updates,
        totalViewsTarget,
        status: newStatus,
      };
      return updatedCamp;
    }
    return c;
  });

  saveCampaigns(updated);
  return updatedCamp;
}

export function deleteCampaign(campaignId: string): Campaign[] {
  const current = getStoredCampaigns();
  const updated = current.filter((c) => c.id !== campaignId);
  saveCampaigns(updated);
  return updated;
}

export function fillCampaignBudget(campaignId: string): Campaign[] {
  const current = getStoredCampaigns();
  const updated = current.map((c) => {
    if (c.id === campaignId) {
      return {
        ...c,
        spent: c.budget, // 100% Filled
        status: 'inactive' as const,
        totalViewsDelivered: c.totalViewsTarget,
      };
    }
    return c;
  });
  saveCampaigns(updated);
  return updated;
}
