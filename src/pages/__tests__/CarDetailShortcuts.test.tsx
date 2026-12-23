import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import '../../i18n';
import CarDetailPage from '../CarDetailPage';

vi.mock('../../components/SavingsSimulatorModal', () => ({
  default: ({ initialCars, onClose }: { initialCars: { model: string }[]; onClose: () => void }) => (
    <div role="dialog" aria-label="simulador">
      {initialCars.map((c) => c.model).join(',')}
      <button type="button" onClick={onClose}>fechar</button>
    </div>
  ),
}));

const renderCar = () =>
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/carro/byd-dolphin-mini-gs']}>
        <Routes><Route path="/carro/:slug" element={<CarDetailPage />} /></Routes>
      </MemoryRouter>
    </HelmetProvider>,
  );

describe('atalhos da ficha', () => {
  it('abre o simulador com o carro da ficha e fecha', async () => {
    renderCar();
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /simular economia/i }));
    expect((await screen.findByRole('dialog')).textContent).toContain('Dolphin Mini GS');
    fireEvent.click(screen.getByRole('button', { name: 'fechar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('atalho de acessórios rola até o box do carro', () => {
    renderCar();
    const target = document.getElementById('car-accessories')!;
    target.scrollIntoView = vi.fn();
    fireEvent.click(screen.getByRole('button', { name: /acessórios para este carro/i }));
    expect(target.scrollIntoView).toHaveBeenCalled();
  });
});
