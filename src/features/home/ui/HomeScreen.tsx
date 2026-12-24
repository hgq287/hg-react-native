import React, {useMemo, useState} from 'react';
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
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  Icon,
  ItemsEmptyIllustration,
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

  const doneCount = useMemo(
    () => items.filter(item => item.status === 'done').length,
    [items],
  );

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
              <Icon name="check" size={14} color={theme.colors.success} />
            ) : null}
          </Pressable>

          <View style={[styles.flex, {gap: theme.spacing.xs}]}>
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
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.delete')}
            onPress={() => deleteItem(item.id)}
            hitSlop={8}
            testID={`delete-item-${item.id}`}
            style={({pressed}) => [
              styles.iconButton,
              {
                backgroundColor: pressed
                  ? theme.colors.dangerTint
                  : theme.colors.surfaceSubtle,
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
                label={t('home.itemsCount', {count: items.length})}
                tone="neutral"
              />
              {doneCount > 0 ? (
                <Badge
                  label={`${doneCount}/${items.length}`}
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
                    onPress={() => setComposerOpen(false)}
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
                    onPress={() => setComposerOpen(false)}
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
                onPress={() => setComposerOpen(true)}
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
