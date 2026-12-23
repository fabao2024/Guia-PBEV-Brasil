/**
 * Regras comuns aos formulários de contato (pedido de serviço e parceiro).
 * O limite de dígitos é o mesmo que a API aplica: DDD + número, com ou sem 55.
 */
export const PHONE_MESSAGE = 'Confira o WhatsApp: inclua o DDD, por exemplo (11) 99999-9999.';
export const NAME_MESSAGE = 'Informe seu nome.';

export function hasAreaCode(phone: string): boolean {
  const digits = phone.replace(/\D/g, '').length;
  return digits >= 10 && digits <= 13;
}

/** Recusa da API, com o status para escolher a mensagem ao visitante. */
export class SubmitError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'SubmitError';
  }
}

/** Mensagem para quem preenche: nunca mostra código ou resposta da API. */
export function submitErrorMessage(error: unknown): string {
  const status = error instanceof SubmitError ? error.status : 0;
  if (status === 400 || status === 422) {
    return 'Algum dado não foi aceito. Confira o nome e o WhatsApp com DDD e envie de novo.';
  }
  if (status === 429) return 'Muitas tentativas seguidas. Aguarde alguns minutos e envie de novo.';
  return 'Não foi possível enviar agora. Tente novamente em instantes.';
}
