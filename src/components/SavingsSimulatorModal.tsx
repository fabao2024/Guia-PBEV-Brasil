import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Download, TrendingDown, Zap, Info, X, ArrowLeft, ArrowRight, PlugZap } from 'lucide-react';
import { CAR_DB } from '../constants';
import { Car, LeadInterest } from '../types';
import { IPVA_BY_STATE } from '../constants/ipvaByState';
import IpvaEstimate from './IpvaEstimate';
import WhatsAppCta from './WhatsAppCta';
import { useSelectedState } from '../hooks/useSelectedState';
import { SP_IPVA_REVIEWED } from '../utils/ipva';
import { FUEL_PRICES_BY_STATE, FUEL_PRICES_UPDATED, getDefaultFuelPrice } from '../constants/fuelPricesByState';
import { ELECTRICITY_PRICES_BY_STATE, ELECTRICITY_PRICES_UPDATED, getDefaultElectricityPrice } from '../constants/electricityPricesByState';
import { track } from '../utils/analytics';
import { calcTCO, TCOResult, TCOYearBreakdown, FuelType, ETHANOL_FACTOR } from '../utils/tco';
import {
  calcMonthlyCost,
  effectiveCarKmL,
  electricKwhPer100km,
  hasPlugInRange,
  HybridMode,
  MonthlyCostResult,
} from '../utils/hybridCost';

function formatTcoValue(value: number | null): string {
    return value === null ? '—' : Math.round(value).toLocaleString('pt-BR');
}

/** Mesma alíquota exibida na tabela e no PNG; * identifica projeção, nunca isenção confirmada. */
function formatTcoIpvaRate(year: TCOYearBreakdown, comparator = false): string | null {
    const rate = comparator
        ? (year.ipvaComb === null ? null : year.ipvaEstimate.standardRate)
        : year.ipvaEstimate.rate ?? year.ipvaProjection?.rate ?? null;
    return rate === null ? null : `${(rate * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%${!comparator && year.ipvaProjection ? '*' : ''}`;
}

function sumTcoColumn(tco: TCOResult, key: keyof TCOResult['years'][number]): number | null {
    const values = tco.years.map(year => year[key]);
    return values.every((value): value is number => typeof value === 'number')
        ? values.reduce((sum, value) => sum + value, 0) : null;
}

function drawTCOImage(car: Car, tco: TCOResult, selectedState: string, fuelType: FuelType): string {
    const tableTop = 166;
    const rowH = 34;
    const numDataRows = 4; // Energia, Seguro, Manutenção, IPVA
    const tableHeight = rowH + numDataRows * rowH * 2 + rowH; // header + data pairs + savings
    const W = 900, H = tableTop + tableHeight + 264;
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    // Background
    ctx.fillStyle = '#08090e';
    ctx.fillRect(0, 0, W, H);

    // Header bar
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, '#006ce5'); grad.addColorStop(1, '#00b4ff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 6);

    // Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    const fuelLabel = fuelType === 'ethanol' ? 'Etanol' : 'Gasolina';
    const powertrainLabel = (car.powertrain ?? 'BEV') === 'BEV' ? 'EV' : 'Híbrido';
    const scenarioLabel = tco.ipvaProjected ? 'TCO CONDICIONAL' : tco.ipvaIncluded ? 'TCO estimado' : 'TCO PARCIAL';
    const projectionMark = tco.ipvaProjected ? '*' : '';
    ctx.fillText(`${car.brand} ${car.model} — ${scenarioLabel} (${fuelLabel})`, 32, 48, W - 64);
    ctx.fillStyle = '#00b4ff';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`Custo Total de Propriedade vs. combustão equivalente (${car.cat}) · Estado: ${selectedState}`, 32, 70);

    // Summary tiles: custo/km EV | custo/km Comb | economia 4 anos
    ctx.fillStyle = 'rgba(0,180,255,0.08)';
    ctx.roundRect(32, 88, 240, 52, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,180,255,0.5)';
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText(`CUSTO/KM — ${powertrainLabel.toUpperCase()}`, 44, 106);
    ctx.fillStyle = '#00b4ff';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`R$ ${tco.costPerKmEV.toFixed(2).replace('.', ',')}${projectionMark}`, 44, 128);

    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.roundRect(284, 88, 240, 52, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText(`CUSTO/KM — ${fuelLabel.toUpperCase()}`, 296, 106);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(`R$ ${tco.costPerKmComb.toFixed(2).replace('.', ',')}${projectionMark}`, 296, 128);

    ctx.fillStyle = 'rgba(0,180,255,0.12)';
    ctx.roundRect(536, 88, 332, 52, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,180,255,0.6)';
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText('ECONOMIA EM 4 ANOS', 548, 106);
    ctx.fillStyle = '#00b4ff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(`R$ ${tco.totalSavings4y.toLocaleString('pt-BR')}${projectionMark}`, 548, 130);

    // Table setup
    const colW = 140;
    const labelW = 150;
    const cols = ['R$', ...tco.years.map(year => String(year.calendarYear)), 'Total 4a'];

    // Header row
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(32, tableTop, W - 64, rowH);
    cols.forEach((col, i) => {
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.font = 'bold 11px system-ui, sans-serif';
        const x = i === 0 ? 44 : labelW + 32 + (i - 1) * colW + colW / 2;
        if (i === 0) ctx.textAlign = 'left'; else ctx.textAlign = 'center';
        ctx.fillText(col, x, tableTop + 22);
    });
    ctx.textAlign = 'left';

    const rows: { label: string; evKey: keyof typeof tco.years[0]; combKey: keyof typeof tco.years[0] }[] = [
        { label: 'Energia',    evKey: 'energyEV',    combKey: 'energyComb'    },
        { label: 'Seguro',     evKey: 'insuranceEV', combKey: 'insuranceComb' },
        { label: 'Manutenção', evKey: 'maintEV',     combKey: 'maintComb'     },
        { label: 'IPVA',       evKey: 'ipvaEV',      combKey: 'ipvaComb'      },
    ];

    rows.forEach((row, ri) => {
        const yEV   = tableTop + rowH + ri * (rowH * 2);
        const yComb = yEV + rowH;

        ctx.fillStyle = ri % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent';
        ctx.fillRect(32, yEV, W - 64, rowH);
        ctx.fillStyle = '#00b4ff';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.fillText(row.label, 44, yEV + 22);

        ctx.fillStyle = ri % 2 === 0 ? 'rgba(255,255,255,0.015)' : 'transparent';
        ctx.fillRect(32, yComb, W - 64, rowH);

        const totalEV = sumTcoColumn(tco, row.evKey);
        const totalComb = sumTcoColumn(tco, row.combKey);

        [0, 1, 2, 3].forEach(yi => {
            const year = tco.years[yi];
            const isIpva = row.evKey === 'ipvaEV';
            const x = labelW + 32 + yi * colW + colW / 2;
            ctx.textAlign = 'center';
            ctx.fillStyle = '#00b4ff'; ctx.font = '11px system-ui, sans-serif';
            ctx.fillText(formatTcoValue(year[row.evKey] as number | null), x, yEV + (isIpva ? 15 : 22));
            if (isIpva && formatTcoIpvaRate(year) !== null) {
                ctx.font = '9px system-ui, sans-serif';
                ctx.fillText(formatTcoIpvaRate(year)!, x, yEV + 29);
            }
            ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.font = '11px system-ui, sans-serif';
            ctx.fillText(formatTcoValue(year[row.combKey] as number | null), x, yComb + (isIpva ? 15 : 22));
            if (isIpva && formatTcoIpvaRate(year, true) !== null) {
                ctx.font = '9px system-ui, sans-serif';
                ctx.fillText(formatTcoIpvaRate(year, true)!, x, yComb + 29);
            }
        });
        const tx = labelW + 32 + 4 * colW + colW / 2;
        ctx.fillStyle = '#00b4ff'; ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.fillText(`${formatTcoValue(totalEV)}${row.evKey === 'ipvaEV' && totalEV !== null ? projectionMark : ''}`, tx, yEV + 22);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.font = '11px system-ui, sans-serif';
        ctx.fillText(`${formatTcoValue(totalComb)}${row.combKey === 'ipvaComb' && totalComb !== null ? projectionMark : ''}`, tx, yComb + 22);
        ctx.textAlign = 'left';
    });

    // Savings row
    const savingsY = tableTop + rowH + rows.length * rowH * 2;
    ctx.fillStyle = 'rgba(0,180,255,0.08)';
    ctx.fillRect(32, savingsY, W - 64, rowH);
    ctx.strokeStyle = 'rgba(0,180,255,0.2)';
    ctx.strokeRect(32, savingsY, W - 64, rowH);
    ctx.fillStyle = '#00b4ff'; ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText('Economia EV', 44, savingsY + 22);
    tco.years.forEach((y, yi) => {
        ctx.textAlign = 'center';
        const x = labelW + 32 + yi * colW + colW / 2;
        ctx.fillStyle = '#00b4ff'; ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.fillText(`R$${Math.round(y.savingsEV).toLocaleString('pt-BR')}${y.ipvaProjection ? '*' : ''}`, x, savingsY + 22);
    });
    ctx.textAlign = 'center';
    const tx2 = labelW + 32 + 4 * colW + colW / 2;
    ctx.fillStyle = '#00b4ff'; ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`R$${tco.totalSavings4y.toLocaleString('pt-BR')}${projectionMark}`, tx2, savingsY + 22);
    ctx.textAlign = 'left';

    // Footer
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px system-ui, sans-serif';
    const evDeprPct = (tco.evDepreciationRate * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const notes = [
        tco.evDepreciationSource === 'fipe'
            ? `Desvalorização do EV estimada pela Tabela FIPE ref. ${tco.fipeReferenceLabel} (via API Parallelum): ${evDeprPct}%/ano; combustão: 7,0%/ano.`
            : `Desvalorização do EV pela premissa padrão do Guia: ${evDeprPct}%/ano; combustão: 7,0%/ano.`,
        tco.ipvaIncluded ? 'IPVA estimado sobre depreciação, não valor fiscal. Cenário anual de uso particular.' : 'TCO PARCIAL: anos com — excluem IPVA de ambos os veículos; totais, economia e custo/km incluem só exercícios calculáveis.',
        ...(tco.ipvaProjected ? ['* Continuidade do benefício: teto futuro não confirmado. Valores condicionais, não lançamento da Sefaz.', 'Totais, economia e custo/km com * incluem IPVA projetado; desligue a projeção para comparação parcial.'] : []),
        ...(!tco.ipvaIncluded && tco.ipvaScenario ? ['Elegibilidade ou teto anual pendente: sem cálculo nesses exercícios. Não presumimos 4% nem isenção não comprovada.'] : []),
        'Sem benefícios pessoais, restituições municipais, descontos por pagamento ou proporcionalidade por mês de aquisição.',
        'SP: benefício híbrido exige etanol/flex, ≥40 kW elétricos, ≥150 V, recuperação de energia e teto anual.',
        'Calendário dos elegíveis: 2026 0%; 2027 1%; 2028 2%; 2029 3%. Tetos futuros não presumidos.',
        `Fontes SP: Leis 13.296/2008 e 18.065/2024; Portaria SRE 94/2024. Revisão ${SP_IPVA_REVIEWED}.`,
        'guiapbev.cloud/metodologia/ · Outras UFs em revisão. Consulte a Sefaz. Estimativas, não guia de recolhimento.',
    ];
    notes.forEach((note, index) => ctx.fillText(note, 32, savingsY + rowH + 24 + index * 20, W - 64));

    return canvas.toDataURL('image/png');
}

interface SavingsSimulatorModalProps {
    onClose: () => void;
    initialCars?: Car[];
    onLeadRequest?: (interest: LeadInterest) => void;
}

type Tab = 'savings' | 'tco';

export default function SavingsSimulatorModal({ onClose, initialCars = [], onLeadRequest }: SavingsSimulatorModalProps) {
    const { t } = useTranslation();
    const tcoRef = useRef<HTMLDivElement>(null);
    const [isExporting, setIsExporting] = useState(false);
    const [methodologyOpen, setMethodologyOpen] = useState(false);

    // ── Shared state ──────────────────────────────────────────────────────────
    const [selectedState, setSelectedState] = useSelectedState();
    const [tab, setTab] = useState<Tab>('savings');
    // Fase 3 — fluxo guiado em 3 etapas (uso → veículo → resultado).
    // Só experiência: nenhum cálculo muda; os mesmos estados alimentam
    // calcMonthlyCost/calcTCO como antes.
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const overlayRef = useRef<HTMLDivElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);

    const goToStep = useCallback((next: 1 | 2 | 3) => {
        setStep(next);
        track('Simulator Step', { step: next });
        overlayRef.current?.scrollTo({ top: 0 });
    }, []);

    // Foco preso no overlay + retorno de foco ao fechar.
    useEffect(() => {
        const previouslyFocused = document.activeElement as HTMLElement | null;
        dialogRef.current?.focus();
        return () => { previouslyFocused?.focus?.(); };
    }, []);

    const handleOverlayKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === 'Escape') {
            event.stopPropagation();
            onClose();
            return;
        }
        if (event.key !== 'Tab' || !dialogRef.current) return;
        const focusable = Array.from(
            dialogRef.current.querySelectorAll<HTMLElement>(
                'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
        ).filter(el => el.offsetParent !== null || el === document.activeElement);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };
    const [projectIpvaBenefit, setProjectIpvaBenefit] = useState(true);
    const [kms, setKms] = useState<number>(1500);
    const [gasPrice, setGasPrice] = useState<number>(() => getDefaultFuelPrice(selectedState, 'gasoline'));
    const [kwhPrice, setKwhPrice] = useState<number>(() => getDefaultElectricityPrice(selectedState));
    const [dcKwhPrice, setDcKwhPrice] = useState<number>(2.50);
    const [dcPercent, setDcPercent] = useState<number>(20);
    const [selectedCars, setSelectedCars] = useState<(Car | null)[]>(() => {
        // Priority: initialCars (compareList or lastViewed) → CAR_DB[0] in slot 1
        const base = initialCars.length > 0 ? initialCars : [CAR_DB[0] ?? null];
        return [base[0] ?? null, base[1] ?? null, base[2] ?? null];
    });

    // ── Custom consumption overrides — per-car (Option C) ────────────────────
    const [customEvKwh, setCustomEvKwh] = useState<(number | null)[]>([null, null, null]);
    const [customCombKmL, setCustomCombKmL] = useState<(number | null)[]>([null, null, null]);
    const [customOpen, setCustomOpen] = useState<boolean[]>([false, false, false]);

    // ── PHEV usage mode per card (combined default; no charging-habit input) ──
    const [hybridMode, setHybridMode] = useState<HybridMode[]>(['combined', 'combined', 'combined']);

    // ── Tipo de combustível ───────────────────────────────────────────────────
    const [fuelType, setFuelType] = useState<FuelType>('gasoline');

    useEffect(() => { setGasPrice(getDefaultFuelPrice(selectedState, fuelType)); }, [selectedState, fuelType]);
    useEffect(() => { setKwhPrice(getDefaultElectricityPrice(selectedState)); }, [selectedState]);
    useEffect(() => { track('Simulator Used', { state: selectedState }); }, []); // eslint-disable-line react-hooks/exhaustive-deps


    const blendedKwhPrice = (kwhPrice * (1 - dcPercent / 100)) + (dcKwhPrice * (dcPercent / 100));

    const handleCarSelect = (index: number, model: string) => {
        const car = CAR_DB.find(c => c.model === model) || null;
        const next = [...selectedCars]; next[index] = car; setSelectedCars(next);
        setCustomEvKwh(v => { const n = [...v]; n[index] = null; return n; });
        setCustomCombKmL(v => { const n = [...v]; n[index] = null; return n; });
        setCustomOpen(v => { const n = [...v]; n[index] = false; return n; });
        setHybridMode(v => { const n = [...v]; n[index] = 'combined'; return n; });
    };

    const getEfficiency = (car: Car, idx: number) => {
        const custom = customEvKwh[idx];
        if (custom !== null) return custom;
        if (car.cat === 'Urbano') return 12;
        if (car.cat === 'SUV') return 16;
        if (car.cat === 'Luxo') return 21;
        if (car.cat === 'Comercial') return 22;
        return 14;
    };
    // Returns BASE gasoline km/L by category (PBEV/INMETRO reference)
    const getCombustionKmL = (car: Car) => {
        if (car.cat === 'Urbano') return 12.0;
        if (car.cat === 'SUV') return 9.5;
        if (car.cat === 'Luxo') return 8.0;
        if (car.cat === 'Comercial') return 7.5;
        return 11.0;
    };
    // customCombKmL stores the EFFECTIVE value (already ethanol-adjusted when set).
    const effectiveCombKmL = (car: Car, idx: number) => {
        const custom = customCombKmL[idx];
        if (custom !== null) return custom;
        return fuelType === 'ethanol' ? getCombustionKmL(car) / ETHANOL_FACTOR : getCombustionKmL(car);
    };

    // Reset all custom combustion values when fuel type changes
    useEffect(() => { setCustomCombKmL([null, null, null]); }, [fuelType]);

    // Monthly cost per car via hybrid engine (BEV/HEV/PHEV with Inmetro figures).
    const gasolinePrice = getDefaultFuelPrice(selectedState, 'gasoline');
    const monthlyCost = (car: Car | null, idx: number): MonthlyCostResult | null => {
        if (!car) return null;
        return calcMonthlyCost(car, {
            kms,
            blendedKwhPrice,
            fuelPrice: gasPrice,
            gasolinePrice,
            fuelType,
            categoryKwh100: getEfficiency(car, idx),
            categoryCombKmL: getCombustionKmL(car),
            customKwh100: customEvKwh[idx],
            customKmL: customCombKmL[idx],
            mode: hybridMode[idx],
        });
    };

    const savingsArray = selectedCars.map((car, idx) => {
        const m = monthlyCost(car, idx);
        return m ? m.savings * 12 : 0;
    });
    const maxSavings = Math.max(...savingsArray);
    const bestIndex = savingsArray.indexOf(maxSavings);

    const makeSliderStyle = (value: number, min: number, max: number) => ({
        background: `linear-gradient(to right, #00b4ff ${(value - min) / (max - min) * 100}%, rgba(255,255,255,0.2) ${(value - min) / (max - min) * 100}%)`
    });
    const sliderThumbClasses = "hidden md:block w-full h-1.5 rounded-lg appearance-none cursor-pointer touch-pan-y [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(0,180,255,0.5)] [&::-webkit-slider-thumb]:cursor-pointer";
    const stepBtn = "md:hidden w-11 h-11 shrink-0 flex items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white font-bold text-base active:scale-95 transition-all select-none";

    const handleExportTCO = useCallback(() => {
        const cars = selectedCars.filter(Boolean) as Car[];
        if (cars.length === 0) return;
        setIsExporting(true);
        try {
            cars.forEach((car, carI) => {
                const origIdx = selectedCars.indexOf(car);
                const slotIdx = origIdx >= 0 ? origIdx : carI;
                const tco = calcTCO(car, { kms, gasPrice, gasolinePrice, blendedKwhPrice, fuelType, selectedState, projectIpvaBenefit, customEvKwh: customEvKwh[slotIdx], customCombKmL: customCombKmL[slotIdx] });
                const dataUrl = drawTCOImage(car, tco, selectedState, fuelType);
                const link = document.createElement('a');
                link.download = `tco-${car.model.toLowerCase().replace(/\s+/g, '-')}.png`;
                link.href = dataUrl;
                link.click();
            });
            track('TCO Export', { cars: cars.map(c => c.model).join(',') });
        } catch (e) {
            console.error('TCO export failed:', e);
            alert('Não foi possível exportar. Tente novamente.');
        } finally {
            setIsExporting(false);
        }
    }, [selectedCars, kms, gasPrice, gasolinePrice, blendedKwhPrice, fuelType, selectedState, projectIpvaBenefit, customEvKwh, customCombKmL]);

    const fmtNum = (v: number) => Math.round(v).toLocaleString('pt-BR');

    return (
        <div ref={overlayRef} onKeyDown={handleOverlayKeyDown} className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto p-0 sm:p-6">
            <div className="fixed inset-0 bg-black/90 backdrop-blur-md" onClick={onClose} />
            <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={t('simulator.title')} tabIndex={-1} className="bg-pbev-panel-2 w-full sm:max-w-md md:max-w-4xl sm:rounded-[40px] shadow-[0_0_50px_rgba(0,180,255,0.15)] relative z-10 flex flex-col border border-white/5 mx-auto my-0 sm:my-6 outline-none">

                <div className="absolute inset-0 opacity-10 pointer-events-none sm:rounded-[40px]" style={{
                    backgroundImage: 'radial-gradient(#00b4ff 1px, transparent 1px)',
                    backgroundSize: '30px 30px'
                }} />

                <div className="relative z-10 p-5 md:p-8 flex flex-col">

                    {/* Header */}
                    <div className="flex items-start justify-between gap-3 mb-4">
                        <h2 className="text-xl md:text-2xl font-black text-white leading-tight">
                            {t('simulator.title')} <span className="hidden md:inline text-pbev-cyan">{t('simulator.titlePBEV')}</span>
                        </h2>
                        <button onClick={onClose} aria-label={t('simulator.close')} className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white hover:bg-white/10 transition-colors">
                            <X className="w-5 h-5" aria-hidden="true" />
                        </button>
                    </div>

                    {/* Progresso das etapas */}
                    <ol className="mb-5 flex items-center gap-2" aria-label={t('simulator.stepOf', { current: step, total: 3 })}>
                        {([
                            { n: 1 as const, label: t('simulator.step1Title') },
                            { n: 2 as const, label: t('simulator.step2Title') },
                            { n: 3 as const, label: t('simulator.step3Title') },
                        ]).map(({ n, label }, i) => (
                            <React.Fragment key={n}>
                                {i > 0 && <span className={`h-px flex-1 ${step >= n ? 'bg-pbev-cyan/60' : 'bg-white/10'}`} aria-hidden="true" />}
                                <li>
                                    <button
                                        type="button"
                                        disabled={n > step}
                                        onClick={() => goToStep(n)}
                                        aria-current={step === n ? 'step' : undefined}
                                        className={`flex min-h-11 items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition-colors ${step === n ? 'border-pbev-cyan bg-pbev-cyan/10 text-pbev-cyan' : step > n ? 'border-pbev-cyan/40 text-pbev-cyan-soft hover:bg-pbev-cyan/10' : 'border-white/10 text-pbev-faint'}`}
                                    >
                                        <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-black ${step >= n ? 'bg-pbev-cyan text-black' : 'bg-white/10 text-pbev-faint'}`}>{n}</span>
                                        <span className="hidden sm:inline">{label}</span>
                                    </button>
                                </li>
                            </React.Fragment>
                        ))}
                    </ol>

                    <div className="mb-5">
                        <h3 className="font-display text-lg md:text-xl font-bold text-white">
                            {step === 1 ? t('simulator.step1Title') : step === 2 ? t('simulator.step2Title') : t('simulator.step3Title')}
                        </h3>
                        {step !== 3 && (
                            <p className="mt-1 text-sm text-pbev-muted">{step === 1 ? t('simulator.step1Desc') : t('simulator.step2Desc')}</p>
                        )}
                    </div>

                    {/* Tab bar — só no resultado */}
                    {step === 3 && (<>
                    <div className="flex gap-2 mb-6 bg-[#111]/80 rounded-2xl p-1 border border-white/8">
                        <button
                            onClick={() => setTab('savings')}
                            className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${tab === 'savings' ? 'bg-[#00b4ff] text-black shadow-[0_0_12px_rgba(0,180,255,0.4)]' : 'text-[#a0a0a0] hover:text-white'}`}
                        >
                            <Zap className="hidden sm:block w-3.5 h-3.5 shrink-0" />
                            {t('simulator.savingsTab')}
                        </button>
                        <button
                            onClick={() => setTab('tco')}
                            className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${tab === 'tco' ? 'bg-[#00b4ff] text-black shadow-[0_0_12px_rgba(0,180,255,0.4)]' : 'text-[#a0a0a0] hover:text-white'}`}
                        >
                            <TrendingDown className="hidden sm:block w-3.5 h-3.5 shrink-0" />
                            {t('simulator.tcoTab')}
                        </button>
                    </div>

                    {/* ── METHODOLOGY BADGE ROW ──────────────────────────────────────────── */}
                    <div className="flex items-center justify-center gap-1.5 -mt-3 mb-5 flex-wrap">
                        {tab === 'savings' ? (<>
                            <span className="flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full" style={{ color: '#00b4ff', background: 'rgba(0,180,255,0.08)', border: '1px solid rgba(0,180,255,0.2)' }}><Zap className="w-2.5 h-2.5" />Energia</span>
                            <span className="text-xs text-white/18 line-through px-1.5 py-0.5 rounded-full border border-white/6">Seguro</span>
                            <span className="text-xs text-white/18 line-through px-1.5 py-0.5 rounded-full border border-white/6">Manutenção</span>
                        </>) : (<>
                            {['Energia','Seguro','Manutenção','IPVA'].map(label => (
                                <span key={label} className="flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full" style={{ color: '#00b4ff', background: 'rgba(0,180,255,0.08)', border: '1px solid rgba(0,180,255,0.2)' }}>{label}</span>
                            ))}
                        </>)}
                    </div>

                    </>)}

                    {/* ── SHARED SLIDERS ─────────────────────────────────────────────────── */}
                    {step === 1 && (
                    <div className="bg-[#111111]/80 backdrop-blur-md border-[2px] border-white/10 rounded-3xl p-5 md:p-6 mb-8 shadow-[inset_0_0_20px_rgba(255,255,255,0.05),0_0_30px_rgba(0,180,255,0.1)] space-y-6">

                        {/* State selector */}
                        <div>
                            <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                                <span className="text-white text-sm">{t(tab === 'tco' ? 'ipva.title' : 'ipva.selectState')}</span>
                                {tab === 'tco' && <div className="bg-white/10 px-3 py-1 rounded-full border border-white/20 text-white font-mono text-sm whitespace-nowrap">
                                    {t('ipva.byModel')}
                                </div>}
                            </div>
                            <div className="relative">
                                <select aria-label={t('ipva.selectState')} value={selectedState} onChange={e => setSelectedState(e.target.value)} className="w-full appearance-none bg-[#1a1a1a] border border-white/20 text-white text-sm font-bold rounded-xl px-4 py-3 pr-8 focus:outline-none focus:border-[#00b4ff] transition-colors">
                                    {IPVA_BY_STATE.map(s => (
                                        <option key={s.abbr} value={s.abbr} style={{ background: '#1a1a1a' }}>
                                            {s.abbr} — {s.name}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="w-4 h-4 text-[#a0a0a0] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                            {tab === 'tco' && <p className="text-xs text-white/70 mt-2">{t('ipva.reviewed', { date: SP_IPVA_REVIEWED })}</p>}
                            {tab === 'tco' && selectedState === 'SP' && <div className="mt-3 rounded-xl border border-amber-200/20 bg-amber-200/5 p-3">
                                <label className="flex items-start gap-2 text-sm text-amber-100">
                                    <input type="checkbox" checked={projectIpvaBenefit} onChange={event => setProjectIpvaBenefit(event.target.checked)} className="mt-1 accent-amber-200" />
                                    <span>{t('ipva.projectBenefit')}</span>
                                </label>
                                <p className="mt-2 text-xs leading-relaxed text-white/70">{t('ipva.projectionHelp')}</p>
                            </div>}
                        </div>

                        <div>
                            <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                                <span className="text-white text-sm">{t('simulator.monthlyKms')}</span>
                                <div className="flex items-center gap-1.5">
                                    <button className={stepBtn} onClick={() => setKms(k => Math.max(100, k - 100))}>−</button>
                                    <div className="bg-white/10 px-3 py-1 rounded-full border border-white/20 text-white font-mono text-sm whitespace-nowrap">{kms.toLocaleString()} km</div>
                                    <button className={stepBtn} onClick={() => setKms(k => Math.min(10000, k + 100))}>+</button>
                                </div>
                            </div>
                            <input type="range" min="100" max="10000" step="100" value={kms} onChange={e => setKms(Number(e.target.value))} className={sliderThumbClasses} style={makeSliderStyle(kms, 100, 10000)} />
                        </div>

                        <div>
                            <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-white text-sm">{fuelType === 'ethanol' ? t('simulator.ethanolPrice') : t('simulator.gasPrice')}</span>
                                    <div className="flex bg-[#1a1a1a] rounded-lg p-0.5 border border-white/10">
                                        <button onClick={() => setFuelType('gasoline')} className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all ${fuelType === 'gasoline' ? 'bg-[#ff8c52] text-black' : 'text-[#a0a0a0] hover:text-white'}`}>{t('simulator.gasoline')}</button>
                                        <button onClick={() => setFuelType('ethanol')} className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all ${fuelType === 'ethanol' ? 'bg-pbev-orange text-black' : 'text-[#a0a0a0] hover:text-white'}`}>{t('simulator.ethanol')}</button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <button className={stepBtn} onClick={() => setGasPrice(p => Math.max(1, Math.round((p - 0.10) * 100) / 100))}>−</button>
                                    <div className={`px-3 py-1 rounded-full font-mono text-sm transition-colors ${fuelType === 'ethanol' ? 'bg-pbev-orange/10 border border-pbev-orange/40 text-pbev-orange' : 'bg-[#ff8c52]/10 border border-[#ff8c52]/40 text-[#ff8c52]'}`}>R$ {gasPrice.toFixed(2).replace('.', ',')}</div>
                                    <button className={stepBtn} onClick={() => setGasPrice(p => Math.min(10, Math.round((p + 0.10) * 100) / 100))}>+</button>
                                </div>
                            </div>
                            <input type="range" min="1" max="10" step="0.05" value={gasPrice} onChange={e => setGasPrice(Number(e.target.value))} className={sliderThumbClasses} style={makeSliderStyle(gasPrice, 1, 10)} />
                            {(() => {
                                const ref = getDefaultFuelPrice(selectedState, fuelType);
                                const label = fuelType === 'ethanol' ? 'etanol' : 'gasolina';
                                return (
                                    <p className="text-xs text-white/30 mt-1.5">
                                        Média {selectedState}: R$ {ref.toFixed(2).replace('.', ',')} /L ({label}) · ANP {FUEL_PRICES_UPDATED}
                                        {fuelType === 'ethanol' && <span className="text-pbev-orange/80"> · +30% consumo vs. gasolina</span>}
                                    </p>
                                );
                            })()}
                        </div>

                        <div>
                            <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                                <span className="text-white text-sm">{t('simulator.kwhPrice')} /kWh</span>
                                <div className="flex items-center gap-1.5">
                                    <button className={stepBtn} onClick={() => setKwhPrice(p => Math.max(0, Math.round((p - 0.05) * 100) / 100))}>−</button>
                                    <div className="bg-white/10 px-3 py-1 rounded-full border border-white/20 text-white font-mono text-sm whitespace-nowrap">R$ {kwhPrice.toFixed(2).replace('.', ',')}</div>
                                    <button className={stepBtn} onClick={() => setKwhPrice(p => Math.min(10, Math.round((p + 0.05) * 100) / 100))}>+</button>
                                </div>
                            </div>
                            <input type="range" min="0" max="10" step="0.05" value={kwhPrice} onChange={e => setKwhPrice(Number(e.target.value))} className={sliderThumbClasses} style={makeSliderStyle(kwhPrice, 0, 10)} />
                            <p className="text-xs text-white/30 mt-1.5">
                                Média {selectedState}: R$ {ELECTRICITY_PRICES_BY_STATE[selectedState]?.toFixed(2).replace('.', ',') ?? '—'} /kWh (B1 residencial, sem ICMS) · ANEEL {ELECTRICITY_PRICES_UPDATED}
                            </p>
                        </div>

                        <div>
                            <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                                <span className="text-white text-sm">{t('simulator.dcKwhPrice')} /kWh</span>
                                <div className="flex items-center gap-1.5">
                                    <button className={stepBtn} onClick={() => setDcKwhPrice(p => Math.max(0, Math.round((p - 0.05) * 100) / 100))}>−</button>
                                    <div className="bg-white/10 px-3 py-1 rounded-full border border-white/20 text-white font-mono text-sm whitespace-nowrap">R$ {dcKwhPrice.toFixed(2).replace('.', ',')}</div>
                                    <button className={stepBtn} onClick={() => setDcKwhPrice(p => Math.min(10, Math.round((p + 0.05) * 100) / 100))}>+</button>
                                </div>
                            </div>
                            <input type="range" min="0" max="10" step="0.05" value={dcKwhPrice} onChange={e => setDcKwhPrice(Number(e.target.value))} className={sliderThumbClasses} style={makeSliderStyle(dcKwhPrice, 0, 10)} />
                        </div>

                        <div>
                            <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
                                <span className="text-white text-sm">{t('simulator.dcPercent')}</span>
                                <div className="flex items-center gap-1.5">
                                    <button className={stepBtn} onClick={() => setDcPercent(p => Math.max(0, p - 5))}>−</button>
                                    <div className="bg-white/10 px-3 py-1 rounded-full border border-white/20 text-white font-mono text-sm whitespace-nowrap">{dcPercent}%</div>
                                    <button className={stepBtn} onClick={() => setDcPercent(p => Math.min(100, p + 5))}>+</button>
                                </div>
                            </div>
                            <input type="range" min="0" max="100" step="5" value={dcPercent} onChange={e => setDcPercent(Number(e.target.value))} className={sliderThumbClasses} style={makeSliderStyle(dcPercent, 0, 100)} />
                            <p className="text-xs text-[#666666] mt-2 text-right">
                                {t('simulator.blendedRate')}: R$ {blendedKwhPrice.toFixed(2).replace('.', ',')}/kWh
                            </p>
                        </div>


                    </div>

                    )}

                    {/* ── ETAPA 2: seletores de veículo ─────────────────────────────── */}
                    {step === 2 && (
                        <div className="mb-8 space-y-3">
                            {selectedCars.map((car, idx) => (
                                <div key={idx} className={`rounded-3xl border p-4 md:p-5 ${idx === 0 ? 'border-pbev-cyan/40 bg-pbev-cyan/[0.04]' : 'border-white/10 bg-[#111111]'}`}>
                                    <label htmlFor={`simulator-car-${idx}`} className="label-muted block mb-2">
                                        {t('simulator.vehicleSlot', { n: idx + 1 })}{idx > 0 ? ` · ${t('simulator.optionalCompare')}` : ''}
                                    </label>
                                    <div className="relative">
                                        <select
                                            id={`simulator-car-${idx}`}
                                            className="min-h-11 w-full appearance-none bg-[#1a1a1a] border border-white/20 text-white text-sm font-bold rounded-xl px-4 py-3 pr-8 focus:outline-none focus:border-pbev-cyan transition-colors truncate"
                                            value={car?.model || ''}
                                            onChange={e => handleCarSelect(idx, e.target.value)}
                                        >
                                            <option value="">{t('simulator.selectVehicle')}</option>
                                            {CAR_DB.map(c => <option key={c.model} value={c.model}>{c.brand} {c.model}</option>)}
                                        </select>
                                        <ChevronDown className="w-4 h-4 text-pbev-faint absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                                    </div>
                                    {car && (
                                        <p className="mt-2 text-sm text-pbev-muted">
                                            {car.brand} {car.model} · R$ {fmtNum(car.price)}
                                        </p>
                                    )}
                                </div>
                            ))}
                            {!selectedCars.some(Boolean) && (
                                <p role="alert" className="text-sm font-semibold text-pbev-orange">{t('simulator.needVehicle')}</p>
                            )}
                        </div>
                    )}

                    {/* ── TAB: ECONOMIA MENSAL ───────────────────────────────────────────── */}
                    {step === 3 && tab === 'savings' && (
                        <div className="space-y-4">
                            {selectedCars[bestIndex] && maxSavings > 0 && (
                                <section aria-label={t('simulator.bestResult')} className="rounded-3xl border border-pbev-cyan/35 bg-pbev-cyan/[0.06] p-5 text-center">
                                    <p className="label-eyebrow">{t('simulator.bestResult')}</p>
                                    <p className="mt-2 font-display text-4xl md:text-5xl font-bold text-pbev-cyan">
                                        R$ {fmtNum(maxSavings)}<span className="text-base text-pbev-cyan-soft">{t('simulator.perYear')}</span>
                                    </p>
                                    <p className="mt-1 text-sm text-pbev-muted">
                                        {selectedCars[bestIndex]!.brand} {selectedCars[bestIndex]!.model} · R$ {fmtNum(maxSavings / 12)}{t('simulator.perMonth')}
                                    </p>
                                </section>
                            )}
                        <div className="flex flex-col md:flex-row gap-4">
                            {selectedCars.map((car, idx) => {
                                const isBest = car && idx === bestIndex && maxSavings > 0;
                                const m = car ? monthlyCost(car, idx) : null;
                                const evCost = m ? m.total : 0;
                                const gasCost = m ? m.comparatorCost : 0;
                                const monthlySavings = m ? m.savings : 0;
                                const annualSavings = monthlySavings * 12;
                                const costPerKm = kms > 0 ? evCost / kms : 0;
                                const efficiency = m?.kwh100Used ?? 0;
                                const combustionKmL = m?.kmLUsed ?? (car ? effectiveCombKmL(car, idx) : 0);
                                const comparatorKmL = m?.comparatorKmL ?? combustionKmL;
                                const maxCost = Math.max(gasCost, 1000);
                                const evHeight = car ? `${(evCost / maxCost) * 100}%` : '5%';
                                const gasHeight = car ? `${(gasCost / maxCost) * 100}%` : '5%';

                                return (
                                    <div key={idx} className={`relative w-full md:w-1/3 flex flex-col items-center bg-[#111111] rounded-3xl p-4 md:p-5 overflow-hidden ${isBest ? 'border-[2px] border-[#00b4ff] shadow-[0_0_20px_rgba(0,180,255,0.3)]' : 'border border-white/10'}`}>
                                        {isBest && (
                                            <div className="absolute top-3 right-3 bg-[#00b4ff] text-black text-[10px] font-black tracking-widest uppercase rounded-full px-3 py-1.5 shadow-lg z-20">
                                                {t('simulator.bestSavings')}
                                            </div>
                                        )}
                                        <div className={`w-full relative z-30 mb-4 ${isBest ? 'mt-9' : ''}`}>
                                            <div className="relative">
                                                <select className="w-full appearance-none bg-[#1a1a1a] border border-white/20 text-white text-sm font-bold rounded-xl px-4 py-3 pr-8 focus:outline-none focus:border-[#00b4ff] transition-colors truncate" value={car?.model || ""} onChange={e => handleCarSelect(idx, e.target.value)}>
                                                    <option value="">{t('simulator.selectVehicle')}</option>
                                                    {CAR_DB.map(c => <option key={c.model} value={c.model}>{c.brand} {c.model}</option>)}
                                                </select>
                                                <ChevronDown className="w-4 h-4 text-[#a0a0a0] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            </div>
                                        </div>
                                        {!car ? (
                                            <div className="flex-1 flex flex-col items-center justify-center opacity-50 text-center space-y-2 py-10 w-full mb-auto z-10">
                                                <div className="w-12 h-12 rounded-full border border-dashed border-white/30 flex items-center justify-center">
                                                    <span className="text-white/50 text-xl">+</span>
                                                </div>
                                                <p className="text-sm text-white">{t('simulator.selectAVehicle')}</p>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="text-center mb-4 z-10">
                                                    <p className="text-sm text-white mb-1">{t('simulator.save')}</p>
                                                    <p className="text-2xl md:text-3xl font-black text-[#00b4ff]">
                                                        R$ {annualSavings.toLocaleString('pt-BR')}<span className="text-xs text-[#00b4ff]/80">{t('simulator.perYear')}</span>
                                                    </p>
                                                </div>
                                                <div className="flex items-end justify-center gap-6 h-36 w-full mb-4 relative z-10" role="img" aria-label={`${t('simulator.energyCost')} R$ ${fmtNum(evCost)} · ${t('simulator.fuelCost')} R$ ${fmtNum(gasCost)}`}>
                                                    <div className="absolute inset-x-0 bottom-7 border-b border-white/10 z-0" aria-hidden="true" />
                                                    <div className="w-12 md:w-14 relative z-10 flex flex-col items-center justify-end h-full gap-1.5">
                                                        <span className="text-xs font-black text-pbev-cyan">R$ {fmtNum(evCost)}</span>
                                                        <div className="w-full bg-gradient-to-t from-pbev-cyan/20 to-pbev-cyan rounded-t-md transition-all duration-500" style={{ height: evHeight, minHeight: '8%' }} />
                                                        <span className="text-[11px] font-semibold text-pbev-muted text-center leading-tight">{t('simulator.energyCost')}</span>
                                                    </div>
                                                    <div className="w-12 md:w-14 relative z-10 flex flex-col items-center justify-end h-full gap-1.5">
                                                        <span className="text-xs font-black text-pbev-orange">R$ {fmtNum(gasCost)}</span>
                                                        <div className="w-full bg-gradient-to-t from-pbev-orange/15 to-pbev-orange/80 rounded-t-md transition-all duration-500" style={{ height: gasHeight, minHeight: '8%' }} />
                                                        <span className="text-[11px] font-semibold text-pbev-muted text-center leading-tight">{t('simulator.fuelCost')}</span>
                                                    </div>
                                                </div>
                                                {car && hasPlugInRange(car) && (
                                                    <div className="w-full mb-3 z-10">
                                                        <div className="flex gap-1.5 justify-center">
                                                            {(['combined', 'electric', 'fuel'] as HybridMode[]).map(md => (
                                                                <button
                                                                    key={md}
                                                                    onClick={() => setHybridMode(v => { const n = [...v]; n[idx] = md; return n; })}
                                                                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition-colors ${hybridMode[idx] === md ? 'bg-[#00b4ff]/15 border-[#00b4ff]/50 text-[#00b4ff]' : 'border-white/15 text-white/40 hover:text-white/70'}`}
                                                                >
                                                                    {md === 'combined' ? t('simulator.modeCombined') : md === 'electric' ? t('simulator.modeElectric') : t('simulator.modeFuel')}
                                                                </button>
                                                            ))}
                                                        </div>
                                                        {m && hybridMode[idx] === 'combined' && m.electricKm > 0 && m.fuelKm > 0 && (
                                                            <>
                                                                <p className="text-center text-[11px] text-white/50 mt-1.5">
                                                                    ⚡ R$ {m.costElectric.toLocaleString('pt-BR')} <span className="text-white/25">+</span> ⛽ R$ {m.costFuel.toLocaleString('pt-BR')}
                                                                </p>
                                                                <p className="text-center text-[9px] text-white/25 mt-0.5">
                                                                    {car.combinedRangeKm
                                                                        ? `${((m.electricKm / kms) * 100).toFixed(0)}% elétrico · premissa do carro: ${car.electricRangeKm} de ${car.combinedRangeKm.toLocaleString('pt-BR')} km`
                                                                        : 'premissas do carro incompletas: utilização plena da autonomia elétrica'}
                                                                </p>
                                                            </>
                                                        )}
                                                    </div>
                                                )}
                                                <div className="text-center w-full mt-auto z-10 pb-2">
                                                    <div className="flex gap-2 mb-3">
                                                        <div className="flex-1 rounded-xl px-2 py-2" style={{ background: 'rgba(0,180,255,0.07)', border: '1px solid rgba(0,180,255,0.18)' }}>
                                                            <p className="text-[9px] uppercase tracking-widest text-[#00b4ff]/60 mb-0.5">{m && m.kwh100Used != null ? `EV · ${efficiency.toFixed(1)} kWh/100km` : `Híbrido · ${combustionKmL.toFixed(1)} km/L`}</p>
                                                            <p className="text-sm font-black text-[#00b4ff]">R$ {costPerKm.toFixed(2).replace('.', ',')}/km</p>
                                                        </div>
                                                        <div className="flex-1 bg-white/4 rounded-xl px-2 py-2">
                                                            <p className="text-[10px] uppercase tracking-widest text-white/30 mb-0.5">{fuelType === 'ethanol' ? 'Etanol' : 'Comb.'} · {comparatorKmL.toFixed(1)} km/L</p>
                                                            <p className="text-sm font-black text-white/60">R$ {(gasCost / kms).toFixed(2).replace('.', ',')}/km</p>
                                                        </div>
                                                    </div>

                                                    {/* ⚙ Mini consumo personalizado por card */}
                                                    {(() => {
                                                        const catEvKwh = (() => {
                                                            if (car.cat === 'Urbano') return 12;
                                                            if (car.cat === 'SUV') return 16;
                                                            if (car.cat === 'Luxo') return 21;
                                                            if (car.cat === 'Comercial') return 22;
                                                            return 14;
                                                        })();
                                                        const catCombKmLGas = getCombustionKmL(car);
                                                        const effectiveDefaultCombKmL = fuelType === 'ethanol'
                                                            ? Math.round((catCombKmLGas / ETHANOL_FACTOR) * 10) / 10
                                                            : catCombKmLGas;
                                                        // Defaults: dado oficial do carro (Inmetro) antes da média da categoria
                                                        const officialEvKwh = electricKwhPer100km(car) ?? catEvKwh;
                                                        const officialCombKmL = effectiveCarKmL(car, fuelType) ?? effectiveDefaultCombKmL;
                                                        const evVal = customEvKwh[idx] ?? officialEvKwh;
                                                        const combVal = customCombKmL[idx] ?? officialCombKmL;
                                                        const hasCustom = customEvKwh[idx] !== null || customCombKmL[idx] !== null;
                                                        return (
                                                            <div className="mt-3 pt-3 border-t border-white/8">
                                                                <button
                                                                    onClick={() => setCustomOpen(v => { const n = [...v]; n[idx] = !n[idx]; return n; })}
                                                                    className="flex items-center justify-between w-full text-[10px] text-white/30 hover:text-white/55 transition-colors"
                                                                >
                                                                    <span className="flex items-center gap-1.5">
                                                                        ⚙ Personalizar consumo
                                                                        {hasCustom && <span className="w-1.5 h-1.5 rounded-full bg-[#00b4ff]" />}
                                                                    </span>
                                                                    <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${customOpen[idx] ? 'rotate-180' : ''}`} />
                                                                </button>
                                                                {customOpen[idx] && (
                                                                    <div className="mt-3 space-y-3">
                                                                        {/* EV */}
                                                                        <div>
                                                                            <div className="flex justify-between items-center mb-1.5">
                                                                                <span className="text-white/50 text-[10px]">EV <span className="text-white/25">kWh/100km</span></span>
                                                                                <div className="flex items-center gap-1">
                                                                                    <button className={stepBtn} onClick={() => setCustomEvKwh(v => { const n=[...v]; n[idx]=Math.max(5,Math.round(((n[idx]??officialEvKwh)-0.5)*10)/10); return n; })}>−</button>
                                                                                    <div className="bg-[#00b4ff]/10 px-2 py-0.5 rounded-full border border-[#00b4ff]/25 text-[#00b4ff] font-mono text-[11px] flex items-center gap-1">
                                                                                        {evVal.toFixed(1)}
                                                                                        {customEvKwh[idx] !== null && <button onClick={() => setCustomEvKwh(v => { const n=[...v]; n[idx]=null; return n; })} className="text-white/30 hover:text-white/60" title="Resetar">↺</button>}
                                                                                    </div>
                                                                                    <button className={stepBtn} onClick={() => setCustomEvKwh(v => { const n=[...v]; n[idx]=Math.min(40,Math.round(((n[idx]??officialEvKwh)+0.5)*10)/10); return n; })}>+</button>
                                                                                </div>
                                                                            </div>
                                                                            <input type="range" min="5" max="40" step="0.5" value={evVal} onChange={e => setCustomEvKwh(v => { const n=[...v]; n[idx]=Number(e.target.value); return n; })} className={sliderThumbClasses} style={makeSliderStyle(evVal, 5, 40)} />
                                                                            <p className="text-[9px] text-white/20 mt-1">PBEV/INMETRO · {electricKwhPer100km(car) != null ? `oficial do carro: ${officialEvKwh.toFixed(1)} kWh/100km` : `categ. ${car.cat}: ${catEvKwh} kWh/100km`}</p>
                                                                        </div>
                                                                        {/* Combustão */}
                                                                        <div>
                                                                            <div className="flex justify-between items-center mb-1.5">
                                                                                <span className="text-white/50 text-[10px]">{(car.powertrain ?? 'BEV') === 'BEV' ? 'Combustão (comparação)' : 'Este carro, a combustão'} <span className="text-white/25">km/L · {fuelType === 'ethanol' ? 'etanol' : 'gasolina'}</span></span>
                                                                                <div className="flex items-center gap-1">
                                                                                    <button className={stepBtn} onClick={() => setCustomCombKmL(v => { const n=[...v]; n[idx]=Math.max(2,Math.round(((n[idx]??officialCombKmL)-0.5)*10)/10); return n; })}>−</button>
                                                                                    <div className={`px-2 py-0.5 rounded-full font-mono text-[11px] flex items-center gap-1 transition-colors ${fuelType === 'ethanol' ? 'bg-pbev-orange/10 border border-pbev-orange/25 text-pbev-orange' : 'bg-[#ff8c52]/10 border border-[#ff8c52]/25 text-[#ff8c52]'}`}>
                                                                                        {combVal.toFixed(1)}
                                                                                        {customCombKmL[idx] !== null && <button onClick={() => setCustomCombKmL(v => { const n=[...v]; n[idx]=null; return n; })} className="text-white/30 hover:text-white/60" title="Resetar">↺</button>}
                                                                                    </div>
                                                                                    <button className={stepBtn} onClick={() => setCustomCombKmL(v => { const n=[...v]; n[idx]=Math.min(25,Math.round(((n[idx]??officialCombKmL)+0.5)*10)/10); return n; })}>+</button>
                                                                                </div>
                                                                            </div>
                                                                            <input type="range" min="2" max="25" step="0.5" value={combVal} onChange={e => setCustomCombKmL(v => { const n=[...v]; n[idx]=Number(e.target.value); return n; })} className={sliderThumbClasses} style={makeSliderStyle(combVal, 2, 25)} />
                                                                            <p className="text-[9px] text-white/20 mt-1">PBEV/INMETRO · {effectiveCarKmL(car, fuelType) != null ? `oficial do carro: ${officialCombKmL.toFixed(1)} km/L` : `categ. ${car.cat}: ${catCombKmLGas} km/L (gas)`}{effectiveCarKmL(car, fuelType) == null && fuelType === 'ethanol' ? ` · ${effectiveDefaultCombKmL.toFixed(1)} km/L (etanol)` : ''}</p>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })()}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                        </div>
                    )}

                    {/* ── TAB: TCO 5 ANOS ───────────────────────────────────────────────── */}
                    {step === 3 && tab === 'tco' && (
                        <div ref={tcoRef} className="flex flex-col gap-6">
                            {selectedCars.map((car, idx) => {
                                if (!car) return (
                                    <div key={idx} className="flex flex-col items-center justify-center bg-[#111] rounded-3xl p-6 border border-white/10 opacity-40">
                                        <div className="w-full relative z-30 mb-4">
                                            <div className="relative">
                                                <select className="w-full appearance-none bg-[#1a1a1a] border border-white/20 text-white text-sm font-bold rounded-xl px-4 py-3 pr-8 focus:outline-none focus:border-[#00b4ff] transition-colors" value="" onChange={e => handleCarSelect(idx, e.target.value)}>
                                                    <option value="">{t('simulator.selectVehicle')}</option>
                                                    {CAR_DB.map(c => <option key={c.model} value={c.model}>{c.brand} {c.model}</option>)}
                                                </select>
                                                <ChevronDown className="w-4 h-4 text-[#a0a0a0] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            </div>
                                        </div>
                                    </div>
                                );

                                const tco: TCOResult = calcTCO(car, { kms, gasPrice, gasolinePrice, blendedKwhPrice, fuelType, selectedState, projectIpvaBenefit, customEvKwh: customEvKwh[idx], customCombKmL: customCombKmL[idx] });
                                const projectionMark = tco.ipvaProjected ? '*' : '';
                                const isBest = idx === bestIndex && tco.ipvaIncluded && !tco.ipvaScenario;

                                const ROW_LABELS = [
                                    t('simulator.energyRow'),
                                    t('simulator.insuranceRow'),
                                    t('simulator.maintRow'),
                                    t('simulator.ipvaRow'),
                                    t('simulator.totalRow'),
                                ];

                                return (
                                    <div key={idx} className={`bg-[#111] rounded-3xl overflow-hidden border ${isBest ? 'border-[#00b4ff] shadow-[0_0_20px_rgba(0,180,255,0.2)]' : 'border-white/10'}`}>

                                        {/* Car selector */}
                                        <div className="px-5 pt-5 pb-3">
                                            <div className="relative">
                                                <select className="w-full appearance-none bg-[#1a1a1a] border border-white/20 text-white text-sm font-bold rounded-xl px-4 py-3 pr-8 focus:outline-none focus:border-[#00b4ff] transition-colors" value={car.model} onChange={e => handleCarSelect(idx, e.target.value)}>
                                                    {CAR_DB.map(c => <option key={c.model} value={c.model}>{c.brand} {c.model}</option>)}
                                                </select>
                                                <ChevronDown className="w-4 h-4 text-[#a0a0a0] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            </div>
                                        </div>

                                        {/* TCO summary tiles — row 1: operating costs */}
                                        <div className="px-5 pb-4 space-y-2 text-sm text-amber-200" role="note">
                                            <p>{t(tco.ipvaIncluded ? 'ipva.tcoBasis' : 'ipva.tcoPartial')}</p>
                                            {tco.ipvaProjected && <>
                                                <p className="font-bold">{t('ipva.projectionTitle')}</p>
                                                <p>{t('ipva.projectionDisclaimer')}</p>
                                                <p>{t('ipva.projectionTotals')}</p>
                                            </>}
                                            {!tco.ipvaIncluded && tco.ipvaScenario && <p>{t('ipva.tcoScenario')}</p>}
                                            <IpvaEstimate car={car} state={selectedState} />
                                        </div>
                                        <div className="px-5 pb-2 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                            <div className="bg-white/4 rounded-xl px-3 py-2.5 text-center">
                                                <p className="text-[10px] uppercase tracking-widest text-white/30 mb-0.5">{t('details.estimatedPrice')} <span className="text-white/15">R$</span></p>
                                                <p className="text-sm font-black text-white">{fmtNum(car.price)}</p>
                                            </div>
                                            <div className="rounded-xl px-3 py-2.5 text-center" style={{ background: 'rgba(0,180,255,0.07)', border: '1px solid rgba(0,180,255,0.18)' }}>
                                                <p className="text-[10px] uppercase tracking-widest mb-0.5" style={{ color: 'rgba(0,180,255,0.6)' }}>{t('simulator.totalEV4y')}</p>
                                                <p className="text-sm font-black" style={{ color: '#00b4ff' }}>{fmtNum(tco.totalEV4y)}{projectionMark}</p>
                                            </div>
                                            <div className="bg-white/4 rounded-xl px-3 py-2.5 text-center">
                                                <p className="text-[10px] uppercase tracking-widest text-white/30 mb-0.5">{t('simulator.totalComb4y')}</p>
                                                <p className="text-sm font-black text-white/60">{fmtNum(tco.totalComb4y)}{projectionMark}</p>
                                            </div>
                                            <div className="rounded-xl px-3 py-2.5 text-center" style={{ background: 'rgba(0,180,255,0.07)', border: '1px solid rgba(0,180,255,0.2)' }}>
                                                <p className="text-[10px] uppercase tracking-widest mb-0.5 text-pbev-orange/80">{t('simulator.totalSavings4y')}</p>
                                                <p className="text-sm font-black text-[#00b4ff]">{fmtNum(tco.totalSavings4y)}{projectionMark}</p>
                                            </div>
                                        </div>

                                        {/* TCO summary tiles — row 2: resale & net position */}
                                        <div className="px-5 pb-4">
                                            <div className="rounded-xl border border-white/6 bg-white/2 px-3 py-2.5">
                                                <p className="text-[10px] uppercase tracking-widest text-white/25 mb-2 flex items-center gap-1.5">
                                                    {t('simulator.resaleTitle')}
                                                    <span className="text-white/20 cursor-help" title={tco.evDepreciationSource === 'fipe'
                                                        ? t('simulator.resaleTooltipFipe', { rate: (tco.evDepreciationRate * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), reference: tco.fipeReferenceLabel })
                                                        : t('simulator.resaleTooltip')}>ⓘ</span>
                                                </p>
                                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                                    <div className="rounded-lg px-3 py-2 text-center" style={{ background: 'rgba(0,180,255,0.06)', border: '1px solid rgba(0,180,255,0.14)' }}>
                                                        <p className="text-[10px] uppercase tracking-widest mb-0.5" style={{ color: 'rgba(0,180,255,0.5)' }}>{t('simulator.residualValueEV')}</p>
                                                        <p className="text-sm font-black" style={{ color: '#00b4ff' }}>{fmtNum(tco.residualValueEV)}</p>
                                                    </div>
                                                    <div className="bg-white/4 rounded-lg px-3 py-2 text-center">
                                                        <p className="text-[10px] uppercase tracking-widest text-white/25 mb-0.5">{t('simulator.residualValueComb')}</p>
                                                        <p className="text-sm font-black text-white/50">{fmtNum(tco.residualValueComb)}</p>
                                                    </div>
                                                    <div className="col-span-2 sm:col-span-1 rounded-lg px-3 py-2 text-center" style={
                                                        tco.netAdvantageEV > 0
                                                            ? { background: 'rgba(0,180,255,0.08)', border: '1px solid rgba(0,180,255,0.22)' }
                                                            : tco.netAdvantageEV < -5000
                                                            ? { background: 'rgba(255,80,80,0.07)', border: '1px solid rgba(255,80,80,0.2)' }
                                                            : { background: 'rgba(255,180,0,0.07)', border: '1px solid rgba(255,180,0,0.2)' }
                                                    }>
                                                        <p className="text-[10px] uppercase tracking-widest mb-0.5" style={
                                                            tco.netAdvantageEV > 0 ? { color: 'rgba(0,180,255,0.6)' }
                                                            : tco.netAdvantageEV < -5000 ? { color: 'rgba(255,100,100,0.7)' }
                                                            : { color: 'rgba(255,200,0,0.7)' }
                                                        }>{t('simulator.netAdvantageEV')}</p>
                                                        <p className="text-sm font-black" style={
                                                            tco.netAdvantageEV > 0 ? { color: '#00b4ff' }
                                                            : tco.netAdvantageEV < -5000 ? { color: '#ff6464' }
                                                            : { color: '#ffb800' }
                                                        }>
                                                            {tco.netAdvantageEV >= 0 ? '+' : ''}{fmtNum(tco.netAdvantageEV)}{projectionMark}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* 4-year table */}
                                        <div className="overflow-x-auto px-5 pb-5">
                                            <table className="w-full text-xs min-w-[480px]">
                                                <caption className="pb-3 text-left text-xs text-amber-200">{t(tco.ipvaProjected ? 'ipva.projectionTable' : 'ipva.annualRates')}</caption>
                                                <thead>
                                                    <tr>
                                                        <th className="text-left text-[10px] uppercase tracking-widest text-white/25 py-2 pr-3 font-medium w-28">· R$</th>
                                                        {tco.years.map(y => (
                                                            <th key={y.year} className="text-center text-[10px] uppercase tracking-widest text-white/40 py-2 px-2 font-medium">
                                                                {y.calendarYear}
                                                            </th>
                                                        ))}
                                                        <th className="text-center text-[10px] uppercase tracking-widest text-white/40 py-2 px-2 font-bold">{t('simulator.total5y')}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {([
                                                        { label: ROW_LABELS[0], evKey: 'energyEV',    combKey: 'energyComb'    },
                                                        { label: ROW_LABELS[1], evKey: 'insuranceEV', combKey: 'insuranceComb' },
                                                        { label: ROW_LABELS[2], evKey: 'maintEV',     combKey: 'maintComb'     },
                                                        { label: ROW_LABELS[3], evKey: 'ipvaEV',      combKey: 'ipvaComb'      },
                                                    ] as { label: string; evKey: keyof typeof tco.years[0]; combKey: keyof typeof tco.years[0] }[]).map(row => (
                                                        <React.Fragment key={row.label}>
                                                            {/* EV row */}
                                                            <tr className="border-t border-white/5">
                                                                <td className="py-1 pr-3 w-28">
                                                                    <div className="text-[#00b4ff] font-bold text-xs">{row.label}</div>
                                                                    <div className="text-[10px] text-[#00b4ff]/50 mt-0.5">{(car.powertrain ?? 'BEV') === 'BEV' ? 'EV' : 'Híbrido'}</div>
                                                                </td>
                                                                {tco.years.map(y => (
                                                                    <td key={y.year} className="text-center py-1 px-2 text-[#00b4ff] font-medium">
                                                                        {formatTcoValue(y[row.evKey] as number | null)}
                                                                        {row.evKey === 'ipvaEV' && formatTcoIpvaRate(y) !== null && <span className={`mt-0.5 block text-[10px] ${y.ipvaProjection ? 'text-amber-200' : 'text-white/60'}`} title={t(y.ipvaProjection ? 'ipva.projectedRate' : 'ipva.annualRates')}>{formatTcoIpvaRate(y)}</span>}
                                                                    </td>
                                                                ))}
                                                                <td className="text-center py-1 px-2 text-[#00b4ff] font-bold">
                                                                    {formatTcoValue(sumTcoColumn(tco, row.evKey))}
                                                                    {row.evKey === 'ipvaEV' && sumTcoColumn(tco, row.evKey) !== null && projectionMark}
                                                                </td>
                                                            </tr>
                                                            {/* Combustion row */}
                                                            <tr>
                                                                <td className="py-1 pr-3">
                                                                    <div className="text-[10px] text-white/25">Comb.</div>
                                                                </td>
                                                                {tco.years.map(y => (
                                                                    <td key={y.year} className="text-center py-1 px-2 text-white/35 font-medium">
                                                                        {formatTcoValue(y[row.combKey] as number | null)}
                                                                        {row.combKey === 'ipvaComb' && formatTcoIpvaRate(y, true) !== null && <span className="mt-0.5 block text-[10px] text-white/60">{formatTcoIpvaRate(y, true)}</span>}
                                                                    </td>
                                                                ))}
                                                                <td className="text-center py-1 px-2 text-white/35">
                                                                    {formatTcoValue(sumTcoColumn(tco, row.combKey))}
                                                                    {row.combKey === 'ipvaComb' && sumTcoColumn(tco, row.combKey) !== null && projectionMark}
                                                                </td>
                                                            </tr>
                                                        </React.Fragment>
                                                    ))}

                                                    {/* Total row */}
                                                    <tr className="border-t-2 border-white/15">
                                                        <td className="py-2 pr-3 font-black text-xs uppercase tracking-wider text-white">{ROW_LABELS[4]}</td>
                                                        {tco.years.map(y => (
                                                            <td key={y.year} className="text-center py-2 px-2">
                                                                <div className="text-[#00b4ff] font-black">{fmtNum(y.totalEV)}{y.ipvaProjection ? '*' : ''}</div>
                                                                <div className="text-white/35 text-xs">{fmtNum(y.totalComb)}{y.ipvaProjection ? '*' : ''}</div>
                                                            </td>
                                                        ))}
                                                        <td className="text-center py-2 px-2">
                                                            <div className="text-[#00b4ff] font-black">{fmtNum(tco.totalEV4y)}{projectionMark}</div>
                                                            <div className="text-white/35 text-xs">{fmtNum(tco.totalComb4y)}{projectionMark}</div>
                                                        </td>
                                                    </tr>

                                                    {/* Savings row */}
                                                    <tr className="border-t border-[#00b4ff]/20 bg-[#00b4ff]/5">
                                                        <td className="py-2 pr-3 font-black text-xs uppercase tracking-wider text-[#00b4ff]">{t('simulator.savingsRow')}</td>
                                                        {tco.years.map(y => (
                                                            <td key={y.year} className="text-center py-2 px-2 font-black text-[#00b4ff]">{fmtNum(y.savingsEV)}{y.ipvaProjection ? '*' : ''}</td>
                                                        ))}
                                                        <td className="text-center py-2 px-2 font-black text-[#00b4ff] text-sm">{fmtNum(tco.totalSavings4y)}{projectionMark}</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>

                                        {/* Legend */}
                                        <div className="px-5 pb-4 flex gap-4 text-xs">
                                            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#00b4ff]" />{car.brand} {car.model} (EV)</span>
                                            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-white/30" />{t('simulator.combustionEquiv')} {car.cat}</span>
                                        </div>

                                        {/* Notes */}
                                        <div className="px-5 pb-4 space-y-1">
                                            <p className="text-xs text-white/25">{tco.evDepreciationSource === 'fipe'
                                                ? t('simulator.deprNoteFipe', { rate: (tco.evDepreciationRate * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), reference: tco.fipeReferenceLabel })
                                                : t('simulator.deprNote')}</p>
                                            <p className="text-xs text-white/25">{t('simulator.insNote')}</p>
                                            <p className="text-xs text-white/25">{t('simulator.maintNote')}</p>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Export button */}
                            <button
                                onClick={handleExportTCO}
                                disabled={isExporting}
                                className="w-full py-3.5 rounded-2xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-all hover:brightness-110 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                                style={{ background: 'rgba(0,180,255,0.08)', border: '1px solid rgba(0,180,255,0.25)', color: '#00b4ff' }}
                            >
                                <Download className={`w-4 h-4 ${isExporting ? 'animate-bounce' : ''}`} />
                                {isExporting ? 'Gerando imagem...' : t('simulator.exportBtn')}
                            </button>

                        </div>
                    )}

                    {step === 3 && (
                        <section aria-label={t('simulator.nextStepsTitle')} className="mt-6 rounded-2xl border border-pbev-cyan/25 bg-pbev-cyan/[0.06] p-4 md:p-5">
                            <h3 className="text-lg font-black text-white">{t('simulator.nextStepsTitle')}</h3>
                            <p className="mt-1 text-sm text-pbev-muted">{t('simulator.nextStepsDesc')}</p>
                            {onLeadRequest && selectedState === 'SP' && (
                                <>
                                    <p className="mt-3 text-xs font-black uppercase tracking-[0.18em] text-pbev-cyan">Piloto com revisão humana</p>
                                    <p className="mt-1 text-sm text-white/55">Planeje sua recarga residencial em SP: peça uma avaliação para wallbox, energia solar ou limpeza de placas. Seus dados só seguem ao parceiro após qualificação e consentimento.</p>
                                    <div className="mt-4 flex flex-col sm:flex-row gap-2">
                                        <button onClick={() => onLeadRequest('wallbox')} className="min-h-11 rounded-xl bg-pbev-cyan px-4 py-3 text-sm font-black text-black">Avaliar wallbox</button>
                                        <button onClick={() => onLeadRequest('energia_solar_recarga')} className="min-h-11 rounded-xl border border-pbev-cyan/35 px-4 py-3 text-sm font-black text-pbev-cyan-soft">Avaliar energia solar</button>
                                        <button onClick={() => onLeadRequest('limpeza_sistema_solar')} className="min-h-11 rounded-xl border border-pbev-cyan/35 px-4 py-3 text-sm font-black text-pbev-cyan-soft">Avaliar limpeza de placas</button>
                                    </div>
                                </>
                            )}
                            <div className="mt-3 flex flex-col sm:flex-row gap-2">
                                <WhatsAppCta
                                    placement="simulator_result"
                                    className="min-h-11 flex-1 border border-pbev-green/40 bg-pbev-green/10 px-4 py-3 text-sm text-pbev-green hover:bg-pbev-green/20"
                                >
                                    {t('simulator.whatsappCta')}
                                </WhatsAppCta>
                                <a href="/acessorios" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-sm font-black text-white hover:border-pbev-cyan/50 hover:bg-pbev-cyan/5">
                                    <PlugZap className="h-4 w-4 text-pbev-cyan" aria-hidden="true" />
                                    {t('simulator.accessoriesCta')}
                                </a>
                            </div>
                        </section>
                    )}

                    {/* ── COLLAPSIBLE METHODOLOGY NOTE ───────────────────────────────────── */}
                    {step === 3 && (
                    <div className="mt-6 rounded-2xl border border-white/8 overflow-hidden">
                        <button
                            onClick={() => setMethodologyOpen(o => !o)}
                            className="w-full flex items-center justify-between px-4 py-3 text-white/35 hover:text-white/60 transition-colors"
                        >
                            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                                <Info className="w-3.5 h-3.5" />
                                Como este cálculo funciona
                            </span>
                            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${methodologyOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {methodologyOpen && (
                            <div className="px-4 pb-4 space-y-4 text-xs leading-relaxed border-t border-white/6">

                                {/* ⚠ Aviso de consumo personalizado ativo */}
                                {(() => {
                                    const active = selectedCars
                                        .map((car, idx) => ({ car, idx, evKwh: customEvKwh[idx], combKmL: customCombKmL[idx] }))
                                        .filter(({ car, evKwh, combKmL }) => car && (evKwh !== null || combKmL !== null));
                                    if (active.length === 0) return null;
                                    const totalActive = selectedCars.filter(Boolean).length;
                                    return (
                                        <div className="mt-3 rounded-xl p-3 space-y-2" style={{ background: 'rgba(0,180,255,0.06)', border: '1px solid rgba(0,180,255,0.18)' }}>
                                            <p className="text-[10px] font-bold text-[#00b4ff]/70 uppercase tracking-wider">⚠ Consumo personalizado ativo</p>
                                            {active.map(({ car, idx, evKwh, combKmL }) => (
                                                <p key={idx} className="text-[10px] text-white/50">
                                                    <span className="text-white/70 font-semibold">{car!.brand} {car!.model}</span>
                                                    {evKwh !== null && <span> · EV: <span className="text-[#00b4ff]">{evKwh.toFixed(1)} kWh/100km</span></span>}
                                                    {combKmL !== null && <span> · Comb.: <span className={'text-pbev-orange'}>{combKmL.toFixed(1)} km/L</span></span>}
                                                </p>
                                            ))}
                                            {active.length < totalActive && (
                                                <p className="text-[9px] text-white/25">Os demais veículos usam o consumo oficial do carro (Inmetro) ou o padrão da categoria.</p>
                                            )}
                                        </div>
                                    );
                                })()}

                                {tab === 'savings' ? (<>
                                    <div className="pt-3">
                                        <p className="font-bold text-white/60 mb-2">Aba Economia Mensal — o que está incluído</p>
                                        <div className="space-y-1.5">
                                            <p className="flex gap-2"><span className="text-[#00b4ff]">✓</span><span className="text-white/50"><strong className="text-white/70">Energia/Combustível:</strong> base do cálculo. EV = (km ÷ 100) × kWh/100km × taxa mista; Combustão = (km ÷ km/L) × preço/L. PHEV combinado = fração elétrica α (autonomia elétrica ÷ combinada do carro) no custo elétrico + resto no km/L oficial; HEV = só combustão. kWh/100km e km/L são os oficiais do carro (Inmetro) quando existem.</span></p>
                                            <p className="flex gap-2"><span className="text-white/25">○</span><span className="text-white/35">Tributos sobre o veículo não entram no número "Economize R$" — consulte a aba TCO.</span></p>
                                            <p className="flex gap-2"><span className="text-white/20">✗</span><span className="text-white/30 line-through">Seguro, Manutenção, Depreciação</span><span className="text-white/30 no-underline ml-1">→ veja a aba TCO 4 Anos.</span></p>
                                        </div>
                                    </div>
                                    {(() => {
                                        const refFuel = getDefaultFuelPrice(selectedState, fuelType);
                                        const refElec = ELECTRICITY_PRICES_BY_STATE[selectedState];
                                        const fuelAdjusted = Math.abs(gasPrice - refFuel) > 0.01;
                                        const elecAdjusted = refElec !== undefined && Math.abs(kwhPrice - refElec) > 0.01;
                                        return (
                                            <div className="bg-white/3 rounded-xl p-3 space-y-2">
                                                <p className="text-white/40 text-xs font-semibold uppercase tracking-wider">Preços de referência · {selectedState}</p>
                                                <p className="text-white/25 text-xs">
                                                    <span className="text-white/40 font-semibold">{fuelType === 'ethanol' ? 'Etanol' : 'Gasolina'}:</span>{' '}
                                                    R$ {refFuel.toFixed(2).replace('.', ',')} /L · ANP {FUEL_PRICES_UPDATED}
                                                    {fuelType === 'ethanol' && <span className="text-pbev-orange/80"> · +30% consumo vs. gasolina</span>}
                                                    {fuelAdjusted && (
                                                        <span className="ml-1.5 text-[#f5c842]">⚠ usando R$ {gasPrice.toFixed(2).replace('.', ',')} /L (ajustado)</span>
                                                    )}
                                                </p>
                                                <p className="text-white/25 text-xs">
                                                    <span className="text-white/40 font-semibold">Energia residencial:</span>{' '}
                                                    R$ {refElec?.toFixed(2).replace('.', ',') ?? '—'} /kWh (B1 residencial, sem ICMS) · ANEEL {ELECTRICITY_PRICES_UPDATED}
                                                    {elecAdjusted && (
                                                        <span className="ml-1.5 text-[#f5c842]">⚠ usando R$ {kwhPrice.toFixed(2).replace('.', ',')} /kWh (ajustado)</span>
                                                    )}
                                                </p>
                                            </div>
                                        );
                                    })()}
                                    <div className="bg-white/3 rounded-xl p-3 space-y-2">
                                        <p className="text-white/40 text-xs font-semibold uppercase tracking-wider">Consumos médios estimados por categoria de veículo (fonte PBEV/INMETRO)</p>
                                        <p className="text-white/25 text-xs"><span className="text-white/40 font-semibold">Combustão:</span> categ. Urbano 12 km/L · categ. Compacto/Sedan 11 km/L · categ. SUV 9,5 km/L · categ. Luxo 8 km/L · categ. Comercial 7,5 km/L. Etanol: +30% consumo volumétrico (÷1,30).</p>
                                        <p className="text-white/25 text-xs"><span className="text-white/40 font-semibold">EV:</span> categ. Urbano 12 kWh/100km · categ. Compacto/Sedan 14 kWh/100km · categ. SUV 16 kWh/100km · categ. Luxo 21 kWh/100km · categ. Comercial 22 kWh/100km.</p>
                                    </div>
                                </>) : (<>
                                    <div className="pt-3">
                                        <p className="font-bold text-white/60 mb-2">Aba TCO 4 Anos — o que está incluído</p>
                                        <div className="space-y-1.5">
                                            <p className="flex gap-2"><span className="text-[#00b4ff]">✓</span><span className="text-white/50"><strong className="text-white/70">Energia:</strong> mesmo cálculo da aba mensal, anualizado (×12).</span></p>
                                            <p className="flex gap-2"><span className="text-[#00b4ff]">✓</span><span className="text-white/50"><strong className="text-white/70">Seguro:</strong> 3,3% a.a. (EV) · 2,5% a.a. (combustão), sobre o valor depreciado de cada ano.</span></p>
                                            <p className="flex gap-2"><span className="text-[#00b4ff]">✓</span><span className="text-white/50"><strong className="text-white/70">Manutenção:</strong> proporcional ao km — revisão a cada 20.000 km (EV), 15.000 km (PHEV, custo de revisão combustão) e 10.000 km (combustão e HEV), sem troca de óleo para EV. Custo por revisão estimado pela categoria do veículo (ex.: Urbano EV ~R$ 600, SUV EV ~R$ 1.200, Luxo EV ~R$ 2.800), baseado em planos oficiais BYD e dados de mercado 2025. Valores aproximados — variam por marca, concessionária e região.</span></p>
                                            <p className="text-white/70">{t('ipva.tcoBasis')} {t('ipva.projectionHelp')} {t('ipva.projectionDisclaimer')} {t('ipva.projectionTotals')} {t('ipva.tcoScenario')} {t('ipva.tcoPartial')}</p>
                                            <p className="flex gap-2"><span className="text-[#00b4ff]">✓</span><span className="text-white/50"><strong className="text-white/70">Depreciação:</strong> EV 9,5% a.a. · Combustão 7,0% a.a. (linear, base para seguro e IPVA).</span></p>
                                        </div>
                                    </div>
                                    {(() => {
                                        const refFuel = getDefaultFuelPrice(selectedState, fuelType);
                                        const refElec = ELECTRICITY_PRICES_BY_STATE[selectedState];
                                        const fuelAdjusted = Math.abs(gasPrice - refFuel) > 0.01;
                                        const elecAdjusted = refElec !== undefined && Math.abs(kwhPrice - refElec) > 0.01;
                                        return (
                                            <div className="bg-white/3 rounded-xl p-3 space-y-2">
                                                <p className="text-white/40 text-xs font-semibold uppercase tracking-wider">Preços de referência · {selectedState}</p>
                                                <p className="text-white/25 text-xs">
                                                    <span className="text-white/40 font-semibold">{fuelType === 'ethanol' ? 'Etanol' : 'Gasolina'}:</span>{' '}
                                                    R$ {refFuel.toFixed(2).replace('.', ',')} /L · ANP {FUEL_PRICES_UPDATED}
                                                    {fuelType === 'ethanol' && <span className="text-pbev-orange/80"> · +30% consumo vs. gasolina</span>}
                                                    {fuelAdjusted && (
                                                        <span className="ml-1.5 text-[#f5c842]">⚠ usando R$ {gasPrice.toFixed(2).replace('.', ',')} /L (ajustado)</span>
                                                    )}
                                                </p>
                                                <p className="text-white/25 text-xs">
                                                    <span className="text-white/40 font-semibold">Energia residencial:</span>{' '}
                                                    R$ {refElec?.toFixed(2).replace('.', ',') ?? '—'} /kWh (B1 residencial, sem ICMS) · ANEEL {ELECTRICITY_PRICES_UPDATED}
                                                    {elecAdjusted && (
                                                        <span className="ml-1.5 text-[#f5c842]">⚠ usando R$ {kwhPrice.toFixed(2).replace('.', ',')} /kWh (ajustado)</span>
                                                    )}
                                                </p>
                                            </div>
                                        );
                                    })()}
                                    <div className="bg-white/3 rounded-xl p-3 space-y-2">
                                        <p className="text-white/40 text-xs font-semibold uppercase tracking-wider">Consumos médios estimados por categoria de veículo (fonte PBEV/INMETRO)</p>
                                        <p className="text-white/25 text-xs"><span className="text-white/40 font-semibold">Combustão:</span> categ. Urbano 12 km/L · categ. Compacto/Sedan 11 km/L · categ. SUV 9,5 km/L · categ. Luxo 8 km/L · categ. Comercial 7,5 km/L. Etanol: +30% consumo volumétrico (÷1,30).</p>
                                        <p className="text-white/25 text-xs"><span className="text-white/40 font-semibold">EV:</span> categ. Urbano 12 kWh/100km · categ. Compacto/Sedan 14 kWh/100km · categ. SUV 16 kWh/100km · categ. Luxo 21 kWh/100km · categ. Comercial 22 kWh/100km.</p>
                                    </div>
                                </>)}
                            </div>
                        )}
                    </div>
                    )}

                    {/* Navegação entre etapas */}
                    <div className="sticky bottom-0 z-20 -mx-5 mt-6 flex items-center gap-2 border-t border-white/10 bg-pbev-panel-2/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:-mx-8 md:px-8">
                        {step > 1 ? (
                            <button type="button" onClick={() => goToStep((step - 1) as 1 | 2)} className="flex min-h-11 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-black text-white hover:bg-white/10">
                                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('simulator.back')}
                            </button>
                        ) : (
                            <span className="text-xs font-semibold text-pbev-faint">{t('simulator.stepOf', { current: step, total: 3 })}</span>
                        )}
                        {step === 3 && selectedCars[bestIndex] && maxSavings > 0 && (
                            <span className="min-w-0 flex-1 whitespace-nowrap text-center text-xs sm:text-sm font-black text-pbev-cyan">
                                R$ {fmtNum(maxSavings)}{t('simulator.perYear')}
                            </span>
                        )}
                        {step < 3 ? (
                            <button
                                type="button"
                                disabled={step === 2 && !selectedCars.some(Boolean)}
                                onClick={() => goToStep((step + 1) as 2 | 3)}
                                className="ml-auto flex min-h-11 items-center gap-1.5 rounded-xl bg-pbev-cyan px-5 text-sm font-black text-black shadow-[0_0_18px_rgba(0,180,255,0.3)] hover:bg-pbev-cyan-strong disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {step === 2 ? t('simulator.seeResult') : t('simulator.next')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </button>
                        ) : (
                            <button type="button" onClick={() => goToStep(1)} className="ml-auto flex min-h-11 items-center rounded-xl border border-pbev-cyan/40 px-4 text-sm font-black text-pbev-cyan-soft hover:bg-pbev-cyan/10">
                                {t('simulator.editUsage')}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
