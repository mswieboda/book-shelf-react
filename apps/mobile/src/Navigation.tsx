import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createStaticNavigation } from '@react-navigation/native'
import { ShelfScreen } from './screens/ShelfScreen'
import { SearchScreen } from './screens/SearchScreen'
import { colors } from './theme'

const BottomTabs = createBottomTabNavigator({
  screenOptions: {
    headerTitleAlign: 'center',
    headerShadowVisible: false,
    // Text-only pills, like the web header's nav buttons.
    tabBarIconStyle: { display: 'none' },
    tabBarLabelPosition: 'beside-icon',
    tabBarLabelStyle: {
      fontSize: 14,
      fontWeight: '500',
      marginStart: 0,
      marginEnd: 0,
    },
    tabBarItemStyle: {
      borderRadius: 6,
      marginHorizontal: 4,
      overflow: 'hidden',
    },
    tabBarActiveTintColor: colors.onAccentActive,
    tabBarActiveBackgroundColor: colors.accentActive,
    tabBarInactiveTintColor: colors.accent,
  },
  screens: {
    Shelf: {
      screen: ShelfScreen,
      options: { title: 'My Shelf' },
    },
    Search: SearchScreen,
  },
})

type BottomTabsType = typeof BottomTabs

declare module '@react-navigation/core' {
  interface RootNavigator extends BottomTabsType {}
}

export const Navigation = createStaticNavigation(BottomTabs)
