import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SavingsSimulatorModal from '../SavingsSimulatorModal';
import Sidebar from '../Sidebar';
import { CAR_DB } from '../../constants';
import { ALL_POWERTRAINS, DEFAULT_MIN_RANGE } from '../../types';
import '../../i18n';

describe('SavingsSimulatorModal guided steps (Fase 3)', () => {
  it('advances usage -> vehicle -> result and back, with progress and final CTAs', async () => {
    localStorage.setItem('selectedState', 'SP');
    const user = userEvent.setup();
    render(
      <SavingsSimulatorModal onClose={vi.fn()} initialCars={[CAR_DB[0]]} onLeadRequest={vi.fn()} />,
    );

    // Etapa 1: uso hoje (defaults já preenchidos, sem travar)
    expect(screen.getByRole('heading', { name: 'Seu uso hoje' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /seu uso hoje/i })).toHaveAttribute('aria-current', 'step');
    await user.click(screen.getByRole('button', { name: /continuar/i }));

    // Etapa 2: seletores existentes
    expect(screen.getByRole('heading', { name: 'O elétrico que você quer' })).toBeInTheDocument();
    expect(screen.getByLabelText(/veículo 1/i)).toHaveValue(CAR_DB[0].model);
    await user.click(screen.getByRole('button', { name: /ver resultado/i }));

    // Etapa 3: resultado com economia em destaque + CTA de monetização
    expect(screen.getByRole('heading', { name: 'Resultado' })).toBeInTheDocument();
    expect(screen.getByText(/maior economia estimada/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /avaliar wallbox/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /continuar no whatsapp/i })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/'),
    );
    expect(screen.getByRole('link', { name: /ver acessórios/i })).toHaveAttribute('href', '/acessorios');

    // Voltar retorna à etapa 2 sem perder a seleção
    await user.click(screen.getByRole('button', { name: /voltar/i }));
    expect(screen.getByRole('heading', { name: 'O elétrico que você quer' })).toBeInTheDocument();
    expect(screen.getByLabelText(/veículo 1/i)).toHaveValue(CAR_DB[0].model);
  });

  it('blocks the result step only when no vehicle is selected', async () => {
    const user = userEvent.setup();
    render(<SavingsSimulatorModal onClose={vi.fn()} initialCars={[CAR_DB[0]]} />);
    await user.click(screen.getByRole('button', { name: /continuar/i }));
    await user.selectOptions(screen.getByLabelText(/veículo 1/i), '');
    expect(screen.getByRole('alert')).toHaveTextContent(/selecione ao menos um veículo/i);
    expect(screen.getByRole('button', { name: /ver resultado/i })).toBeDisabled();
  });

  it('closes on Escape and returns focus to the opener', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Abrir simulador</button>
          {open && <SavingsSimulatorModal onClose={() => setOpen(false)} initialCars={[CAR_DB[0]]} />}
        </>
      );
    }
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'Abrir simulador' });
    await user.click(opener);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });
});

describe('Sidebar mobile bottom sheet (Fase 3)', () => {
  it('offers apply/clear actions and closes on Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Sidebar
        filters={{
          maxPrice: 1500000,
          minRange: DEFAULT_MIN_RANGE,
          categories: [],
          brands: [],
          showNew: false,
          fastChargeOnly: false,
  bestSellersScope: null,
          powertrains: [...ALL_POWERTRAINS],
        }}
        setFilters={vi.fn()}
        allBrands={['BYD']}
        isOpen
        onClose={onClose}
      />,
    );
    await user.click(screen.getByRole('button', { name: /aplicar filtros/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
