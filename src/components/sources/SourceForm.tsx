import { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Switch,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/theme-context';
import { useSafeSave } from '../../lib/useSafeSave';
import { useSession } from '../../lib/session';
import { supabase } from '../../lib/supabase';
import { generateUUID } from '../../lib/uuid';
import { t } from '../../i18n';
import {
  cleanPastedAmount,
  finishAmountInput,
  formatAmount,
  sanitizeAmountInput,
} from '../../lib/money';
import ConfirmSheet from '../ui/ConfirmSheet';
import InlineError from '../ui/InlineError';

const MAX_SOURCES = 50;

export type SourceType = 'bank' | 'cash' | 'card';

export type SourceItem = {
  id: string;
  type: SourceType;
  name: string;
  opening_amount: number;
  current_amount: number;
  credit_limit: number | null;
  is_archived: boolean;
  has_transactions?: boolean;
};

const createSourceSchema = (existingSources: { id?: string; name: string }[], currentId?: string) =>
  z.object({
    type: z.enum(['bank', 'cash', 'card']),
    name: z
      .string()
      .trim()
      .min(1, t('source.form.name.required'))
      .max(30, t('source.form.name.max_length'))
      .refine(
        (val) => {
          const lower = val.trim().toLowerCase();
          return !existingSources.some(
            (s) => s.id !== currentId && s.name.trim().toLowerCase() === lower,
          );
        },
        { message: t('err.name.duplicate.source') },
      ),
    openingAmount: z.string().min(1, t('err.amount.invalid')),
    isOverdrawn: z.boolean(),
    creditLimit: z.string().optional(),
  });

export function checkIsPrimaryKeyConflict(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { code?: string; message?: string; details?: string };
  if (err.code !== '23505') return false;
  const errDetails = [err.code, err.message, err.details].filter(Boolean).join(' ').toUpperCase();
  return (
    errDetails.includes('FINANCIAL_SOURCES_PKEY') ||
    errDetails.includes('FINANCIAL_SOURCES_USER_ID_ID_UNIQUE') ||
    errDetails.includes('KEY (ID)=') ||
    errDetails.includes('(ID)=') ||
    errDetails.includes('KEY (USER_ID, ID)=')
  );
}

export function isSameIntendedSource(
  existing:
    | {
        id?: string;
        name?: string;
        type?: string;
        opening_amount?: number | string | null;
        credit_limit?: number | string | null;
      }
    | null
    | undefined,
  targetId: string,
  intended: {
    name: string;
    type: SourceType;
    opening_amount: number;
    credit_limit: number | null;
  },
): boolean {
  if (!existing || !existing.id || !existing.name || !existing.type) {
    return false;
  }

  const idMatches = existing.id === targetId;
  const typeMatches = existing.type === intended.type;
  const nameMatches = existing.name.trim().toLowerCase() === intended.name.trim().toLowerCase();

  const existingOpening =
    existing.opening_amount !== null && existing.opening_amount !== undefined
      ? Number(existing.opening_amount)
      : NaN;
  const openingMatches = !isNaN(existingOpening) && existingOpening === intended.opening_amount;

  const existingLimit =
    existing.credit_limit !== null && existing.credit_limit !== undefined
      ? Number(existing.credit_limit)
      : null;
  const limitMatches =
    intended.credit_limit === null
      ? existingLimit === null
      : existingLimit !== null && existingLimit === intended.credit_limit;

  return idMatches && typeMatches && nameMatches && openingMatches && limitMatches;
}

export function getOrCreateSourceId(
  ref: { current: string | null },
  initialSourceId?: string | null,
): string {
  if (ref.current === null) {
    ref.current = initialSourceId ?? generateUUID();
  }
  return ref.current;
}

type FormValues = {
  type: SourceType;
  name: string;
  openingAmount: string;
  isOverdrawn: boolean;
  creditLimit?: string;
};

type SourceFormProps = {
  initialSource?: SourceItem | null;
  existingSources: { id?: string; name: string }[];
  onSuccess: () => void;
  onCancel: () => void;
};

export default function SourceForm({
  initialSource,
  existingSources,
  onSuccess,
  onCancel,
}: SourceFormProps) {
  const isEditing = !!initialSource;
  const { colors, resolvedMode } = useTheme();
  const isDark = resolvedMode === 'dark';
  const { currencyCode } = useSession();
  const { save, isSaving, isOnline, errorMessage, clearError } = useSafeSave();

  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [formError, setFormError] = useState('');

  // Stable ID ref preserved across re-renders and retries
  const sourceIdRef = useRef<string | null>(null);

  const textColor = colors.text;
  const subtextColor = colors.textSecondary;
  const cardColor = colors.surface;
  const inputBorder = colors.border;
  const inputBg = colors.inputBackground;

  const defaultValues: FormValues = useMemo(() => {
    if (initialSource) {
      const isBankOverdrawn = initialSource.type === 'bank' && initialSource.opening_amount < 0;
      return {
        type: initialSource.type,
        name: initialSource.name,
        openingAmount: String(Math.abs(initialSource.opening_amount)),
        isOverdrawn: isBankOverdrawn,
        creditLimit: initialSource.credit_limit !== null ? String(initialSource.credit_limit) : '',
      };
    }
    return {
      type: 'bank',
      name: '',
      openingAmount: '0',
      isOverdrawn: false,
      creditLimit: '',
    };
  }, [initialSource]);

  const schema = useMemo(
    () => createSourceSchema(existingSources, initialSource?.id),
    [existingSources, initialSource?.id],
  );

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as any,
    defaultValues,
  });

  const selectedType = useWatch({ control, name: 'type' });
  const watchedName = useWatch({ control, name: 'name' });
  const watchedOpening = useWatch({ control, name: 'openingAmount' });
  const watchedOverdrawn = useWatch({ control, name: 'isOverdrawn' });
  const watchedCreditLimit = useWatch({ control, name: 'creditLimit' });

  const helperExample =
    selectedType === 'bank'
      ? t('onboarding.source.name.example.bank')
      : selectedType === 'card'
        ? t('onboarding.source.name.example.card')
        : t('onboarding.source.name.example.cash');

  const handleAmountInput = (val: string, field: 'openingAmount' | 'creditLimit') => {
    clearError();
    setFormError('');

    // Check if pasted with symbols or codes
    if (/[₹$,a-zA-Z]/.test(val)) {
      const cleaned = cleanPastedAmount(val, currencyCode);
      if (cleaned !== null) {
        setValue(field, cleaned, { shouldValidate: true, shouldDirty: true });
        return;
      }
    }

    // G-MON-03/04: keypad rule from money.ts
    const previous = getValues(field) ?? '';
    setValue(field, sanitizeAmountInput(val, previous), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const onSubmit = async (values: FormValues) => {
    setFormError('');
    clearError();

    const stableSourceId = getOrCreateSourceId(sourceIdRef, initialSource?.id);

    // Custom validations per PRD
    const parsedAmount = Number(values.openingAmount);
    if (!Number.isFinite(parsedAmount)) {
      setFormError(t('err.amount.invalid'));
      return;
    }

    if (parsedAmount > 999999999.99) {
      setFormError(t('err.amount.max'));
      return;
    }

    if (values.type === 'cash' && parsedAmount < 0) {
      setFormError(t('err.cash.negative'));
      return;
    }

    let finalOpening = parsedAmount;
    if (values.type === 'bank' && values.isOverdrawn && parsedAmount > 0) {
      finalOpening = -parsedAmount;
    }

    let finalCreditLimit: number | null = null;
    if (values.type === 'card') {
      const parsedLimit = Number(values.creditLimit);
      if (!values.creditLimit || !Number.isFinite(parsedLimit) || parsedLimit <= 0) {
        setFormError(t('err.limit.zero'));
        return;
      }
      if (parsedLimit > 999999999.99) {
        setFormError(t('err.amount.max'));
        return;
      }
      finalCreditLimit = parsedLimit;
    }

    // Check 50-source limit on add
    if (!isEditing && existingSources.length >= MAX_SOURCES) {
      setFormError(t('info.limit.sources'));
      return;
    }

    const success = await save(async () => {
      if (isEditing && initialSource) {
        const { error } = await supabase
          .from('financial_sources')
          .update({
            name: values.name.trim(),
            opening_amount: finalOpening,
            credit_limit: finalCreditLimit,
          })
          .eq('id', initialSource.id);

        return error;
      }

      const { error } = await supabase.from('financial_sources').insert({
        id: stableSourceId,
        type: values.type,
        name: values.name.trim(),
        opening_amount: finalOpening,
        credit_limit: finalCreditLimit,
      });

      if (error && checkIsPrimaryKeyConflict(error)) {
        // Double-check if the existing row is the exact source we intended to insert
        const { data: existing } = await supabase
          .from('financial_sources')
          .select('id, type, name, opening_amount, credit_limit')
          .eq('id', stableSourceId)
          .maybeSingle();

        if (
          isSameIntendedSource(existing, stableSourceId, {
            name: values.name.trim(),
            type: values.type,
            opening_amount: finalOpening,
            credit_limit: finalCreditLimit,
          })
        ) {
          return null; // Treat idempotent retry as success
        }
      }

      return error;
    });

    if (success) {
      onSuccess();
    }
  };

  const handleCancelPress = () => {
    if (isDirty) {
      setShowDiscardConfirm(true);
    } else {
      onCancel();
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={[styles.card, { backgroundColor: cardColor, shadowColor: colors.text }]}>
        <Text style={[styles.heading, { color: textColor }]}>
          {isEditing ? t('source.edit.title') : t('source.add.title')}
        </Text>

        {/* Read-only Current Balance at top when Editing (SRC-13) */}
        {isEditing && initialSource && (
          <View style={[styles.currentBalanceCard, { backgroundColor: colors.surfaceSecondary }]}>
            <Text style={[styles.currentBalanceLabel, { color: subtextColor }]}>
              {initialSource.type === 'card'
                ? t('source.form.current_outstanding')
                : t('source.form.current_balance')}
            </Text>
            <Text
              style={[
                styles.currentBalanceValue,
                {
                  color: initialSource.current_amount < 0 ? colors.error : colors.primary,
                },
              ]}
            >
              {formatAmount(initialSource.current_amount, currencyCode)}
            </Text>
          </View>
        )}

        {/* Source Type Selector (SRC-01, SRC-13) */}
        <Text style={[styles.label, { color: textColor }]}>{t('source.form.type.label')}</Text>
        {isEditing ? (
          <View style={styles.lockedTypeContainer}>
            <Text style={[styles.lockedTypeText, { color: textColor }]}>
              {selectedType === 'bank'
                ? t('source.form.type.bank')
                : selectedType === 'card'
                  ? t('source.form.type.card')
                  : t('source.form.type.cash')}
            </Text>
            <Text style={[styles.helperText, { color: subtextColor }]}>
              {t('info.source.type.locked')}
            </Text>
          </View>
        ) : (
          <View style={styles.typeSelector}>
            {(
              [
                { key: 'bank', label: t('source.form.type.bank'), icon: 'bank' },
                { key: 'cash', label: t('source.form.type.cash'), icon: 'cash' },
                {
                  key: 'card',
                  label: t('source.form.type.card'),
                  icon: 'credit-card-outline',
                },
              ] as const
            ).map((item) => {
              const isSelected = selectedType === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => {
                    setValue('type', item.key, { shouldDirty: true });
                    clearError();
                    setFormError('');
                  }}
                  style={[
                    styles.typeButton,
                    {
                      backgroundColor: isSelected ? colors.primary : inputBg,
                      borderColor: isSelected ? colors.primary : inputBorder,
                    },
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={item.label}
                >
                  <MaterialCommunityIcons
                    name={item.icon as any}
                    size={18}
                    color={isSelected ? colors.onPrimary : textColor}
                  />
                  <Text
                    style={[
                      styles.typeButtonText,
                      { color: isSelected ? colors.onPrimary : textColor },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Source Name Field */}
        <View style={styles.inputGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: textColor }]}>{t('source.form.name.label')}</Text>
            {watchedName?.length >= 24 && (
              <Text style={[styles.counter, { color: subtextColor }]}>{watchedName.length}/30</Text>
            )}
          </View>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={(val) => {
                  onChange(val);
                  clearError();
                  setFormError('');
                }}
                maxLength={30}
                placeholder={t('source.form.name.placeholder')}
                placeholderTextColor={subtextColor}
                style={[
                  styles.input,
                  {
                    color: textColor,
                    borderColor: errors.name ? colors.error : inputBorder,
                    backgroundColor: inputBg,
                  },
                ]}
                accessibilityLabel={t('source.form.name.label')}
              />
            )}
          />
          <Text style={[styles.helperText, { color: subtextColor }]}>{helperExample}</Text>
          {errors.name && (
            <Text style={[styles.fieldError, { color: colors.error }]}>{errors.name.message}</Text>
          )}
        </View>

        {/* Opening Balance / Outstanding Field */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: textColor }]}>
            {selectedType === 'card'
              ? t('source.form.current_outstanding')
              : t('source.form.opening_balance')}
          </Text>

          <Controller
            control={control}
            name="openingAmount"
            render={({ field: { onBlur, value } }) => (
              <TextInput
                value={value}
                onChangeText={(val) => handleAmountInput(val, 'openingAmount')}
                onBlur={() => {
                  setValue('openingAmount', finishAmountInput(value ?? ''), {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                  onBlur();
                }}
                placeholder="0.00"
                placeholderTextColor={subtextColor}
                keyboardType="decimal-pad"
                style={[
                  styles.input,
                  {
                    color: textColor,
                    borderColor: errors.openingAmount ? colors.error : inputBorder,
                    backgroundColor: inputBg,
                  },
                ]}
                accessibilityLabel={t('source.form.opening_balance')}
              />
            )}
          />

          {isEditing && (
            <Text style={[styles.helperText, { color: subtextColor }]}>
              {t('info.source.opening.help')}
            </Text>
          )}

          {/* Overdrawn toggle for Bank Account (SRC-19) */}
          {selectedType === 'bank' && (
            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: textColor }]}>
                {t('label.source.overdrawn')}
              </Text>
              <Controller
                control={control}
                name="isOverdrawn"
                render={({ field: { onChange, value } }) => (
                  <Switch
                    value={value}
                    onValueChange={onChange}
                    trackColor={{ false: inputBorder, true: colors.primary }}
                    thumbColor={colors.onPrimary}
                  />
                )}
              />
            </View>
          )}

          {selectedType === 'bank' && (watchedOverdrawn || Number(watchedOpening) < 0) && (
            <View style={styles.warningBox}>
              <InlineError
                message={t('warn.bank.starts.negative')}
                variant="warning"
                isDark={isDark}
              />
            </View>
          )}

          {errors.openingAmount && (
            <Text style={[styles.fieldError, { color: colors.error }]}>
              {errors.openingAmount.message}
            </Text>
          )}
        </View>

        {/* Credit Limit Field (Cards Only) */}
        {selectedType === 'card' && (
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColor }]}>
              {t('source.form.credit_limit')}
            </Text>
            <Controller
              control={control}
              name="creditLimit"
              render={({ field: { onBlur, value } }) => (
                <TextInput
                  value={value ?? ''}
                  onChangeText={(val) => handleAmountInput(val, 'creditLimit')}
                  onBlur={() => {
                    setValue('creditLimit', finishAmountInput(value ?? ''), {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    onBlur();
                  }}
                  placeholder={t('source.form.credit_limit.placeholder')}
                  placeholderTextColor={subtextColor}
                  keyboardType="decimal-pad"
                  style={[
                    styles.input,
                    {
                      color: textColor,
                      borderColor: errors.creditLimit ? colors.error : inputBorder,
                      backgroundColor: inputBg,
                    },
                  ]}
                  accessibilityLabel={t('source.form.credit_limit')}
                />
              )}
            />

            {/* Warning if credit limit below outstanding (SRC-15) */}
            {Number(watchedCreditLimit) > 0 &&
              Number(watchedOpening) > Number(watchedCreditLimit) && (
                <View style={styles.warningBox}>
                  <InlineError
                    message={t('warn.outstanding.over.limit')}
                    variant="warning"
                    isDark={isDark}
                  />
                </View>
              )}

            {errors.creditLimit && (
              <Text style={[styles.fieldError, { color: colors.error }]}>
                {errors.creditLimit.message}
              </Text>
            )}
          </View>
        )}

        {/* Top general error box */}
        {(!!formError || !!errorMessage) && (
          <View style={styles.errorBox}>
            <InlineError message={formError || errorMessage} variant="error" isDark={isDark} />
          </View>
        )}

        {!isOnline && (
          <Text style={[styles.offlineHint, { color: colors.warning }]}>
            {t('info.offline.save')}
          </Text>
        )}

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => handleSubmit(onSubmit)()}
            disabled={!isOnline || isSaving}
            style={[
              styles.saveButton,
              { backgroundColor: colors.primary },
              (!isOnline || isSaving) && styles.disabledButton,
            ]}
            accessibilityRole="button"
            accessibilityLabel={isEditing ? t('source.form.update') : t('source.form.save')}
          >
            {isSaving ? (
              <ActivityIndicator color={colors.onPrimary} size="small" />
            ) : (
              <Text style={[styles.saveButtonText, { color: colors.onPrimary }]}>
                {isEditing ? t('source.form.update') : t('source.form.save')}
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={handleCancelPress}
            style={[styles.cancelButton, { borderColor: inputBorder }]}
            accessibilityRole="button"
            accessibilityLabel={t('action.cancel')}
          >
            <Text style={[styles.cancelButtonText, { color: textColor }]}>
              {t('action.cancel')}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Discard Changes Confirm Sheet (G-FRM-06) */}
      <ConfirmSheet
        visible={showDiscardConfirm}
        title={t('confirm.discard.title')}
        cancelLabel={t('confirm.discard.keep')}
        confirmLabel={t('confirm.discard.discard')}
        onKeepEditing={() => setShowDiscardConfirm(false)}
        onDiscard={() => {
          setShowDiscardConfirm(false);
          onCancel();
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    borderRadius: 16,
    padding: 22,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    gap: 16,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  currentBalanceCard: {
    padding: 14,
    borderRadius: 10,
    gap: 4,
  },
  currentBalanceLabel: {
    fontSize: 13,
  },
  currentBalanceValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  lockedTypeContainer: {
    gap: 4,
  },
  lockedTypeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  typeButtonText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  inputGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  counter: {
    fontSize: 12,
  },
  input: {
    height: 48,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  helperText: {
    fontSize: 12,
  },
  fieldError: {
    fontSize: 13,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  warningBox: {
    marginTop: 6,
  },
  errorBox: {
    marginTop: 4,
  },
  offlineHint: {
    fontSize: 13,
    textAlign: 'center',
  },
  actionRow: {
    gap: 10,
    marginTop: 8,
  },
  saveButton: {
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    height: 46,
    borderWidth: 1.5,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.5,
  },
});
