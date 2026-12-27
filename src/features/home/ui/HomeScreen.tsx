import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ActivityIndicator, Pressable, StyleSheet, View} from 'react-native';

import {useContainer} from '@app/ContainerContext';
import {isAppError} from '@core/errors/appError';
import {useOfflineQueue} from '@core/offline';
import {useDebouncedValue} from '@shared/hooks';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  ActionSheet,
  animateNextLayout,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  FadeInView,
  Icon,
  ItemsEmptyIllustration,
  motionStagger,
  RefreshableFlatList,
  ScalePressable,
  Screen,
  SegmentedControl,
  SkeletonList,
  Text,
  TextInput,
  useReducedMotion,
  useToast,
} from '@shared/ui';
import {useItems} from '../hooks/useItems';
import type {WorkspaceItem} from '../model/itemTypes';

const UNDO_DELETE_DELAY_MS = 5000;

function isNetworkFailure(err: unknown): boolean {
  return isAppError(err) && (err.kind === 'network' || err.kind === 'timeout');
}

export function HomeScreen() {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const {config, networkMonitor} = useContainer();
  const offlineQueue = useOfflineQueue();
  const reducedMotion = useReducedMotion();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'done'>(
    'all',
  );
  const debouncedSearch = useDebouncedValue(search.trim(), 280);

  const {
    items,
    total,
    hasMore,
    isLoadingMore,
    loadMore,
    isLoading,
    isFetching,
    error,
    refetch,
    createItem,
    isCreating,
    updateItem,
    deleteItem,
  } = useItems({q: debouncedSearch, status: statusFilter, limit: 10});

  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [selectedItem, setSelectedItem] = useState<WorkspaceItem | null>(null);
  const [optimisticItems, setOptimisticItems] = useState<WorkspaceItem[]>([]);
  const [optimisticStatus, setOptimisticStatus] = useState<
    Record<string, 'open' | 'done'>
  >({});
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[]>([]);
  const deleteTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );
  const deleteItemRef = useRef(deleteItem);
  deleteItemRef.current = deleteItem;

  useEffect(() => {
    const timers = deleteTimersRef.current;
    return () => {
      timers.forEach((timer, id) => {
        clearTimeout(timer);
        deleteItemRef.current(id);
      });
      timers.clear();
    };
  }, []);

  // Clear local optimistic items once the offline queue has drained.
  useEffect(() => {
    if (offlineQueue.pendingCount === 0 && optimisticItems.length > 0) {
      setOptimisticItems([]);
      setOptimisticStatus({});
    }
  }, [offlineQueue.pendingCount, optimisticItems.length]);

  const visibleItems = useMemo(() => {
    const merged = [...optimisticItems, ...items]
      .filter(item => !pendingDeleteIds.includes(item.id))
      .map(item =>
        optimisticStatus[item.id]
          ? {...item, status: optimisticStatus[item.id]}
          : item,
      );
    return merged;
  }, [optimisticItems, items, pendingDeleteIds, optimisticStatus]);

  const doneCount = useMemo(
    () => visibleItems.filter(item => item.status === 'done').length,
    [visibleItems],
  );

  const setComposer = (open: boolean) => {
    animateNextLayout(reducedMotion);
    setComposerOpen(open);
  };

  const handleAdd = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    const cleanCategory = category.trim() || 'General';
    const tempId = `temp_${Date.now()}`;

    const queueCreate = () => {
      offlineQueue.enqueue({
        kind: 'createItem',
        payload: {title: trimmed, category: cleanCategory},
        tempId,
      });
      setOptimisticItems(prev => [
        {
          id: tempId,
          title: trimmed,
          category: cleanCategory,
          status: 'open',
          createdAt: new Date().toISOString(),
          pendingSync: true,
        },
        ...prev,
      ]);
      toast.show({message: t('home.queuedOfflineToast'), tone: 'warning'});
    };

    if (!networkMonitor.isOnline()) {
      queueCreate();
    } else {
      try {
        await createItem({
          title: trimmed,
          category: cleanCategory,
        }).unwrap();
      } catch (err) {
        if (isNetworkFailure(err)) {
          queueCreate();
        }
      }
    }

    setTitle('');
    setCategory('');
    animateNextLayout(reducedMotion);
    setComposerOpen(false);
  };

  const toggleStatus = useCallback(
    async (item: WorkspaceItem) => {
      const nextStatus: 'open' | 'done' =
        item.status === 'done' ? 'open' : 'done';
      animateNextLayout(reducedMotion);
      setOptimisticStatus(prev => ({...prev, [item.id]: nextStatus}));

      if (!networkMonitor.isOnline()) {
        offlineQueue.enqueue({
          kind: 'toggleItem',
          payload: {id: item.id, status: nextStatus},
        });
        return;
      }

      try {
        await updateItem({id: item.id, status: nextStatus}).unwrap();
      } catch (err) {
        if (isNetworkFailure(err)) {
          offlineQueue.enqueue({
            kind: 'toggleItem',
            payload: {id: item.id, status: nextStatus},
          });
        }
      } finally {
        setOptimisticStatus(prev => {
          const next = {...prev};
          delete next[item.id];
          return next;
        });
      }
    },
    [reducedMotion, networkMonitor, offlineQueue, updateItem],
  );

  const commitDelete = useCallback(
    async (id: string) => {
      if (!networkMonitor.isOnline()) {
        offlineQueue.enqueue({kind: 'deleteItem', payload: {id}});
        return;
      }
      try {
        await deleteItemRef.current(id).unwrap();
      } catch (err) {
        if (isNetworkFailure(err)) {
          offlineQueue.enqueue({kind: 'deleteItem', payload: {id}});
        }
      }
    },
    [networkMonitor, offlineQueue],
  );

  const scheduleDelete = useCallback(
    (item: WorkspaceItem) => {
      if (deleteTimersRef.current.has(item.id)) {
        return;
      }
      animateNextLayout(reducedMotion);
      setPendingDeleteIds(prev => [...prev, item.id]);

      const timer = setTimeout(() => {
        deleteTimersRef.current.delete(item.id);
        commitDelete(item.id);
        setPendingDeleteIds(prev => prev.filter(id => id !== item.id));
      }, UNDO_DELETE_DELAY_MS);
      deleteTimersRef.current.set(item.id, timer);

      toast.show({
        message: t('home.itemDeleted'),
        tone: 'info',
        duration: UNDO_DELETE_DELAY_MS,
        action: {
          label: t('common.undo'),
          onPress: () => {
            const active = deleteTimersRef.current.get(item.id);
            if (active) {
              clearTimeout(active);
              deleteTimersRef.current.delete(item.id);
            }
            animateNextLayout(reducedMotion);
            setPendingDeleteIds(prev => prev.filter(id => id !== item.id));
            toast.show({
              message: t('home.itemRestored'),
              tone: 'success',
              duration: 2400,
            });
          },
        },
      });
    },
    [reducedMotion, commitDelete, t, toast],
  );

  const renderItem = ({item, index}: {item: WorkspaceItem; index: number}) => {
    const isDone = item.status === 'done';
    const card = (
      <Card
        testID={`item-card-${item.id}`}
        style={{marginBottom: theme.spacing.sm}}>
        <View style={[styles.itemRow, {gap: theme.spacing.sm}]}>
          <ScalePressable
            accessibilityRole="checkbox"
            accessibilityState={{checked: isDone}}
            accessibilityLabel={
              isDone ? t('home.markOpen') : t('home.markDone')
            }
            testID={`item-toggle-${item.id}`}
            scaleTo={0.9}
            onPress={() => toggleStatus(item)}
            hitSlop={10}
            style={[
              styles.checkCircle,
              {
                borderColor: isDone
                  ? theme.colors.success
                  : theme.colors.borderStrong,
                backgroundColor: isDone ? theme.colors.successTint : undefined,
                borderRadius: theme.radii.full,
              },
            ]}>
            {isDone ? (
              <FadeInView offsetY={0} duration={180}>
                <Icon name="check" size={14} color={theme.colors.success} />
              </FadeInView>
            ) : null}
          </ScalePressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.title}
            accessibilityHint={t('home.itemActionsTitle')}
            onPress={() => setSelectedItem(item)}
            style={[styles.itemBody, {gap: theme.spacing.xxs}]}>
            <Text
              variant="bodyMedium"
              tone={isDone ? 'muted' : 'primary'}
              style={isDone ? styles.strikethrough : undefined}>
              {item.title}
            </Text>
            <View style={[styles.itemMeta, {gap: theme.spacing.xs}]}>
              <Badge
                label={item.category}
                tone={isDone ? 'neutral' : 'accent'}
              />
              {item.pendingSync ? (
                <Badge label="Queued" tone="warning" />
              ) : null}
            </View>
          </Pressable>

          <ScalePressable
            accessibilityRole="button"
            accessibilityLabel={t('home.itemActionsTitle')}
            scaleTo={0.92}
            onPress={() => setSelectedItem(item)}
            hitSlop={8}
            testID={`item-actions-${item.id}`}
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.colors.surfaceSubtle,
                borderRadius: theme.radii.sm,
              },
            ]}>
            <Icon
              name="more-horizontal"
              size={16}
              color={theme.colors.textMuted}
            />
          </ScalePressable>

          <ScalePressable
            accessibilityRole="button"
            accessibilityLabel={t('common.delete')}
            scaleTo={0.92}
            onPress={() => scheduleDelete(item)}
            hitSlop={8}
            testID={`delete-item-${item.id}`}
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.colors.surfaceSubtle,
                borderRadius: theme.radii.sm,
              },
            ]}>
            <Icon name="trash" size={16} color={theme.colors.textMuted} />
          </ScalePressable>
        </View>
      </Card>
    );
    if (index < 6) {
      return (
        <FadeInView delay={index * motionStagger} offsetY={10}>
          {card}
        </FadeInView>
      );
    }
    return card;
  };

  if (isLoading) {
    return (
      <Screen padded={false}>
        <SkeletonList />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <RefreshableFlatList
        data={visibleItems}
        refreshing={isFetching && !isLoading}
        onRefresh={() => {
          refetch();
        }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.xxl,
          },
        ]}
        ListHeaderComponent={
          <View style={{gap: theme.spacing.md, marginBottom: theme.spacing.md}}>
            <View style={[styles.headerTop, {gap: theme.spacing.sm}]}>
              <View style={[styles.flex, {gap: theme.spacing.xxs}]}>
                <Text variant="title">{t('home.greeting')}</Text>
                <Text variant="subtitle" tone="secondary">
                  {t('home.subtitle')}
                </Text>
              </View>
            </View>

            <View style={[styles.badgeRow, {gap: theme.spacing.xs}]}>
              <Badge
                label={t('home.envBadge', {env: config.appEnv})}
                tone="accent"
                dot
              />
              {config.features.enableMockBanner ? (
                <Badge
                  label={t('home.mockBadge')}
                  tone="info"
                  icon="sparkles"
                />
              ) : null}
              <Badge
                label={t('home.itemsCount', {
                  count: total || visibleItems.length,
                })}
                tone="neutral"
              />
              {doneCount > 0 ? (
                <Badge
                  label={`${doneCount}/${visibleItems.length}`}
                  tone="success"
                  icon="check"
                />
              ) : null}
            </View>

            <View style={{gap: theme.spacing.sm}}>
              <TextInput
                placeholder={t('home.searchPlaceholder')}
                value={search}
                onChangeText={setSearch}
                returnKeyType="search"
                autoCapitalize="none"
                testID="home-search-input"
              />
              <SegmentedControl
                value={statusFilter}
                onChange={setStatusFilter}
                testIDPrefix="home-filter"
                options={[
                  {value: 'all', label: t('home.filterAll')},
                  {value: 'open', label: t('home.filterOpen')},
                  {value: 'done', label: t('home.filterDone')},
                ]}
              />
            </View>

            {error ? (
              <ErrorBanner
                message={
                  isAppError(error)
                    ? error.message
                    : t('common.unexpectedError')
                }
                onRetry={refetch}
                retryLabel={t('common.retry')}
              />
            ) : null}

            {composerOpen ? (
              <Card elevated style={{gap: theme.spacing.sm}}>
                <View style={styles.composerHeader}>
                  <Text variant="heading">{t('home.newItemTitle')}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('common.cancel')}
                    onPress={() => setComposer(false)}
                    hitSlop={10}
                    style={[
                      styles.closeButton,
                      {
                        backgroundColor: theme.colors.surfaceSubtle,
                        borderRadius: theme.radii.full,
                      },
                    ]}>
                    <Icon
                      name="close"
                      size={16}
                      color={theme.colors.textSecondary}
                    />
                  </Pressable>
                </View>

                <TextInput
                  label={t('home.itemTitleLabel')}
                  placeholder={t('home.itemTitlePlaceholder')}
                  value={title}
                  onChangeText={setTitle}
                  testID="new-item-title-input"
                />
                <TextInput
                  label={t('home.itemCategoryLabel')}
                  placeholder={t('home.itemCategoryPlaceholder')}
                  value={category}
                  onChangeText={setCategory}
                  testID="new-item-category-input"
                />
                <View style={[styles.composerActions, {gap: theme.spacing.xs}]}>
                  <Button
                    label={t('common.cancel')}
                    variant="outline"
                    size="sm"
                    onPress={() => setComposer(false)}
                    style={styles.flex}
                  />
                  <Button
                    label={t('common.save')}
                    icon="check"
                    size="sm"
                    onPress={handleAdd}
                    loading={isCreating}
                    disabled={!title.trim() || isCreating}
                    style={styles.flex}
                    testID="save-new-item-btn"
                  />
                </View>
              </Card>
            ) : (
              <Button
                label={t('home.addItem')}
                icon="plus"
                onPress={() => setComposer(true)}
                fullWidth
                testID="toggle-add-item-btn"
              />
            )}
          </View>
        }
        ListFooterComponent={
          isLoadingMore ? (
            <View
              testID="home-loading-more"
              style={[styles.footer, {paddingVertical: theme.spacing.md}]}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <Text variant="caption" tone="muted">
                {t('common.loadingMore')}
              </Text>
            </View>
          ) : !hasMore && visibleItems.length > 0 ? (
            <View style={[styles.footer, {paddingVertical: theme.spacing.sm}]}>
              <Text variant="caption" tone="muted">
                {t('common.endOfList')}
              </Text>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            illustration={<ItemsEmptyIllustration />}
            title={t('home.emptyTitle')}
            subtitle={t('home.emptySubtitle')}
          />
        }
      />

      <ActionSheet
        visible={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title ?? t('home.itemActionsTitle')}
        subtitle={selectedItem?.category}
        cancelLabel={t('common.cancel')}
        testID="home-item-sheet"
        options={
          selectedItem
            ? [
                {
                  id: 'toggle',
                  label:
                    selectedItem.status === 'done'
                      ? t('home.markOpen')
                      : t('home.markDone'),
                  icon:
                    selectedItem.status === 'done' ? 'refresh' : 'check-circle',
                  onPress: () => toggleStatus(selectedItem),
                },
                {
                  id: 'delete',
                  label: t('home.deleteItem'),
                  icon: 'trash',
                  destructive: true,
                  onPress: () => scheduleDelete(selectedItem),
                },
              ]
            : []
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  composerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerActions: {
    flexDirection: 'row',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: {
    flex: 1,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  strikethrough: {
    textDecorationLine: 'line-through',
  },
  iconButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
