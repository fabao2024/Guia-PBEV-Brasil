import { submitLead } from '../leads';
import { LeadFormData } from '../../types';

const lead: LeadFormData = {
  name: 'Fabio Test',
  whatsapp: '(11) 99999-9999',
  city: 'Jundiaí',
  state: 'SP',
  customerType: 'pf',
  budget: '',
  interest: 'wallbox',
  vehicleBrand: 'Renault',
  vehicleModel: 'Kwid E-Tech',
  qualificationData: {
    qualification_version: 'pilot-q2-2026-08-14',
    property_situation: 'casa_propria',
    timeline: '30_dias',
    service_detail: 'equipamento_instalacao',
    preferred_contact: 'whatsapp_primeiro',
  },
  consentAccepted: true,
  consentTextVersion: 'pilot-v4-exclusivo-2026-12-26',
  message: 'Tenho garagem e rodo 60 km/dia',
};

describe('submitLead()', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/interesse?utm_source=ig&utm_medium=paid_social&utm_campaign=wallbox_sp&utm_content=reel_v1');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the qualified lead without exposing the matched partner', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'needs_review', lead_id: 42 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await submitLead(lead, 'vehicle_details', 'lead-submit-test-001');

    expect(result).toEqual({ status: 'needs_review', lead_id: 42 });
    expect(fetchMock).toHaveBeenCalledWith('https://bot.guiapbev.cloud/api/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': 'lead-submit-test-001',
      },
      body: JSON.stringify({
        ...lead,
        source: 'vehicle_details',
        attribution: {
          utmSource: 'instagram',
          utmMedium: 'paid_social',
          utmCampaign: 'wallbox_sp',
          utmContent: 'reel_v1',
          landingPath: '/interesse',
        },
      }),
    });
  });

  it('throws when the bot API rejects the request', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => 'server error',
    }));

    await expect(submitLead(lead, 'lead_banner')).rejects.toThrow('Falha ao enviar lead: 500 server error');
  });

  it.each([
    [{ status: 'approved', lead_id: 42 }, 'status'],
    [{ status: 'needs_review' }, 'lead_id'],
    [{ status: 'needs_review', lead_id: 42, partner_name: 'Parceiro Divergente' }, 'partner_name'],
  ])('rejects a malformed or divergent success response: %s', async (payload, expectedField) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => payload,
    }));

    await expect(submitLead(lead, 'lead_banner')).rejects.toThrow(`Resposta inválida da API de leads: ${expectedField}`);
  });
});
