import { getSignupPasswordChecks, validateSignup } from '../signupValidation';

const validInput = {
  name: 'Alex Example',
  email: 'alex@example.com',
  password: 'Abc def1',
};

describe('Signup validation', () => {
  it('requires a name, email and password', () => {
    expect(validateSignup('', validInput.email, validInput.password, true)).toEqual({
      key: 'err.required',
    });
    expect(validateSignup(validInput.name, '', validInput.password, true)).toEqual({
      key: 'err.required',
    });
    expect(validateSignup(validInput.name, validInput.email, '', true)).toEqual({
      key: 'err.required',
    });
  });

  it('enforces the 40-character trimmed name limit', () => {
    expect(validateSignup('A'.repeat(41), validInput.email, validInput.password, true)).toEqual({
      key: 'onboarding.name.max_length',
      params: { max: 40 },
    });
    expect(validateSignup(` ${'A'.repeat(40)} `, validInput.email, validInput.password, true)).toBe(
      null,
    );
  });

  it('rejects malformed or overlong email addresses', () => {
    expect(validateSignup(validInput.name, 'invalid-email', validInput.password, true)).toEqual({
      key: 'err.email.invalid',
    });
    expect(
      validateSignup(validInput.name, `${'a'.repeat(243)}@example.com`, validInput.password, true),
    ).toEqual({ key: 'err.email.invalid' });
  });

  it('enforces the existing password length, letter and number rules', () => {
    expect(validateSignup(validInput.name, validInput.email, 'Abc1234', true)).toEqual({
      key: 'err.password.rule',
    });
    expect(validateSignup(validInput.name, validInput.email, '12345678', true)).toEqual({
      key: 'err.password.rule',
    });
    expect(validateSignup(validInput.name, validInput.email, 'abcdefgh', true)).toEqual({
      key: 'err.password.rule',
    });
    expect(
      validateSignup(validInput.name, validInput.email, `${'A'.repeat(63)}1`, true),
    ).toBeNull();
  });

  it('allows printable ASCII spaces and symbols but rejects non-ASCII characters', () => {
    expect(validateSignup(validInput.name, validInput.email, validInput.password, true)).toBeNull();
    expect(validateSignup(validInput.name, validInput.email, 'Abcdefg1é', true)).toEqual({
      key: 'err.password.chars',
    });
  });

  it('exposes all four existing password checklist rules', () => {
    expect(getSignupPasswordChecks('Abc def1')).toEqual({
      hasLength: true,
      hasLetter: true,
      hasNumber: true,
      hasAllowedCharacters: true,
    });
    expect(getSignupPasswordChecks('')).toEqual({
      hasLength: false,
      hasLetter: false,
      hasNumber: false,
      hasAllowedCharacters: false,
    });
  });

  it('reports the offline state without attempting field validation', () => {
    expect(validateSignup('', '', '', false)).toEqual({ key: 'info.offline.save' });
  });
});
