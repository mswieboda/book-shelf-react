import * as React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStaticNavigation } from '@react-navigation/native';
import { ShelfScreen } from './screens/ShelfScreen';
import { SearchScreen } from './screens/SearchScreen';

const BottomTabs = createBottomTabNavigator({
  screens: {
    Shelf: ShelfScreen,
    Search: SearchScreen,
  },
});

export const Navigation = createStaticNavigation(BottomTabs);
