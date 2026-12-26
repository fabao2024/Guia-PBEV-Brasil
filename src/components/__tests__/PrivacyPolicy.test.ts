import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const policy = readFileSync(resolve(process.cwd(), 'public/privacy.html'), 'utf8');

describe('Política de Privacidade do piloto de leads', () => {
  it('declara o limite handoff-only sem prometer identificação prévia do parceiro', () => {
    expect(policy).toMatch(
      /não acompanha se o parceiro entrou em contato, apresentou proposta, realizou venda, contratação ou executou o serviço/i,
    );
    expect(policy).toMatch(
      /tratamento posterior pelo parceiro segue a relação direta dele com o titular/i,
    );
    expect(policy).not.toMatch(/informado antes do compartilhamento/i);
    expect(policy).not.toMatch(/o parceiro usará os dados apenas para entrar em contato/i);
    expect(policy).toMatch(/energia solar, wallbox e limpeza de placas solares/i);
  });

  it('publica os dois textos de consentimento que o formulário envia', () => {
    const modal = readFileSync(resolve(process.cwd(), 'src/components/LeadCaptureModal.tsx'), 'utf8');
    const versions = [...modal.matchAll(/version: '(pilot-v4[^']+)'/g)].map(match => match[1]);
    const sharing = [...modal.matchAll(/sharing: '([^']+)'/g)].map(match => match[1]);
    expect(versions).toHaveLength(2);
    [...versions, ...sharing].forEach(text => expect(policy).toContain(text));
  });

  it('não declara coleta de financiamento no piloto de serviços solares e wallbox', () => {
    expect(policy).not.toMatch(/interesse em financiamento do equipamento\/projeto/i);
    expect(policy).not.toMatch(/equipment_financing/i);
  });
});
