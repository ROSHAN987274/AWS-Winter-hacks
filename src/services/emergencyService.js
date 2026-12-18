import { api } from './api';
import { isMockAuthMode } from './authService';
import { mockEmergencyStore } from './mocks/mockEmergencies';
import { registerSessionCleanup } from './sessionCleanup';
import { assertPermission } from '../utils/permissions';

let emergencyCache = new Map();

registerSessionCleanup(() => {
  emergencyCache = new Map();
});

export function mapBackendAiSummary(raw) {
  if (raw?.aiSummary) return raw.aiSummary;
  const ai = raw?.ai_analysis;
  if (!ai) return null;

  const extractedNeeds = Array.isArray(ai.keyDetails)
    ? ai.keyDetails
    : Array.isArray(ai.extractedNeeds)
      ? ai.extractedNeeds
      : [];

  const detectedRiskFactors = [];
  if (ai.detectedCategory) {
    detectedRiskFactors.push(`Detected category: ${ai.detectedCategory}`);
  }
  if (ai.urgency) {
    detectedRiskFactors.push(`Suggested urgency: ${ai.urgency}`);
  }

  const confidenceNote =
    typeof ai.confidence === 'number'
      ? `Automated confidence score: ${Math.round(ai.confidence * 100)}% (for coordinator review).`
      : ai.confidenceNote || 'Extracted from citizen description for coordinator review.';

  return {
    modelLabel: ai.modelLabel || 'Automated intake summary',
    extractedNeeds,
    detectedRiskFactors,
    confidenceNote,
  };
}

export function mapBackendEmergency(raw) {
  if (!raw) return null;
  return {
    id: raw.id,
    category: raw.category,
    priority: raw.priority,
    status: raw.status,
    locality: raw.locality || '',
    address: raw.address || '',
    coordinates: raw.coordinates || null,
    affectedCount: raw.affectedCount ?? 1,
    description: raw.description || '',
    requiredAssistance: Array.isArray(raw.requiredAssistance) ? raw.requiredAssistance : [],
    preferredLanguage: raw.preferredLanguage || 'en',
    attachmentKey: raw.attachmentKey || null,
    assignedVolunteer: raw.assignedVolunteer || null,
    coordinatorContact: raw.coordinatorContact || null,
    aiSummary: mapBackendAiSummary(raw),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export const emergencyService = {
  async create(user, payload) {
    assertPermission(user, 'emergency:create', 'Only citizen accounts may submit emergency reports.');
    if (isMockAuthMode) {
      const created = mockEmergencyStore.createForCitizen(user.id, payload);
      emergencyCache.set(created.id, created);
      return created;
    }
    const { data } = await api.post('/emergencies', payload);
    const mapped = mapBackendEmergency(data);
    if (mapped?.id) emergencyCache.set(mapped.id, mapped);
    return mapped;
  },

  async listMine(user) {
    assertPermission(user, 'emergency:read_own', 'You do not have permission to view citizen requests.');
    if (isMockAuthMode) {
      const list = mockEmergencyStore.listMine(user.id);
      list.forEach((item) => emergencyCache.set(item.id, item));
      return list;
    }
    const { data } = await api.get('/emergencies/my');
    const items = Array.isArray(data) ? data : Array.isArray(data?.items) ? data.items : [];
    const mapped = items.map(mapBackendEmergency);
    mapped.forEach((item) => emergencyCache.set(item.id, item));
    return mapped;
  },

  async getMine(user, emergencyId) {
    assertPermission(user, 'emergency:read_own', 'You do not have permission to view this request.');
    if (isMockAuthMode) {
      const record = mockEmergencyStore.getMineById(user.id, emergencyId);
      if (!record) {
        const err = new Error('Request not found');
        err.status = 404;
        err.code = 'NOT_FOUND';
        throw err;
      }
      emergencyCache.set(record.id, record);
      return record;
    }
    try {
      const { data } = await api.get(`/emergencies/${encodeURIComponent(emergencyId)}`);
      const mapped = mapBackendEmergency(data);
      if (mapped?.id) emergencyCache.set(mapped.id, mapped);
      return mapped;
    } catch (err) {
      if (err?.status === 403 || err?.status === 404) {
        const masked = new Error('Request not found');
        masked.status = 404;
        masked.code = 'NOT_FOUND';
        throw masked;
      }
      throw err;
    }
  },

  async getMyTimeline(user, emergencyId) {
    assertPermission(user, 'emergency:read_own', 'You do not have permission to view request history.');
    if (isMockAuthMode) {
      const timeline = mockEmergencyStore.getTimelineForCitizen(user.id, emergencyId);
      if (!timeline) {
        const err = new Error('Request not found');
        err.status = 404;
        err.code = 'NOT_FOUND';
        throw err;
      }
      return timeline;
    }
    try {
      const { data } = await api.get(`/emergencies/${encodeURIComponent(emergencyId)}/timeline`);
      return Array.isArray(data) ? data : [];
    } catch (err) {
      if (err?.status === 403 || err?.status === 404) {
        const masked = new Error('Request not found');
        masked.status = 404;
        masked.code = 'NOT_FOUND';
        throw masked;
      }
      throw err;
    }
  },
};
