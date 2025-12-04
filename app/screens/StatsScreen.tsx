import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { TransactionItem } from '../config/types/types';

const StatsScreen = () => {
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpense: 0,
    byCategory: {},
  });

  useFocusEffect(
      useCallback(() => {
        loadStats();
      }, [])
    );

  const loadStats = async () => {
    try {
      const saved = await AsyncStorage.getItem('transactions');
      if (saved) {
        const transactions = JSON.parse(saved);
        calculateStats(transactions);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const calculateStats = (transactions: TransactionItem[]) => {
    let totalIncome = 0;
    let totalExpense = 0;
    const byCategory = {};

    transactions.forEach(transaction => {
      if (transaction.type === 'income') {
        totalIncome += transaction.amount;
      } else {
        totalExpense += transaction.amount;
      }

      if (!byCategory[transaction.category]) {
        byCategory[transaction.category] = {
          income: 0,
          expense: 0,
          total: 0,
        };
      }

      if (transaction.type === 'income') {
        byCategory[transaction.category].income += transaction.amount;
      } else {
        byCategory[transaction.category].expense += transaction.amount;
      }
      byCategory[transaction.category].total += 
        transaction.type === 'income' ? transaction.amount : -transaction.amount;
    });

    setStats({ totalIncome, totalExpense, byCategory });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Всего доходов</Text>
          <Text style={[styles.summaryValue, styles.incomeText]}>
            {stats.totalIncome} ₽
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Всего расходов</Text>
          <Text style={[styles.summaryValue, styles.expenseText]}>
            {stats.totalExpense} ₽
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Баланс</Text>
          <Text style={[
            styles.summaryValue,
            { color: (stats.totalIncome - stats.totalExpense) >= 0 ? '#2ecc71' : '#e74c3c' }
          ]}>
            {stats.totalIncome - stats.totalExpense} ₽
          </Text>
        </View>
      </View>

      <View style={styles.categoriesContainer}>
        <Text style={styles.sectionTitle}>По категориям</Text>
        {Object.entries(stats.byCategory).map(([category, data]) => (
          <View key={category} style={styles.categoryItem}>
            <Text style={styles.categoryName}>{category}</Text>
            <View style={styles.categoryStats}>
              {!!data && data.income > 0 && (
                <Text style={styles.incomeText}>+{data.income} ₽</Text>
              )}
              {!!data && data.expense > 0 && (
                <Text style={styles.expenseText}>-{data.expense} ₽</Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  summaryContainer: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 10,
    padding: 20,
    elevation: 2,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  incomeText: {
    color: '#2ecc71',
  },
  expenseText: {
    color: '#e74c3c',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  categoriesContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 10,
    padding: 20,
    elevation: 2,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  categoryStats: {
    alignItems: 'flex-end',
  },
  categoryTotal: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 5,
  },
});

export default StatsScreen;