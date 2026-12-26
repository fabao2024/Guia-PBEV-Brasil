import { submitPartnerApplication } from '../partnerApplications';
import { PartnerApplicationFormData } from '../../types';

const application: PartnerApplicationFormData = {
  companyName: 'Wallbox Teste Ltda',
  cnpj: '',
  website: 'https://wallbox.example.com',
  socialNetworks: 'Instagram: https://instagram.com/wallbox_teste\nFacebook: https://facebook.com/wallbox_teste',
  contactName: 'Maria Parceira',
  contactRole: '',
  email: 'maria@wallbox.example.com',
  whatsapp: '11988887777',
  city: 'Jundiaí',
  state: 'SP',
  serviceCategories: ['wallbox', 'energia_solar_recarga'],
  coverageStates: ['SP', 'MG'],
  coverageCities: 'Jundiaí, Campinas, São Paulo',
  servesPf: true,
  servesPj: true,
  servesRemote: false,
  evExperience: '',
  brandsSupported: '',
  monthlyCapacity: '',
  slaHours: '4',
  crmTool: '',
  preferredDeliveryChannel: '',
  commercialModelInterest: 'cpl_por_lead_aceito',
  acceptablePriceRange: 'CPL por lead aceito, conforme modalidade',
  leadPriceByModality: {
    wallbox: 'Exclusivo PF R$ 100, PJ R$ 150; compartilhado PF R$ 50, PJ R$ 75',
    energia_solar_recarga: 'PF/PJ: exclusivo R$ 250; compartilhado R$ 125',
    limpeza_sistema_solar: 'PF/PJ: exclusivo R$ 35; compartilhado R$ 18',
  },
  matchCodes: ['uf_exact', 'city_priority', 'home_charging', 'fast_sla_4h'],
  notes: 'Teste de candidatura.',
  lgpdAcceptance: true,
  termsVersion: '2026-12-26-parceiros-cpl-v2',
  freePilotLeadLimit: 0,
};

describe('submitPartnerApplication()', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/parceiros?utm_source=fb&utm_medium=paid_social&utm_campaign=partner_program');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the partner application to the bot API and returns the application id', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'submitted', application_id: 7 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await submitPartnerApplication(application);

    expect(result).toEqual({ status: 'submitted', application_id: 7 });
    expect(fetchMock).toHaveBeenCalledWith('https://bot.guiapbev.cloud/api/partner-applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...application,
        attribution: {
          utmSource: 'facebook',
          utmMedium: 'paid_social',
          utmCampaign: 'partner_program',
          landingPath: '/parceiros',
        },
      }),
    });
  });

  it('throws when the partner application API rejects the request', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 422,
      text: async () => 'validation error',
    }));

    await expect(submitPartnerApplication(application)).rejects.toThrow('Falha ao enviar candidatura: 422 validation error');
  });

  it.each([
    [{ status: 'queued', application_id: 7 }, 'status'],
    [{ status: 'submitted' }, 'application_id'],
  ])('rejects a malformed success response: %s', async (payload, expectedField) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => payload,
    }));

    await expect(submitPartnerApplication(application)).rejects.toThrow(
      `Resposta inválida da API de parceiros: ${expectedField}`,
    );
  });
});
