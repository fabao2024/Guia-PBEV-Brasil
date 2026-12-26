import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Send, ShieldCheck, X, Zap } from 'lucide-react';
import { Car, LeadFormData, LeadInterest } from '../types';
import { track } from '../utils/analytics';
import { hasAreaCode, NAME_MESSAGE, PHONE_MESSAGE, submitErrorMessage } from '../utils/contactForm';
import { submitLead } from '../utils/leads';
import WhatsAppCta from './WhatsAppCta';

interface LeadCaptureModalProps {
  isOpen: boolean;
  selectedCar: Car | null;
  source: string;
  initialInterest?: LeadInterest;
  onClose: () => void;
}

// Cada opção tem o próprio texto de consentimento; a versão enviada registra a escolha.
const PARTNER_CHOICES = [
  {
    version: 'pilot-v4-ate-2-2026-12-26',
    label: 'Até 2 parceiros',
    hint: 'Você recebe até dois contatos e compara os orçamentos.',
    sharing: 'compartilhá-los com até dois parceiros indicados pela plataforma que atendam à minha região e ao serviço solicitado, para que eu compare orçamentos',
  },
  {
    version: 'pilot-v4-exclusivo-2026-12-26',
    label: 'Só 1 parceiro',
    hint: 'Contato exclusivo: apenas um parceiro recebe seus dados.',
    sharing: 'compartilhá-los com um parceiro indicado pela plataforma que atenda à minha região e ao serviço solicitado',
  },
] as const;
const PILOT_CITIES = [
  "Santa Bárbara d'Oeste", 'Americana', 'Nova Odessa', 'Sumaré', 'Piracicaba', 'Hortolândia',
  'Limeira', 'Paulínia', 'Iracemápolis', 'Monte Mor', 'Cordeirópolis', 'Rio das Pedras',
  'Campinas', 'Cosmópolis', 'Artur Nogueira', 'Capivari', 'Jundiaí', 'São Paulo', 'Itupeva',
  'Várzea Paulista', 'Campo Limpo Paulista',
];
const INTEREST_OPTIONS: { value: LeadInterest; label: string }[] = [
  { value: '', label: 'Selecione o serviço' },
  { value: 'wallbox', label: 'Wallbox e instalação de recarga' },
  { value: 'energia_solar_recarga', label: 'Energia solar para recarga' },
  { value: 'limpeza_sistema_solar', label: 'Limpeza de placas solares' },
];

const INITIAL_FORM: LeadFormData = {
  name: '',
  whatsapp: '',
  city: '',
  state: 'SP',
  customerType: 'pf',
  budget: '',
  interest: '',
  vehicleModel: '',
  vehicleBrand: '',
  qualificationData: {
    qualification_version: 'pilot-q2-2026-08-14',
    property_situation: '',
    timeline: '',
    service_detail: '',
    preferred_contact: '',
  },
  consentAccepted: false,
  consentTextVersion: '',
  message: '',
};

export default function LeadCaptureModal({ isOpen, selectedCar, source, initialInterest = '', onClose }: LeadCaptureModalProps) {
  const [form, setForm] = useState<LeadFormData>(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [leadId, setLeadId] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [noVehicleYet, setNoVehicleYet] = useState(false);
  const formStartedRef = useRef(false);
  const validationReportedRef = useRef(false);
  const idempotencyKeyRef = useRef<string | null>(null);

  const vehicleLabel = selectedCar ? `${selectedCar.brand} ${selectedCar.model}` : '';

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setSubmitted(false);
    setSubmitting(false);
    setLeadId(null);
    setSubmitError(null);
    setValidationError(null);
    setNoVehicleYet(false);
    formStartedRef.current = false;
    validationReportedRef.current = false;
    idempotencyKeyRef.current = crypto.randomUUID();
    setForm({
      ...INITIAL_FORM,
      interest: initialInterest,
      vehicleBrand: selectedCar?.brand || '',
      vehicleModel: selectedCar?.model || '',
      qualificationData: { ...INITIAL_FORM.qualificationData },
    });
  }, [isOpen, selectedCar, initialInterest]);

  const hydratedForm = useMemo<LeadFormData>(() => ({
    ...form,
    vehicleBrand: noVehicleYet ? '' : (form.vehicleBrand || '').trim(),
    vehicleModel: noVehicleYet ? '' : (form.vehicleModel || '').trim(),
    message: noVehicleYet
      ? ['[Veículo: ainda não tenho / pretendo comprar]', form.message.trim()].filter(Boolean).join(' ')
      : form.message,
  }), [form, noVehicleYet]);

  const partnerChoice = PARTNER_CHOICES.find(choice => choice.version === form.consentTextVersion);

  if (!isOpen) return null;

  const markFormStarted = () => {
    if (formStartedRef.current) return;
    formStartedRef.current = true;
    track('lead_form_start', { source, interest: hydratedForm.interest });
  };

  const updateField = <K extends keyof LeadFormData>(field: K, value: LeadFormData[K]) => {
    markFormStarted();
    validationReportedRef.current = false;
    setForm(prev => ({ ...prev, [field]: value }));
  };

  // Trocar a opção troca o texto autorizado, então a autorização volta a ficar em aberto.
  const choosePartners = (version: LeadFormData['consentTextVersion']) => {
    markFormStarted();
    validationReportedRef.current = false;
    setForm(prev => ({ ...prev, consentTextVersion: version, consentAccepted: false }));
  };

  const updateQualification = (field: string, value: string) => {
    markFormStarted();
    validationReportedRef.current = false;
    setForm(prev => ({
      ...prev,
      qualificationData: { ...prev.qualificationData, [field]: value },
    }));
  };

  const updateInterest = (interest: LeadInterest) => {
    markFormStarted();
    validationReportedRef.current = false;
    setForm(prev => ({
      ...prev,
      interest,
      qualificationData: { ...prev.qualificationData, service_detail: '' },
    }));
  };

  const rejectField = (field: string, message: string) => {
    setValidationError(message);
    track('lead_form_validation_error', { source, interest: hydratedForm.interest, field });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    // O navegador confere campo vazio; aqui fica o que ele deixa passar e a API recusa.
    if (hydratedForm.name.trim().length < 2) return rejectField('name', NAME_MESSAGE);
    if (!hasAreaCode(hydratedForm.whatsapp)) return rejectField('whatsapp', PHONE_MESSAGE);

    setSubmitting(true);
    setValidationError(null);
    track('lead_submit_attempt', {
      source,
      interest: hydratedForm.interest,
      customer_type: hydratedForm.customerType,
    });

    try {
      const result = await submitLead(hydratedForm, source, idempotencyKeyRef.current ?? undefined);
      setLeadId(result.lead_id);
      setSubmitted(true);
      track('lead_submit', {
        source,
        interest: hydratedForm.interest,
        partners: partnerChoice?.label ?? '',
      });
    } catch (error) {
      setSubmitError(submitErrorMessage(error));
      track('lead_error', {
        source,
        interest: hydratedForm.interest,
        reason: 'api_error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleInvalid = (event: React.InvalidEvent<HTMLFormElement>) => {
    setValidationError('Preencha todos os campos obrigatórios e marque a autorização antes de enviar.');
    if (validationReportedRef.current) return;
    validationReportedRef.current = true;
    const field = (event.target as HTMLInputElement | HTMLSelectElement).name || 'unknown';
    track('lead_form_validation_error', {
      source,
      interest: hydratedForm.interest,
      field,
    });
  };

  const inputClass = 'rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-normal text-white placeholder:text-white/35 focus:ring-2 focus:ring-[#00b4ff] focus:border-[#00b4ff]/60 outline-none transition';

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 md:p-4" role="dialog" aria-modal="true" aria-labelledby="lead-form-title">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[94vh] overflow-y-auto rounded-3xl border border-[#00b4ff]/20 bg-[#08090e] shadow-[0_0_80px_rgba(0,180,255,0.18)]">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,rgba(0,180,255,0.22),transparent_45%)]" />
        <div className="relative border-b border-white/10 p-6 text-white">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition" aria-label="Fechar">
            <X className="w-5 h-5" />
          </button>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-[#00b4ff] mb-2">Piloto Guia PBEV Brasil</p>
          <h2 id="lead-form-title" className="text-2xl md:text-3xl font-black leading-tight">Solicitar energia solar, wallbox ou limpeza de placas</h2>
          <p className="mt-2 text-sm text-white/65">
            O Guia qualifica sua solicitação e, após revisão humana, pode encaminhá-la a parceiros compatíveis com a região e o serviço. Você escolhe se quer um ou até dois contatos.
          </p>
          <p className="mt-2 text-xs font-semibold text-[#37f29b]">
            Cada parceiro selecionado receberá serviço, veículo (se informado), cidade, perfil, imóvel, prazo e preferência de contato antes de falar com você.
          </p>
          <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-[#37f29b]/20 bg-[#37f29b]/5 p-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-white/60">Prefere conversar antes de preencher? A equipe atende manualmente.</p>
            <WhatsAppCta
              placement="interest"
              className="border border-[#37f29b]/40 bg-[#37f29b]/10 px-3 py-2 text-xs text-[#8affc7] hover:bg-[#37f29b]/20 whitespace-nowrap"
            >
              Falar com a Guia antes de preencher
            </WhatsAppCta>
          </div>
          {vehicleLabel && <p className="mt-2 text-sm text-white/65">Veículo de interesse: <strong className="text-white">{vehicleLabel}</strong></p>}
        </div>

        <form onSubmit={handleSubmit} onInvalid={handleInvalid} className="relative p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-white">
          <label className="flex flex-col gap-1 text-sm font-bold text-white/80">
            Nome
            <input required name="name" value={form.name} onChange={e => updateField('name', e.target.value)} className={inputClass} placeholder="Seu nome" autoComplete="name" />
          </label>

          <label className="flex flex-col gap-1 text-sm font-bold text-white/80">
            WhatsApp
            <input required name="whatsapp" value={form.whatsapp} onChange={e => updateField('whatsapp', e.target.value)} className={inputClass} placeholder="(11) 99999-9999" inputMode="tel" autoComplete="tel" />
          </label>

          <label className="flex flex-col gap-1 text-sm font-bold text-white/80">
            Cidade atendida
            <select required name="city" value={form.city} onChange={e => updateField('city', e.target.value)} className={`${inputClass} bg-[#08090e]`}>
              <option value="" disabled>Selecione a cidade</option>
              {PILOT_CITIES.map(city => <option key={city} value={city}>{city}/SP</option>)}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm font-bold text-white/80">
            Perfil
            <select required name="customerType" value={form.customerType} onChange={e => updateField('customerType', e.target.value as 'pf' | 'pj')} className={`${inputClass} bg-[#08090e]`}>
              <option value="pf">Pessoa física</option>
              <option value="pj">Empresa / condomínio</option>
            </select>
          </label>

          <label className="md:col-span-2 flex flex-col gap-1 text-sm font-bold text-white/80">
            Serviço desejado
            <select required name="interest" value={form.interest} onChange={e => updateInterest(e.target.value as LeadInterest)} className={`${inputClass} bg-[#08090e]`}>
              {INTEREST_OPTIONS.map(option => <option key={option.value || 'empty'} value={option.value} disabled={option.value === ''}>{option.label}</option>)}
            </select>
          </label>

          {(form.interest === 'wallbox' || form.interest === 'energia_solar_recarga') && (
            <>
              <label className="flex flex-col gap-1 text-sm font-bold text-white/80">
                Marca do veículo (opcional)
                <input required={!noVehicleYet && Boolean((form.vehicleModel || '').trim())} disabled={noVehicleYet} name="vehicleBrand" value={form.vehicleBrand} onChange={e => updateField('vehicleBrand', e.target.value)} className={inputClass} placeholder="Ex: BYD" autoComplete="off" />
              </label>

              <label className="flex flex-col gap-1 text-sm font-bold text-white/80">
                Modelo do veículo (opcional)
                <input required={!noVehicleYet && Boolean((form.vehicleBrand || '').trim())} disabled={noVehicleYet} name="vehicleModel" value={form.vehicleModel} onChange={e => updateField('vehicleModel', e.target.value)} className={inputClass} placeholder="Ex: Dolphin Mini GS" autoComplete="off" />
              </label>

              <label className="md:col-span-2 flex items-center gap-3 text-sm font-semibold text-white/80">
                <input type="checkbox" name="noVehicleYet" checked={noVehicleYet} onChange={e => { markFormStarted(); setNoVehicleYet(e.target.checked); if (e.target.checked) setForm(prev => ({ ...prev, vehicleBrand: '', vehicleModel: '' })); }} className="h-4 w-4 accent-[#00b4ff]" />
                Ainda não tenho veículo / pretendo comprar
              </label>
            </>
          )}

          <label className="flex flex-col gap-1 text-sm font-bold text-white/80">
            Tipo de imóvel
            <select required name="property_situation" value={form.qualificationData.property_situation} onChange={e => updateQualification('property_situation', e.target.value)} className={`${inputClass} bg-[#08090e]`}>
              <option value="" disabled>Selecione</option>
              <option value="casa_propria">Casa própria</option>
              <option value="condominio_apartamento">Condomínio / apartamento</option>
              <option value="imovel_alugado">Imóvel alugado</option>
              <option value="empresa">Empresa</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm font-bold text-white/80">
            Prazo para contratar
            <select required name="timeline" value={form.qualificationData.timeline} onChange={e => updateQualification('timeline', e.target.value)} className={`${inputClass} bg-[#08090e]`}>
              <option value="" disabled>Selecione</option>
              <option value="imediato">Imediato</option>
              <option value="30_dias">Em até 30 dias</option>
              <option value="90_dias">Em até 90 dias</option>
              <option value="pesquisa">Apenas pesquisando</option>
            </select>
          </label>

          {form.interest === 'wallbox' && (
            <label className="md:col-span-2 flex flex-col gap-1 text-sm font-bold text-white/80">
              Necessidade de recarga
              <select required name="service_detail" value={form.qualificationData.service_detail} onChange={e => updateQualification('service_detail', e.target.value)} className={`${inputClass} bg-[#08090e]`}>
                <option value="" disabled>Selecione</option>
                <option value="equipamento_instalacao">Preciso do equipamento e da instalação</option>
                <option value="somente_instalacao">Já tenho equipamento e preciso instalar</option>
                <option value="avaliacao_tecnica">Quero avaliação técnica</option>
              </select>
            </label>
          )}

          {form.interest === 'energia_solar_recarga' && (
            <label className="md:col-span-2 flex flex-col gap-1 text-sm font-bold text-white/80">
              Conta mensal de energia
              <select required name="service_detail" value={form.qualificationData.service_detail} onChange={e => updateQualification('service_detail', e.target.value)} className={`${inputClass} bg-[#08090e]`}>
                <option value="" disabled>Selecione</option>
                <option value="ate_300">Até R$ 300</option>
                <option value="301_700">R$ 301 a R$ 700</option>
                <option value="701_1500">R$ 701 a R$ 1.500</option>
                <option value="acima_1500">Acima de R$ 1.500</option>
              </select>
            </label>
          )}

          {form.interest === 'limpeza_sistema_solar' && (
            <label className="md:col-span-2 flex flex-col gap-1 text-sm font-bold text-white/80">
              Quantidade aproximada de placas
              <select required name="service_detail" value={form.qualificationData.service_detail} onChange={e => updateQualification('service_detail', e.target.value)} className={`${inputClass} bg-[#08090e]`}>
                <option value="" disabled>Selecione</option>
                <option value="ate_20_placas">Até 20 placas</option>
                <option value="21_50_placas">21 a 50 placas</option>
                <option value="51_100_placas">51 a 100 placas</option>
                <option value="acima_100_placas">Acima de 100 placas</option>
                <option value="nao_sei_quantidade">Não sei informar</option>
              </select>
            </label>
          )}

          <label className="md:col-span-2 flex flex-col gap-1 text-sm font-bold text-white/80">
            Como prefere o primeiro contato?
            <select required name="preferred_contact" aria-describedby="preferred-contact-help" value={form.qualificationData.preferred_contact} onChange={e => updateQualification('preferred_contact', e.target.value)} className={`${inputClass} bg-[#08090e]`}>
              <option value="" disabled>Selecione</option>
              <option value="whatsapp_primeiro">Mensagem no WhatsApp primeiro</option>
              <option value="ligacao_manha">Ligação pela manhã</option>
              <option value="ligacao_tarde">Ligação à tarde</option>
              <option value="ligacao_noite">Ligação à noite</option>
            </select>
            <span id="preferred-contact-help" className="text-xs font-normal text-white/45">
              Essa preferência acompanha a oportunidade para evitar contato no canal ou horário errado.
            </span>
          </label>

          <label className="md:col-span-2 flex flex-col gap-1 text-sm font-bold text-white/80">
            Contexto adicional
            <textarea value={form.message} onChange={e => updateField('message', e.target.value)} className={`${inputClass} min-h-20`} placeholder="Ex: garagem coberta, rede trifásica, rodo 60 km por dia" />
          </label>

          <fieldset className="md:col-span-2">
            <legend className="mb-2 text-sm font-bold text-white/80">Quantos parceiros podem falar com você?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {PARTNER_CHOICES.map(choice => (
                <label key={choice.version} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition ${form.consentTextVersion === choice.version ? 'border-[#00b4ff] bg-[#00b4ff]/10' : 'border-white/10 bg-white/5 hover:border-white/25'}`}>
                  <input required type="radio" name="partnerChoice" value={choice.version} checked={form.consentTextVersion === choice.version} onChange={() => choosePartners(choice.version)} className="mt-1 h-4 w-4 accent-[#00b4ff]" />
                  <span><strong className="block text-white">{choice.label}</strong><span className="text-white/60">{choice.hint}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          {partnerChoice && <label className="md:col-span-2 flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm font-semibold text-white/80">
            <input required name="consentAccepted" type="checkbox" checked={form.consentAccepted} onChange={e => updateField('consentAccepted', e.target.checked)} className="mt-1 h-4 w-4 accent-[#00b4ff]" />
            <span>
              Autorizo o Guia PBEV Brasil a utilizar os dados informados para qualificar esta solicitação e, após análise, {partnerChoice.sharing}. Li a{' '}
              <a href={`${import.meta.env.BASE_URL}privacy.html`} target="_blank" rel="noopener noreferrer" className="text-[#00b4ff] underline">Política de Privacidade</a>{' '}
              e entendo que o envio não garante proposta, preço ou contratação.
            </span>
          </label>}

          {validationError && (
            <div role="alert" className="md:col-span-2 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm font-semibold text-amber-100">
              {validationError}
            </div>
          )}

          <div className="md:col-span-2 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between pt-2">
            <p className="text-xs text-white/45 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Revisão humana antes do encaminhamento. Não compartilhamos o lead automaticamente.
            </p>
            <button disabled={submitting || submitted} type="submit" className="bg-[#00b4ff] hover:bg-[#33c9ff] disabled:opacity-60 disabled:cursor-wait text-black font-black px-6 py-3 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(0,180,255,0.25)] transition active:scale-[0.98]">
              {submitting ? 'Enviando...' : submitted ? 'Solicitação enviada' : 'Solicitar contato'} <Send className="w-4 h-4" />
            </button>
          </div>

          {submitted && (
            <div className="md:col-span-2 bg-emerald-400/10 border border-emerald-400/20 text-emerald-200 rounded-xl p-3 text-sm font-semibold flex items-center gap-2">
              <Zap className="w-4 h-4" /> Solicitação #{leadId} recebida e aguarda revisão humana.
            </div>
          )}

          {submitError && !submitted && (
            <div role="alert" className="md:col-span-2 bg-amber-400/10 border border-amber-400/20 text-amber-100 rounded-xl p-3 text-sm font-semibold flex items-center gap-2">
              <Zap className="w-4 h-4" /> {submitError} Seus dados não foram armazenados neste dispositivo.
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
