import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { CAR_DB } from '../constants';
import { ANNOUNCED_CARS } from '../constants/announcedVehicles';
import i18n from '../i18n';

// Chips de propulsão multi-select + estatística do hero alinhada ao catálogo.
describe('Chips multi-select e hero', () => {
  beforeEach(async () => { await i18n.changeLanguage('pt-BR'); });

  const renderHome = () => render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    </HelmetProvider>,
  );

  it('hero stat counts catalog cars only, excluding announced pre-launches', () => {
    renderHome();
    const label = screen.getByText('Veículos no catálogo');
    // 206 hoje: CAR_DB sem o pré-lançamento (207 seria CAR_DB + anunciados).
    expect(CAR_DB.length).toBe(206);
    expect(ANNOUNCED_CARS.length).toBeGreaterThan(0);
    expect(label.parentElement?.textContent).toContain(String(CAR_DB.length));
    expect(label.parentElement?.textContent).not.toContain(
      String(CAR_DB.length + ANNOUNCED_CARS.length),
    );
  }, 30_000);

  it('chips allow selecting multiple powertrains, synced with the sidebar', async () => {
    const user = userEvent.setup();
    renderHome();

    const todos = screen.getByRole('button', { name: 'Todos' });
    const bev = screen.getByRole('button', { name: 'Elétricos (BEV)' });
    const phev = screen.getByRole('button', { name: 'Híbridos plug-in (PHEV)' });
    const reev = screen.getByRole('button', { name: 'Elétrico c/ extensor (REEV)' });
    const hev = screen.getByRole('button', { name: 'Híbridos (HEV)' });

    expect(todos).toHaveAttribute('aria-pressed', 'true');
    expect(bev).toHaveAttribute('aria-pressed', 'false');

    // Primeiro clique isola; seguintes somam (carro com tomada, sem HEV).
    await user.click(bev);
    expect(bev).toHaveAttribute('aria-pressed', 'true');
    expect(todos).toHaveAttribute('aria-pressed', 'false');

    await user.click(phev);
    await user.click(reev);
    expect(bev).toHaveAttribute('aria-pressed', 'true');
    expect(phev).toHaveAttribute('aria-pressed', 'true');
    expect(reev).toHaveAttribute('aria-pressed', 'true');
    expect(hev).toHaveAttribute('aria-pressed', 'false');

    // Sidebar reflete o mesmo estado.
    expect(screen.getByRole('checkbox', { name: /Elétrico \(BEV\)/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Híbrido plug-in \(PHEV\)/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Elétrico c\/ extensor \(REEV\)/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Híbrido \(HEV\)/ })).not.toBeChecked();

    // Sidebar -> chips: marcar HEV na sidebar completa o conjunto = Todos.
    await user.click(screen.getByRole('checkbox', { name: /Híbrido \(HEV\)/ }));
    expect(todos).toHaveAttribute('aria-pressed', 'true');
    expect(bev).toHaveAttribute('aria-pressed', 'false');
  }, 30_000);

  it('unmarking the last chip returns to Todos; Todos clears the selection', async () => {
    const user = userEvent.setup();
    renderHome();

    const todos = screen.getByRole('button', { name: 'Todos' });
    const bev = screen.getByRole('button', { name: 'Elétricos (BEV)' });
    const phev = screen.getByRole('button', { name: 'Híbridos plug-in (PHEV)' });

    await user.click(bev);
    await user.click(phev);
    await user.click(phev); // remove PHEV, sobra BEV
    expect(bev).toHaveAttribute('aria-pressed', 'true');
    expect(phev).toHaveAttribute('aria-pressed', 'false');

    await user.click(bev); // desmarca a última -> Todos
    expect(todos).toHaveAttribute('aria-pressed', 'true');
    expect(bev).toHaveAttribute('aria-pressed', 'false');

    await user.click(phev);
    expect(phev).toHaveAttribute('aria-pressed', 'true');
    await user.click(todos); // Todos limpa
    expect(todos).toHaveAttribute('aria-pressed', 'true');
    expect(phev).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('checkbox', { name: /Híbrido \(HEV\)/ })).toBeChecked();
  }, 30_000);
});
