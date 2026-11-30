import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useSafeSave } from '../../lib/useSafeSave';
import { useTheme } from '../../theme/theme-context';
import { useSession } from '../../lib/session';
import { t } from '../../i18n';
import { formatAmount } from '../../lib/money';
import OfflineBanner from '../../components/ui/OfflineBanner';
import EmptyState from '../../components/ui/EmptyState';
import Toast from '../../components/ui/Toast';
import ConfirmSheet from '../../components/ui/ConfirmSheet';
import { ErrorBox } from '../../components/ui/ErrorBox';
import SourceForm, { type SourceItem, type SourceType } from '../../components/sources/SourceForm';

type SourceTotals = {
  bankCashTotal: number;
  cardOutstandingTotal: number;
};

export default function SourcesScreen() {
  const router = useRouter();
  const { colors, resolvedMode } = useTheme();
  const isDark = resolvedMode === 'dark';
  const { currencyCode } = useSession();
  const { isOnline, isSaving, save } = useSafeSave();

  const [sources, setSources] = useState<SourceItem[]>([]);
  const [totals, setTotals] = useState<SourceTotals>({
    bankCashTotal: 0,
    cardOutstandingTotal: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [listError, setListError] = useState('');

  // Form mode (Add / Edit)
  const [showForm, setShowForm] = useState(false);
  const [editingSource, setEditingSource] = useState<SourceItem | null>(null);

  // Archive collapse state (ARC-02)
  const [archivedExpanded, setArchivedExpanded] = useState(false);

  // Restore confirm
  const [sourceToRestore, setSourceToRestore] = useState<SourceItem | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const textColor = colors.text;
  const subtextColor = colors.textSecondary;
  const cardColor = colors.surface;
  const backgroundColor = colors.background;
  const borderColor = colors.border;

  const fetchSourcesData = useCallback(async () => {
    setListError('');
    try {
      // 1. Fetch sources with stats (E6)
      const { data: sourcesData, error: sourcesError } = await supabase.rpc('sources_with_stats');

      if (sourcesError) {
        setListError(t('err.generic'));
        return;
      }
      const fetchedSources = (sourcesData ?? []) as SourceItem[];

      setSources(fetchedSources);

      // 2. Fetch source totals (E6, SRC-08)
      const { data: totalsData, error: totalsError } = await supabase.rpc('source_totals');

      if (totalsError || !totalsData || totalsData.length === 0) {
        // D10: Prohibit client-side totals fallback. On DB failure, set listError
        setListError(t('err.generic'));
        return;
      }

      const row = totalsData[0];
      setTotals({
        bankCashTotal: Number(row.bank_cash_total ?? 0),
        cardOutstandingTotal: Number(row.card_outstanding_total ?? 0),
      });
    } catch {
      setListError(t('err.generic'));
    }
  }, []);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    await fetchSourcesData();
    setIsLoading(false);
  }, [fetchSourcesData]);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchSourcesData();
    setIsRefreshing(false);
  }, [fetchSourcesData]);

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      await fetchSourcesData();
      if (isMounted) {
        setIsLoading(false);
      }
    };
    void init();
    return () => {
      isMounted = false;
    };
  }, [fetchSourcesData]);

  // Group active sources (SRC-06): 1. Bank accounts, 2. Cash, 3. Credit cards; alphabetical by name
  const activeSources = useMemo(() => sources.filter((s) => !s.is_archived), [sources]);
  const archivedSources = useMemo(() => sources.filter((s) => s.is_archived), [sources]);

  const bankAccounts = useMemo(
    () =>
      activeSources
        .filter((s) => s.type === 'bank')
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })),
    [activeSources],
  );

  const cashSources = useMemo(
    () =>
      activeSources
        .filter((s) => s.type === 'cash')
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })),
    [activeSources],
  );

  const creditCards = useMemo(
    () =>
      activeSources
        .filter((s) => s.type === 'card')
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })),
    [activeSources],
  );

  const handleOpenAdd = () => {
    setEditingSource(null);
    setShowForm(true);
  };

  const handleFormSuccess = async () => {
    setShowForm(false);
    setEditingSource(null);
    setToastMessage(t('toast.saved'));
    setShowToast(true);
    await loadData();
  };

  const handleRestoreSource = async () => {
    if (!sourceToRestore || !isOnline || isSaving) return;

    const success = await save(async () => {
      const { error } = await supabase
        .from('financial_sources')
        .update({ is_archived: false })
        .eq('id', sourceToRestore.id);
      return error;
    });

    if (success) {
      setSourceToRestore(null);
      setToastMessage(t('toast.source.restored'));
      setShowToast(true);
      await loadData();
    }
  };

  const getSourceIcon = (type: SourceType) => {
    switch (type) {
      case 'bank':
        return 'bank';
      case 'card':
        return 'credit-card-outline';
      case 'cash':
      default:
        return 'cash';
    }
  };

  const renderSourceRow = (source: SourceItem) => {
    const isCard = source.type === 'card';
    const outstanding = source.current_amount;
    const limit = source.credit_limit ?? 0;
    const availableCredit = limit - outstanding;
    const isOverLimit = isCard && limit > 0 && outstanding > limit;
    const isCreditBalance = isCard && outstanding < 0;
    const isBelowZero = !isCard && source.current_amount < 0;

    const usagePercent =
      isCard && limit > 0 ? Math.min(100, Math.max(0, (outstanding / limit) * 100)) : 0;

    return (
      <Pressable
        key={source.id}
        onPress={() => router.push(`/sources/${source.id}` as any)}
        style={[styles.sourceCard, { backgroundColor: cardColor, borderColor }]}
        accessibilityRole="button"
        accessibilityLabel={`${source.name}, ${source.type}`}
      >
        <View style={styles.sourceTopRow}>
          <View style={styles.sourceLeft}>
            <View style={[styles.iconContainer, { backgroundColor: colors.surfaceSecondary }]}>
              <MaterialCommunityIcons
                name={getSourceIcon(source.type) as any}
                size={22}
                color={colors.primary}
              />
            </View>
            <View style={styles.nameContainer}>
              <Text style={[styles.sourceName, { color: textColor }]}>{source.name}</Text>
            </View>
          </View>

          {/* Amount on Right */}
          <View style={styles.amountContainer}>
            {!isCard ? (
              <Text
                style={[styles.balanceAmount, { color: isBelowZero ? colors.error : textColor }]}
              >
                {formatAmount(source.current_amount, currencyCode)}
              </Text>
            ) : (
              <View style={styles.cardAmountCol}>
                <Text
                  style={[
                    styles.cardOutstandingText,
                    { color: isCreditBalance ? colors.success : textColor },
                  ]}
                >
                  {t('sources.outstanding', {
                    amount: formatAmount(outstanding, currencyCode, {
                      hideZeroPaise: true,
                    }),
                  })}
                </Text>
                <Text style={[styles.cardAvailableText, { color: subtextColor }]}>
                  {t('sources.available', {
                    amount: formatAmount(availableCredit, currencyCode, {
                      hideZeroPaise: true,
                    }),
                  })}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Thin Usage Bar for Credit Cards (SRC-07) */}
        {isCard && limit > 0 && (
          <View style={[styles.usageBarTrack, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.usageBarFill,
                {
                  width: `${usagePercent}%`,
                  backgroundColor: isOverLimit ? colors.error : colors.primary,
                },
              ]}
            />
          </View>
        )}

        {/* Warning Labels (SRC-09) */}
        {isBelowZero && (
          <View style={[styles.warningRow, { backgroundColor: colors.errorBackground }]}>
            <MaterialCommunityIcons name="alert-circle-outline" size={15} color={colors.error} />
            <Text style={[styles.warningText, { color: colors.error }]}>
              {t('label.below.zero')}
            </Text>
          </View>
        )}

        {isOverLimit && (
          <View style={[styles.warningRow, { backgroundColor: colors.errorBackground }]}>
            <MaterialCommunityIcons name="alert-circle-outline" size={15} color={colors.error} />
            <Text style={[styles.warningText, { color: colors.error }]}>
              {t('label.over.limit', {
                amount: formatAmount(outstanding - limit, currencyCode, {
                  hideZeroPaise: true,
                }),
              })}
            </Text>
          </View>
        )}

        {isCreditBalance && (
          <View style={[styles.warningRow, { backgroundColor: colors.successBackground }]}>
            <MaterialCommunityIcons name="check-circle-outline" size={15} color={colors.success} />
            <Text style={[styles.creditBalanceText, { color: colors.success }]}>
              {t('label.credit.balance', {
                amount: formatAmount(Math.abs(outstanding), currencyCode, {
                  hideZeroPaise: true,
                }),
              })}
            </Text>
          </View>
        )}
      </Pressable>
    );
  };

  if (showForm) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor }]}
        contentContainerStyle={styles.content}
      >
        <OfflineBanner visible={!isOnline} />
        <SourceForm
          initialSource={editingSource}
          existingSources={sources}
          onSuccess={handleFormSuccess}
          onCancel={() => {
            setShowForm(false);
            setEditingSource(null);
          }}
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      <OfflineBanner visible={!isOnline} />

      {/* Header */}
      <View style={styles.topHeader}>
        <Text style={[styles.pageTitle, { color: textColor }]}>{t('nav.sources')}</Text>
      </View>

      {/* Two Separate Totals at the Top (SRC-08) */}
      <View style={styles.totalsContainer}>
        <View style={[styles.totalCard, { backgroundColor: cardColor, borderColor }]}>
          <Text style={[styles.totalLabel, { color: subtextColor }]}>
            {t('sources.total.balance')}
          </Text>
          <Text style={[styles.totalAmount, { color: colors.primary }]}>
            {formatAmount(totals.bankCashTotal, currencyCode)}
          </Text>
        </View>

        <View style={[styles.totalCard, { backgroundColor: cardColor, borderColor }]}>
          <Text style={[styles.totalLabel, { color: subtextColor }]}>
            {t('sources.total.card_outstanding')}
          </Text>
          <Text style={[styles.totalAmount, { color: textColor }]}>
            {formatAmount(totals.cardOutstandingTotal, currencyCode)}
          </Text>
        </View>
      </View>

      {/* Error state (D10) */}
      {!!listError && <ErrorBox message={listError} onRetry={loadData} isDark={isDark} />}

      {/* Loading state */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : activeSources.length === 0 ? (
        /* Empty State */
        <EmptyState onAddSource={handleOpenAdd} />
      ) : (
        /* Grouped Active Sources: 1. Bank Accounts, 2. Cash, 3. Credit Cards (SRC-06) */
        <View style={styles.groupsContainer}>
          {bankAccounts.length > 0 && (
            <View style={styles.groupSection}>
              <Text style={[styles.groupTitle, { color: subtextColor }]}>
                {t('sources.group.bank', { count: bankAccounts.length })}
              </Text>
              {bankAccounts.map(renderSourceRow)}
            </View>
          )}

          {cashSources.length > 0 && (
            <View style={styles.groupSection}>
              <Text style={[styles.groupTitle, { color: subtextColor }]}>
                {t('sources.group.cash', { count: cashSources.length })}
              </Text>
              {cashSources.map(renderSourceRow)}
            </View>
          )}

          {creditCards.length > 0 && (
            <View style={styles.groupSection}>
              <Text style={[styles.groupTitle, { color: subtextColor }]}>
                {t('sources.group.card', { count: creditCards.length })}
              </Text>
              {creditCards.map(renderSourceRow)}
            </View>
          )}

          {/* Dashed "Add source" Card at End of List (Task 10 Requirement) */}
          <Pressable
            onPress={handleOpenAdd}
            style={[styles.dashedAddCard, { borderColor: colors.border }]}
            accessibilityRole="button"
            accessibilityLabel={t('action.add.source')}
          >
            <MaterialCommunityIcons name="plus-circle-outline" size={22} color={colors.primary} />
            <Text style={[styles.dashedAddText, { color: colors.primary }]}>
              {t('action.add.source')}
            </Text>
          </Pressable>
        </View>
      )}

      {/* Archived Sources Collapsible Section (ARC-02) */}
      {archivedSources.length > 0 && (
        <View style={styles.archivedSection}>
          <Pressable
            onPress={() => setArchivedExpanded((prev) => !prev)}
            style={styles.archivedToggle}
            accessibilityRole="button"
            accessibilityLabel={t('sources.group.archived', { count: archivedSources.length })}
          >
            <Text style={[styles.archivedTitle, { color: subtextColor }]}>
              {t('sources.group.archived', { count: archivedSources.length })}
            </Text>
            <MaterialCommunityIcons
              name={archivedExpanded ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={subtextColor}
            />
          </Pressable>

          {archivedExpanded && (
            <View style={styles.archivedList}>
              {archivedSources.map((source) => (
                <View
                  key={source.id}
                  style={[styles.archivedCard, { backgroundColor: cardColor, borderColor }]}
                >
                  <View style={styles.sourceLeft}>
                    <MaterialCommunityIcons
                      name={getSourceIcon(source.type) as any}
                      size={20}
                      color={subtextColor}
                    />
                    <Text style={[styles.archivedName, { color: textColor }]}>{source.name}</Text>
                  </View>

                  <Pressable
                    onPress={() => setSourceToRestore(source)}
                    style={[styles.restoreBtn, { borderColor: colors.primary }]}
                    accessibilityRole="button"
                    accessibilityLabel={`${t('sources.restore')} ${source.name}`}
                  >
                    <Text style={[styles.restoreBtnText, { color: colors.primary }]}>
                      {t('sources.restore')}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Toast */}
      <Toast visible={showToast} message={toastMessage} onDismiss={() => setShowToast(false)} />

      {/* Restore Confirmation Sheet */}
      {sourceToRestore && (
        <ConfirmSheet
          visible={!!sourceToRestore}
          title={t('confirm.restore.source.title', { name: sourceToRestore.name })}
          cancelLabel={t('action.cancel')}
          confirmLabel={t('sources.restore')}
          onKeepEditing={() => setSourceToRestore(null)}
          onDiscard={handleRestoreSource}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    gap: 16,
    paddingBottom: 72,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  totalsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  totalCard: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 6,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  groupsContainer: {
    gap: 20,
  },
  groupSection: {
    gap: 10,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginLeft: 4,
  },
  sourceCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 10,
  },
  sourceTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sourceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameContainer: {
    flex: 1,
  },
  sourceName: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  balanceAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  cardAmountCol: {
    alignItems: 'flex-end',
    gap: 2,
  },
  cardOutstandingText: {
    fontSize: 15,
    fontWeight: '700',
  },
  cardAvailableText: {
    fontSize: 13,
  },
  usageBarTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    width: '100%',
  },
  usageBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  warningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  warningText: {
    fontSize: 12,
    fontWeight: '600',
  },
  creditBalanceText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dashedAddCard: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 14,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  dashedAddText: {
    fontSize: 16,
    fontWeight: '700',
  },
  archivedSection: {
    marginTop: 10,
    gap: 10,
  },
  archivedToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  archivedTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  archivedList: {
    gap: 8,
  },
  archivedCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  archivedName: {
    fontSize: 15,
    fontWeight: '600',
  },
  restoreBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  restoreBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
