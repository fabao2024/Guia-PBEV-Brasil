import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/**
 * Contrato do consultor no servidor (desenho de 14/12/2026): o navegador
 * não chama o modelo nem guarda chave — só o endpoint do Guia.
 */
describe('consultor de IA no servidor — contrato do cliente', () => {
  it('widget não importa SDK do modelo, não pede chave e chama o endpoint', () => {
    const widget = fs.readFileSync(path.join(repoRoot, 'src/components/ChatWidget.tsx'), 'utf8');
    const service = fs.readFileSync(path.join(repoRoot, 'src/services/consultorChat.ts'), 'utf8');

    expect(widget).not.toContain('@google/genai');
    expect(widget).not.toContain('aistudio.google.com');
    expect(widget).not.toMatch(/apiKey|ApiKey|API_KEY/);
    expect(widget).toContain('sendConsultorMessage');
    expect(service).toContain('https://bot.guiapbev.cloud/api/consultor/chat');
    expect(service).toContain('conversation_id');
    expect(service).toContain('has_affiliate_link');
  });

  it('nenhuma chave de modelo é declarada no cliente (env ou dependência)', () => {
    const packageJson = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
    const viteEnv = fs.readFileSync(path.join(repoRoot, 'src/vite-env.d.ts'), 'utf8');

    expect(packageJson.dependencies['@google/genai']).toBeUndefined();
    expect(packageJson.dependencies['@google/generative-ai']).toBeUndefined();
    expect(viteEnv).not.toContain('VITE_GEMINI');
    expect(viteEnv).not.toContain('VITE_LANGSMITH');
    expect(fs.existsSync(path.join(repoRoot, 'src/config/aiModels.ts'))).toBe(false);
    expect(fs.existsSync(path.join(repoRoot, 'src/utils/tracing.ts'))).toBe(false);
  });

  it('CSP permite o endpoint do consultor e não o provedor do modelo', () => {
    const html = fs.readFileSync(path.join(repoRoot, 'index.html'), 'utf8');
    const csp = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i)?.[1] ?? '';
    const connectSrc = csp.match(/connect-src\s+([^;]+)/)?.[1] ?? '';

    expect(connectSrc).toContain('https://bot.guiapbev.cloud');
    expect(connectSrc).not.toContain('generativelanguage.googleapis.com');
  });

  it('locales sem tela de chave, com chips novos e aviso de IA', () => {
    const pt = JSON.parse(fs.readFileSync(path.join(repoRoot, 'src/i18n/locales/pt-BR.json'), 'utf8'));
    const en = JSON.parse(fs.readFileSync(path.join(repoRoot, 'src/i18n/locales/en.json'), 'utf8'));

    for (const locale of [pt, en]) {
      expect(locale.chat.setupTitle).toBeUndefined();
      expect(locale.chat.getKey).toBeUndefined();
      expect(locale.chat.headerTitle).not.toContain('Gemini');
    }
    expect(pt.chat.chipCharger).toBe('Qual carregador para meu carro?');
    expect(pt.chat.chipV2l).toBe('O que é V2L?');
    expect(pt.chat.chipAccessories).toBe('Acessórios para o meu modelo');
    expect(pt.chat.aiNotice).toBe(
      'Assistente de IA — confira preços e autonomia na ficha do modelo.',
    );
  });
});
