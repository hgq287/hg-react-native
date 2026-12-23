import React, {useState} from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

import {useContainer} from '@app/ContainerContext';
import {isAppError} from '@core/errors/appError';
import {useTranslation} from '@shared/i18n';
import {useTheme} from '@shared/theme';
import {
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Icon,
  LoadingView,
  Screen,
  Text,
  TextInput,
} from '@shared/ui';
import {useItems} from '../hooks/useItems';
import type {WorkspaceItem} from '../model/itemTypes';

export function HomeScreen() {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const {config} = useContainer();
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
    setComposerOpen(false);
  };

  const toggleStatus = (item: WorkspaceItem) => {
    updateItem({
      id: item.id,
      status: item.status === 'done' ? 'open' : 'done',
    });
  };

  const renderItem = ({item}: {item: WorkspaceItem}) => {
    const isDone = item.status === 'done';
    return (
      <Card style={{marginBottom: theme.spacing.sm}}>
        <View style={[styles.itemRow, {gap: theme.spacing.sm}]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isDone ? 'Mark open' : 'Mark done'}
            onPress={() => toggleStatus(item)}
            hitSlop={8}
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
              <Icon name="check" size={14} color={theme.colors.success} />
            ) : null}
          </Pressable>

          <View style={[styles.flex, {gap: theme.spacing.xxs}]}>
            <Text
              variant="bodyMedium"
              tone={isDone ? 'muted' : 'primary'}
              style={isDone ? styles.doneText : undefined}>
              {item.title}
            </Text>
            <View style={[styles.metaRow, {gap: theme.spacing.xs}]}>
              <View
                style={[
                  styles.pill,
                  {
                    backgroundColor: theme.colors.primaryTint,
                    borderRadius: theme.radii.full,
                  },
                ]}>
                <Text variant="caption" tone="accent">
                  {item.category}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.delete')}
            onPress={() => deleteItem(item.id)}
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
          </Pressable>
        </View>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <Screen padded={false}>
        <LoadingView message={t('common.loading')} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        data={items}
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
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              refetch();
            }}
            tintColor={theme.colors.primary}
          />
        }
        ListHeaderComponent={
          <View style={{gap: theme.spacing.md, marginBottom: theme.spacing.md}}>
            <View style={styles.headerTop}>
              <View style={[styles.flex, {gap: theme.spacing.xxs}]}>
                <Text variant="title">{t('home.greeting')}</Text>
                <Text variant="subtitle" tone="secondary">
                  {t('home.subtitle')}
                </Text>
              </View>

              {config.features.enableMockBanner ? (
                <View
                  style={[
                    styles.envPill,
                    {
                      backgroundColor: theme.colors.primaryTint,
                      borderRadius: theme.radii.full,
                      gap: theme.spacing.xxs,
                    },
                  ]}>
                  <Icon
                    name="sparkles"
                    size={13}
                    color={theme.colors.primary}
                  />
                  <Text variant="caption" tone="accent">
                    {t('home.envBadge', {env: config.appEnv})}
                  </Text>
                </View>
              ) : null}
            </View>

            <Card>
              <View style={styles.summaryRow}>
                <View style={styles.summaryTitle}>
                  <Text variant="overline" tone="muted">
                    {t('home.greeting')}
                  </Text>
                  <Text variant="heading">
                    {t('home.itemsCount', {count: items.length})}
                  </Text>
                </View>
                <Button
                  label={composerOpen ? t('common.cancel') : t('home.addItem')}
                  icon={composerOpen ? 'close' : 'plus'}
                  variant={composerOpen ? 'secondary' : 'primary'}
                  size="sm"
                  onPress={() => setComposerOpen(prev => !prev)}
                  testID="toggle-add-item-btn"
                />
              </View>

              {composerOpen ? (
                <View
                  style={[
                    styles.composer,
                    {
                      borderTopColor: theme.colors.border,
                      marginTop: theme.spacing.md,
                      paddingTop: theme.spacing.md,
                      gap: theme.spacing.sm,
                    },
                  ]}>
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
                  />
                  <Button
                    label={t('common.save')}
                    icon="check"
                    onPress={handleAdd}
                    loading={isCreating}
                    disabled={!title.trim() || isCreating}
                    fullWidth
                    testID="save-new-item-btn"
                  />
                </View>
              ) : null}
            </Card>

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
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="inbox"
            title={t('home.emptyTitle')}
            subtitle={t('home.emptySubtitle')}
          />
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
  summaryTitle: {
    gap: 2,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  envPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  composer: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderWidth: 1.5,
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
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  iconButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
