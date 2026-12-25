import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';

import {useContainer} from '@app/ContainerContext';
import {isAppError} from '@core/errors/appError';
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
  SkeletonList,
  Text,
  TextInput,
  useReducedMotion,
  useToast,
} from '@shared/ui';
import {useItems} from '../hooks/useItems';
import type {WorkspaceItem} from '../model/itemTypes';

const UNDO_DELETE_DELAY_MS = 5000;

export function HomeScreen() {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const {config} = useContainer();
  const reducedMotion = useReducedMotion();
  const toast = useToast();
  const {
    items,
    isLoading,
    isFetching,
    error,
    refetch,
    createItem,
    isCreating,
    updateItem,
    deleteItem,
  } = useItems();

  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [selectedItem, setSelectedItem] = useState<WorkspaceItem | null>(null);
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

  const visibleItems = useMemo(
    () => items.filter(item => !pendingDeleteIds.includes(item.id)),
    [items, pendingDeleteIds],
  );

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
    await createItem({
      title: trimmed,
      category: category.trim() || 'General',
    });
    setTitle('');
    setCategory('');
    animateNextLayout(reducedMotion);
    setComposerOpen(false);
  };

  const toggleStatus = useCallback(
    (item: WorkspaceItem) => {
      animateNextLayout(reducedMotion);
      updateItem({
        id: item.id,
        status: item.status === 'done' ? 'open' : 'done',
      });
    },
    [reducedMotion, updateItem],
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
        deleteItemRef.current(item.id);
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
    [reducedMotion, t, toast],
  );

  const renderItem = ({item, index}: {item: WorkspaceItem; index: number}) => {
    const isDone = item.status === 'done';
    const card = (
      <Card style={{marginBottom: theme.spacing.sm}}>
        <View style={[styles.itemRow, {gap: theme.spacing.sm}]}>
          <ScalePressable
            accessibilityRole="button"
            accessibilityLabel={isDone ? 'Mark open' : 'Mark done'}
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
            accessibilityLabel={t('home.itemActionsTitle')}
            onPress={() => setSelectedItem(item)}
            style={[styles.flex, {gap: theme.spacing.xs}]}>
            <Text
              variant="bodyMedium"
              tone={isDone ? 'muted' : 'primary'}
              style={isDone ? styles.doneText : undefined}>
              {item.title}
            </Text>
            <View style={styles.metaRow}>
              <Badge
                label={item.category}
                tone={isDone ? 'neutral' : 'accent'}
              />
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
                label={t('home.itemsCount', {count: visibleItems.length})}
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
                  icon: 'check-circle',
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
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderWidth: 1.75,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: {
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerActions: {
    flexDirection: 'row',
    marginTop: 4,
  },
});
