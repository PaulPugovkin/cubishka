import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native'; // Добавьте этот импорт
import React, { useCallback, useState } from 'react';
import {
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { TransactionItem } from '../config/types/types';

const HomeScreen = ({ navigation }) => {
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [balance, setBalance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  // Используем useFocusEffect для обновления при возврате на экран
  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [])
  );

  const loadTransactions = async () => {
    try {
      setRefreshing(true);
      const saved = await AsyncStorage.getItem('transactions');
      if (saved) {
        const parsed = JSON.parse(saved);
        setTransactions(parsed);
        calculateBalance(parsed);
      } else {
        setTransactions([]);
        setBalance(0);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Ошибка', 'Не удалось загрузить данные');
    } finally {
      setRefreshing(false);
    }
  };

  const calculateBalance = (transactionsList: TransactionItem[]) => {
    const total = transactionsList.reduce((sum, item) => {
      return item.type === 'income' ? sum + item.amount : sum - item.amount;
    }, 0);
    setBalance(total);
  };

  const deleteTransaction = async (id: string) => {
    Alert.alert(
      'Удаление',
      'Вы уверены, что хотите удалить эту операцию?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            const updated = transactions.filter(t => t.id !== id);
            setTransactions(updated);
            await AsyncStorage.setItem('transactions', JSON.stringify(updated));
            calculateBalance(updated);
          }
        }
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.transactionItem}>
      <View style={styles.transactionLeft}>
        <View style={[
          styles.categoryIcon,
          { backgroundColor: item.type === 'income' ? '#d4f8e8' : '#ffebee' }
        ]}>
          <Icon 
            name={item.type === 'income' ? 'arrow-upward' : 'arrow-downward'} 
            size={20} 
            color={item.type === 'income' ? '#2ecc71' : '#e74c3c'} 
          />
        </View>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionCategory}>{item.category}</Text>
          <Text style={styles.transactionNote} numberOfLines={1}>
            {item.note || 'Без описания'}
          </Text>
          <Text style={styles.transactionDate}>
            {new Date(item.date).toLocaleDateString('ru-RU')}
          </Text>
        </View>
      </View>
      <View style={styles.transactionRight}>
        <Text style={[
          styles.transactionAmount,
          { color: item.type === 'income' ? '#2ecc71' : '#e74c3c' }
        ]}>
          {item.type === 'income' ? '+' : '-'}{item.amount.toLocaleString('ru-RU')} ₽
        </Text>
        <TouchableOpacity 
          onPress={() => deleteTransaction(item.id)}
          style={styles.deleteButton}
        >
          <Icon name="delete-outline" size={22} color="#999" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Баланс */}
      <View style={styles.balanceContainer}>
        <Text style={styles.balanceLabel}>Текущий баланс</Text>
        <Text style={[
          styles.balanceAmount,
          { color: balance >= 0 ? '#2ecc71' : '#e74c3c' }
        ]}>
          {balance.toLocaleString('ru-RU')} ₽
        </Text>
        <View style={styles.balanceStats}>
          <View style={styles.statItem}>
            <Icon name="trending-up" size={16} color="#2ecc71" />
            <Text style={[styles.statText, styles.incomeText]}>
              {transactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0)
                .toLocaleString('ru-RU')} ₽
            </Text>
          </View>
          <View style={styles.statItem}>
            <Icon name="trending-down" size={16} color="#e74c3c" />
            <Text style={[styles.statText, styles.expenseText]}>
              {transactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0)
                .toLocaleString('ru-RU')} ₽
            </Text>
          </View>
        </View>
      </View>

      {/* Кнопки действий */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.actionButton, styles.incomeButton]}
          onPress={() => navigation.navigate('AddTransaction', { type: 'income' })}
        >
          <Icon name="add-circle" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Доход</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.expenseButton]}
          onPress={() => navigation.navigate('AddTransaction', { type: 'expense' })}
        >
          <Icon name="remove-circle" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Расход</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.statsButton]}
          onPress={() => navigation.navigate('Stats')}
        >
          <Icon name="bar-chart" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Статистика</Text>
        </TouchableOpacity>
      </View>

      {/* Список транзакций */}
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Последние операции</Text>
        <TouchableOpacity onPress={loadTransactions}>
          <Icon name="refresh" size={20} color="#3498db" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={transactions.sort((a, b) => new Date(b.date) - new Date(a.date))}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        style={styles.list}
        contentContainerStyle={transactions.length === 0 && styles.emptyList}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={loadTransactions}
            colors={['#3498db']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="receipt" size={60} color="#ddd" />
            <Text style={styles.emptyText}>Нет операций</Text>
            <Text style={styles.emptySubtext}>Добавьте первую операцию</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  balanceContainer: {
    backgroundColor: '#fff',
    padding: 25,
    marginBottom: 15,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 5,
  },
  balanceAmount: {
    fontSize: 42,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 15,
  },
  balanceStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 14,
    marginLeft: 5,
    fontWeight: '600',
  },
  incomeText: {
    color: '#2ecc71',
  },
  expenseText: {
    color: '#e74c3c',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 12,
    width: '30%',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  incomeButton: {
    backgroundColor: '#2ecc71',
  },
  expenseButton: {
    backgroundColor: '#e74c3c',
  },
  statsButton: {
    backgroundColor: '#3498db',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    marginLeft: 5,
    fontWeight: '600',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  list: {
    flex: 1,
    paddingHorizontal: 15,
  },
  emptyList: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginBottom: 10,
    padding: 15,
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionCategory: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  transactionNote: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#999',
  },
  transactionRight: {
    alignItems: 'flex-end',
    marginLeft: 10,
  },
  transactionAmount: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },
  deleteButton: {
    padding: 5,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 20,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#bbb',
    marginTop: 5,
  },
});

export default HomeScreen;