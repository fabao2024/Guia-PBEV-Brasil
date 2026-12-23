import { hasAreaCode, SubmitError, submitErrorMessage } from '../contactForm';

describe('contactForm', () => {
  it('exige DDD, com ou sem código do país', () => {
    for (const ok of ['(11) 99999-9999', '1133334444', '+55 11 99999-9999', '5511999999999']) {
      expect(hasAreaCode(ok)).toBe(true);
    }
    for (const bad of ['', '99999-9999', '3333-4444', 'abcdefghij', '55119999999990']) {
      expect(hasAreaCode(bad)).toBe(false);
    }
  });

  it('nunca expõe a resposta da API ao visitante', () => {
    const rejected = submitErrorMessage(new SubmitError('Falha: 422 {"detail":"x"}', 422));
    expect(rejected).toMatch(/confira.*ddd/i);
    expect(submitErrorMessage(new SubmitError('429', 429))).toMatch(/aguarde/i);
    for (const error of [new SubmitError('Falha: 500 trace', 500), new TypeError('Failed to fetch'), null]) {
      expect(submitErrorMessage(error)).toBe('Não foi possível enviar agora. Tente novamente em instantes.');
    }
  });
});
