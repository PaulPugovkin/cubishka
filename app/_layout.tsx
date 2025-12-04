import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';
import AddTransactionScreen from './screens/AddTransactionScreen';
import HomeScreen from './screens/HomeScreen';
import StatsScreen from './screens/StatsScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
      <Stack.Navigator>
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ title: 'Мои финансы' }}
        />
        <Stack.Screen 
          name="AddTransaction" 
          component={AddTransactionScreen}
          options={{ title: 'Добавить операцию' }}
        />
        <Stack.Screen 
          name="Stats" 
          component={StatsScreen}
          options={{ title: 'Статистика' }}
        />
      </Stack.Navigator>
  );
}