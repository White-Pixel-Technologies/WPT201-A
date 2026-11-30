import type { TranslationParams } from '../i18n';

export type SignupPasswordChecks = {
  hasLength: boolean;
  hasLetter: boolean;
  hasNumber: boolean;
  hasAllowedCharacters: boolean;
};

export type SignupValidationIssue = {
  key:
    | 'info.offline.save'
    | 'err.required'
    | 'onboarding.name.max_length'
    | 'err.email.invalid'
    | 'err.password.chars'
    | 'err.password.rule';
  params?: TranslationParams;
};

export function getSignupPasswordChecks(password: string): SignupPasswordChecks {
  return {
    hasLength: password.length >= 8 && password.length <= 64,
    hasLetter: /[A-Za-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasAllowedCharacters: /^[\x20-\x7E]+$/.test(password),
  };
}

export function validateSignup(
  name: string,
  email: string,
  password: string,
  isOnline: boolean,
): SignupValidationIssue | null {
  if (!isOnline) {
    return { key: 'info.offline.save' };
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim();

  if (!cleanName || !cleanEmail || !password) {
    return { key: 'err.required' };
  }

  if (cleanName.length > 40) {
    return { key: 'onboarding.name.max_length', params: { max: 40 } };
  }

  if (cleanEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { key: 'err.email.invalid' };
  }

  const checks = getSignupPasswordChecks(password);

  if (!checks.hasAllowedCharacters) {
    return { key: 'err.password.chars' };
  }

  if (!checks.hasLength || !checks.hasLetter || !checks.hasNumber) {
    return { key: 'err.password.rule' };
  }

  return null;
}
