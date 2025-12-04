import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NavigationHelpers, ParamListBase } from '@react-navigation/native';
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { OperationType } from '../config/types/types';

interface AddTransactionScreenProps {
    navigation: NavigationHelpers<ParamListBase, {}>
    route: any
}

const AddTransactionScreen = (props: AddTransactionScreenProps) => {
    const {
        route,
        navigation
    } = props
    const { type } = route.params;
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [note, setNote] = useState('');
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const categories: Record<OperationType, string[]> = {
        income: ['Зарплата', 'Фриланс', 'Инвестиции', 'Подарок', 'Другое'],
        expense: ['Еда', 'Транспорт', 'Жилье', 'Развлечения', 'Здоровье', 'Одежда', 'Другое'],
    };

    const saveTransaction = async () => {
        if (!amount || !category) {
            Alert.alert('Ошибка', 'Заполните сумму и категорию');
            return;
        }

        const newTransaction = {
            id: Date.now().toString(),
            type,
            amount: parseFloat(amount),
            category,
            note,
            date: date.toISOString(),
        };

        try {
            const saved = await AsyncStorage.getItem('transactions');
            const transactions = saved ? JSON.parse(saved) : [];
            transactions.push(newTransaction);
            await AsyncStorage.setItem('transactions', JSON.stringify(transactions));
            navigation.goBack();
        } catch (error) {
            console.error(error);
            Alert.alert('Ошибка', 'Не удалось сохранить операцию');
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.typeIndicator}>
                <Text style={[
                    styles.typeText,
                    { color: type === 'income' ? '#2ecc71' : '#e74c3c' }
                ]}>
                    {type === 'income' ? 'ДОХОД' : 'РАСХОД'}
                </Text>
            </View>

            <View style={styles.form}>
                <Text style={styles.label}>Сумма *</Text>
                <TextInput
                    style={styles.input}
                    value={amount}
                    onChangeText={setAmount}
                    placeholder="0"
                    keyboardType="numeric"
                    autoFocus
                />

                <Text style={styles.label}>Категория *</Text>
                <View style={styles.categoriesContainer}>
                    {categories[type as OperationType]
                        .map((cat) => (
                            <TouchableOpacity
                                key={cat}
                                style={[
                                    styles.categoryButton,
                                    category === cat && styles.categoryButtonSelected
                                ]}
                                onPress={() => setCategory(cat)}
                            >
                                <Text style={[
                                    styles.categoryText,
                                    category === cat && styles.categoryTextSelected
                                ]}>
                                    {cat}
                                </Text>
                            </TouchableOpacity>
                        ))}
                </View>

                <Text style={styles.label}>Дата</Text>
                <TouchableOpacity
                    style={styles.dateButton}
                    onPress={() => setShowDatePicker(true)}
                >
                    <Text style={styles.dateText}>
                        {date.toLocaleDateString('ru-RU')}
                    </Text>
                </TouchableOpacity>

                {showDatePicker && (
                    <DateTimePicker
                        value={date}
                        mode="date"
                        display="default"
                        onChange={(event, selectedDate) => {
                            setShowDatePicker(false);
                            if (selectedDate) {
                                setDate(selectedDate);
                            }
                        }}
                    />
                )}

                <Text style={styles.label}>Примечание</Text>
                <TextInput
                    style={[styles.input, styles.multilineInput]}
                    value={note}
                    onChangeText={setNote}
                    placeholder="Описание операции"
                    multiline
                    numberOfLines={3}
                />

                <TouchableOpacity
                    style={[
                        styles.saveButton,
                        { backgroundColor: type === 'income' ? '#2ecc71' : '#e74c3c' }
                    ]}
                    onPress={saveTransaction}
                >
                    <Text style={styles.saveButtonText}>Сохранить</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    typeIndicator: {
        backgroundColor: '#fff',
        padding: 15,
        alignItems: 'center',
        elevation: 2,
    },
    typeText: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    form: {
        padding: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
        marginTop: 15,
    },
    input: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        fontSize: 18,
        elevation: 1,
    },
    multilineInput: {
        height: 100,
        textAlignVertical: 'top',
    },
    categoriesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -5,
    },
    categoryButton: {
        backgroundColor: '#fff',
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 20,
        margin: 5,
        elevation: 1,
    },
    categoryButtonSelected: {
        backgroundColor: '#3498db',
    },
    categoryText: {
        color: '#333',
    },
    categoryTextSelected: {
        color: '#fff',
        fontWeight: 'bold',
    },
    dateButton: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        elevation: 1,
    },
    dateText: {
        fontSize: 16,
        color: '#333',
    },
    saveButton: {
        padding: 18,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 30,
        elevation: 2,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default AddTransactionScreen;