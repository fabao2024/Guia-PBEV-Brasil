import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LeadCaptureModal from '../LeadCaptureModal';
import { Car } from '../../types';
import { SubmitError } from '../../utils/contactForm';
import { submitLead } from '../../utils/leads';
import { track } from '../../utils/analytics';

vi.mock('../../utils/leads', () => ({
  submitLead: vi.fn(),
}));

vi.mock('../../utils/analytics', () => ({
  track: vi.fn(),
}));

const kwid: Car = {
  brand: 'Renault',
  model: 'Kwid E-Tech',
  price: 99990,
  range: 180,
  cat: 'Urbano',
  img: '/car-images/renault-kwid-e-tech.jpg',
};

describe('LeadCaptureModal', () => {
  beforeEach(() => {
    vi.mocked(submitLead).mockResolvedValue({ status: 'needs_review', lead_id: 99 });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('submits only a qualified and explicitly consented pilot lead', async () => {
    const user = userEvent.setup();
    render(
      <LeadCaptureModal
        isOpen
        selectedCar={kwid}
        source="vehicle_detail"
        initialInterest="wallbox"
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: /solicitar energia solar, wallbox ou limpeza de placas/i })).toBeInTheDocument();
    expect(screen.queryByText(/E\.R SOLAR/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/autorizo o guia pbev brasil/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/informado antes do compartilhamento/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/financiamento do equipamento ou projeto/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/seguro ev/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /falar com a guia antes de preencher/i })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/551133958879'),
    );
    expect(screen.getByLabelText(/serviço desejado/i)).toHaveDisplayValue(/wallbox/i);
    expect(screen.getByText(/cada parceiro selecionado receberá.*serviço.*prazo.*preferência de contato/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/como prefere o primeiro contato/i)).toHaveAttribute('aria-describedby', 'preferred-contact-help');
    expect(screen.getByText(/evitar contato no canal ou horário errado/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^nome/i), 'Fabio Teste');
    expect(track).toHaveBeenCalledWith('lead_form_start', {
      source: 'vehicle_detail',
      interest: 'wallbox',
    });
    await user.type(screen.getByLabelText(/whatsapp/i), '11999999999');
    await user.selectOptions(screen.getByLabelText(/cidade atendida/i), 'Jundiaí');
    await user.selectOptions(screen.getByLabelText(/tipo de imóvel/i), 'casa_propria');
    await user.selectOptions(screen.getByLabelText(/prazo para contratar/i), '30_dias');
    await user.selectOptions(screen.getByLabelText(/necessidade de recarga/i), 'equipamento_instalacao');
    await user.type(screen.getByLabelText(/contexto adicional/i), 'Garagem coberta e rede 220V.');

    await user.click(screen.getByRole('button', { name: /solicitar contato/i }));
    expect(submitLead).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/preencha todos os campos obrigatórios/i);
    expect(track).toHaveBeenCalledWith('lead_form_validation_error', {
      source: 'vehicle_detail',
      interest: 'wallbox',
      field: 'preferred_contact',
    });

    await user.selectOptions(screen.getByLabelText(/como prefere o primeiro contato/i), 'whatsapp_primeiro');
    await user.click(screen.getByRole('button', { name: /solicitar contato/i }));
    expect(submitLead).not.toHaveBeenCalled();
    expect(track).toHaveBeenCalledWith('lead_form_validation_error', {
      source: 'vehicle_detail',
      interest: 'wallbox',
      field: 'partnerChoice',
    });

    await user.click(screen.getByRole('radio', { name: /só 1 parceiro/i }));
    expect(screen.getByLabelText(/autorizo.*com um parceiro indicado pela plataforma que atenda à minha região/i)).not.toBeChecked();
    await user.click(screen.getByRole('button', { name: /solicitar contato/i }));
    expect(submitLead).not.toHaveBeenCalled();
    expect(track).toHaveBeenCalledWith('lead_form_validation_error', {
      source: 'vehicle_detail',
      interest: 'wallbox',
      field: 'consentAccepted',
    });

    expect(screen.getByRole('link', { name: /política de privacidade/i })).toHaveAttribute('href', '/privacy.html');
    await user.click(screen.getByLabelText(/autorizo o guia pbev brasil/i));
    await user.click(screen.getByRole('button', { name: /solicitar contato/i }));

    await waitFor(() => expect(submitLead).toHaveBeenCalledTimes(1));
    const confirmation = screen.getByText(/solicitação #99 recebida/i);
    expect(confirmation).toHaveTextContent(/aguarda revisão humana/i);
    expect(confirmation).not.toHaveTextContent(/informaremos o parceiro/i);
    expect(submitLead).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Fabio Teste',
        whatsapp: '11999999999',
        city: 'Jundiaí',
        state: 'SP',
        customerType: 'pf',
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
      }),
      'vehicle_detail',
      expect.any(String),
    );
    expect(screen.queryByText(/E\.R SOLAR/i)).not.toBeInTheDocument();
    expect(track).toHaveBeenCalledWith('lead_submit_attempt', {
      source: 'vehicle_detail',
      interest: 'wallbox',
      customer_type: 'pf',
    });
    expect(track).toHaveBeenCalledWith('lead_submit', {
      source: 'vehicle_detail',
      interest: 'wallbox',
      partners: 'Só 1 parceiro',
    });
  });

  it('troca o texto do consentimento conforme a escolha e pede a autorização de novo', async () => {
    const user = userEvent.setup();
    render(<LeadCaptureModal isOpen selectedCar={null} source="interest_page" initialInterest="wallbox" onClose={vi.fn()} />);

    const shared = screen.getByRole('radio', { name: /até 2 parceiros/i });
    const exclusive = screen.getByRole('radio', { name: /só 1 parceiro/i });
    expect(shared).not.toBeChecked();
    expect(exclusive).not.toBeChecked();

    await user.click(shared);
    await user.click(screen.getByLabelText(/autorizo.*com até dois parceiros indicados.*compare orçamentos/i));
    expect(screen.getByLabelText(/autorizo o guia pbev brasil/i)).toBeChecked();

    await user.click(exclusive);
    expect(screen.getByLabelText(/autorizo.*com um parceiro indicado/i)).not.toBeChecked();
    expect(screen.queryByText(/até dois parceiros indicados/i)).not.toBeInTheDocument();
  });

  it('offers solar-panel cleaning with system-size qualification across the active coverage', async () => {
    const user = userEvent.setup();
    render(
      <LeadCaptureModal
        isOpen
        selectedCar={null}
        source="catalog_banner_cleaning"
        initialInterest="limpeza_sistema_solar"
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: /energia solar, wallbox ou limpeza de placas/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/serviço desejado/i)).toHaveDisplayValue(/limpeza de placas solares/i);
    expect(screen.getByRole('option', { name: 'Americana/SP' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Jundiaí/SP' })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^nome/i), 'Cliente Limpeza');
    await user.type(screen.getByLabelText(/whatsapp/i), '11999999999');
    await user.selectOptions(screen.getByLabelText(/cidade atendida/i), 'Americana');
    await user.selectOptions(screen.getByLabelText(/tipo de imóvel/i), 'casa_propria');
    await user.selectOptions(screen.getByLabelText(/prazo para contratar/i), '30_dias');
    await user.selectOptions(screen.getByLabelText(/quantidade aproximada de placas/i), '21_50_placas');
    await user.selectOptions(screen.getByLabelText(/como prefere o primeiro contato/i), 'ligacao_tarde');
    await user.click(screen.getByRole('radio', { name: /até 2 parceiros/i }));
    await user.click(screen.getByLabelText(/autorizo o guia pbev brasil/i));
    await user.click(screen.getByRole('button', { name: /solicitar contato/i }));

    await waitFor(() => expect(submitLead).toHaveBeenCalledTimes(1));
    expect(submitLead).toHaveBeenCalledWith(
      expect.objectContaining({
        city: 'Americana',
        interest: 'limpeza_sistema_solar',
        qualificationData: {
          qualification_version: 'pilot-q2-2026-08-14',
          property_situation: 'casa_propria',
          timeline: '30_dias',
          service_detail: '21_50_placas',
          preferred_contact: 'ligacao_tarde',
        },
        consentAccepted: true,
        consentTextVersion: 'pilot-v4-ate-2-2026-12-26',
      }),
      'catalog_banner_cleaning',
      expect.any(String),
    );
  });
  it('submits solar without a vehicle when the user does not have one yet', async () => {
    const user = userEvent.setup();
    render(
      <LeadCaptureModal
        isOpen
        selectedCar={null}
        source="interest_page"
        initialInterest="energia_solar_recarga"
        onClose={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText(/^nome/i), 'Cliente Solar');
    await user.type(screen.getByLabelText(/whatsapp/i), '11999999999');
    await user.selectOptions(screen.getByLabelText(/cidade atendida/i), 'Jundiaí');
    await user.selectOptions(screen.getByLabelText(/tipo de imóvel/i), 'casa_propria');
    await user.selectOptions(screen.getByLabelText(/prazo para contratar/i), '30_dias');
    await user.selectOptions(screen.getByLabelText(/conta mensal de energia/i), '301_700');
    await user.selectOptions(screen.getByLabelText(/como prefere o primeiro contato/i), 'whatsapp_primeiro');
    await user.click(screen.getByLabelText(/ainda não tenho veículo/i));
    expect(screen.getByLabelText(/marca do veículo/i)).toBeDisabled();
    expect(screen.getByLabelText(/modelo do veículo/i)).toBeDisabled();
    await user.click(screen.getByRole('radio', { name: /até 2 parceiros/i }));
    await user.click(screen.getByLabelText(/autorizo o guia pbev brasil/i));
    await user.click(screen.getByRole('button', { name: /solicitar contato/i }));

    await waitFor(() => expect(submitLead).toHaveBeenCalledTimes(1));
    expect(submitLead).toHaveBeenCalledWith(
      expect.objectContaining({
        interest: 'energia_solar_recarga',
        vehicleBrand: '',
        vehicleModel: '',
        message: expect.stringContaining('ainda não tenho / pretendo comprar'),
      }),
      'interest_page',
      expect.any(String),
    );
    expect(track).toHaveBeenCalledWith('lead_submit', {
      source: 'interest_page',
      interest: 'energia_solar_recarga',
      partners: 'Até 2 parceiros',
    });
  });

  it('requires brand and model together only when one of them is filled', async () => {
    const user = userEvent.setup();
    render(
      <LeadCaptureModal
        isOpen
        selectedCar={null}
        source="interest_page"
        initialInterest="wallbox"
        onClose={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText(/^nome/i), 'Cliente Wallbox');
    await user.type(screen.getByLabelText(/whatsapp/i), '11999999999');
    await user.selectOptions(screen.getByLabelText(/cidade atendida/i), 'Jundiaí');
    await user.selectOptions(screen.getByLabelText(/tipo de imóvel/i), 'condominio_apartamento');
    await user.selectOptions(screen.getByLabelText(/prazo para contratar/i), 'imediato');
    await user.selectOptions(screen.getByLabelText(/necessidade de recarga/i), 'equipamento_instalacao');
    await user.selectOptions(screen.getByLabelText(/como prefere o primeiro contato/i), 'whatsapp_primeiro');
    await user.click(screen.getByRole('radio', { name: /até 2 parceiros/i }));
    await user.click(screen.getByLabelText(/autorizo o guia pbev brasil/i));

    await user.type(screen.getByLabelText(/marca do veículo/i), 'BYD');
    await user.click(screen.getByRole('button', { name: /solicitar contato/i }));
    expect(submitLead).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/modelo do veículo/i), 'Dolphin Mini GS');
    await user.click(screen.getByRole('button', { name: /solicitar contato/i }));

    await waitFor(() => expect(submitLead).toHaveBeenCalledTimes(1));
    expect(submitLead).toHaveBeenCalledWith(
      expect.objectContaining({
        interest: 'wallbox',
        vehicleBrand: 'BYD',
        vehicleModel: 'Dolphin Mini GS',
      }),
      'interest_page',
      expect.any(String),
    );
  });

  it('avisa que falta o DDD antes de enviar e traduz a recusa da API', async () => {
    const user = userEvent.setup();
    vi.mocked(submitLead).mockRejectedValueOnce(new SubmitError('Falha ao enviar lead: 422 {"detail":[]}', 422));
    render(
      <LeadCaptureModal isOpen selectedCar={null} source="interest_page" initialInterest="wallbox" onClose={vi.fn()} />
    );

    await user.type(screen.getByLabelText(/^nome/i), 'Cliente Wallbox');
    await user.type(screen.getByLabelText(/whatsapp/i), '99999-9999');
    await user.selectOptions(screen.getByLabelText(/cidade atendida/i), 'Jundiaí');
    await user.selectOptions(screen.getByLabelText(/tipo de imóvel/i), 'casa_propria');
    await user.selectOptions(screen.getByLabelText(/prazo para contratar/i), '30_dias');
    await user.selectOptions(screen.getByLabelText(/necessidade de recarga/i), 'equipamento_instalacao');
    await user.selectOptions(screen.getByLabelText(/como prefere o primeiro contato/i), 'whatsapp_primeiro');
    await user.click(screen.getByRole('radio', { name: /até 2 parceiros/i }));
    await user.click(screen.getByLabelText(/autorizo o guia pbev brasil/i));
    await user.click(screen.getByRole('button', { name: /solicitar contato/i }));

    expect(submitLead).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/inclua o ddd/i);
    expect(track).toHaveBeenCalledWith('lead_form_validation_error', {
      source: 'interest_page', interest: 'wallbox', field: 'whatsapp',
    });

    await user.clear(screen.getByLabelText(/whatsapp/i));
    await user.type(screen.getByLabelText(/whatsapp/i), '(11) 99999-9999');
    await user.click(screen.getByRole('button', { name: /solicitar contato/i }));
    await waitFor(() => expect(submitLead).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole('alert')).toHaveTextContent(/algum dado não foi aceito/i);
    expect(screen.queryByText(/422/)).not.toBeInTheDocument();
  });
});
