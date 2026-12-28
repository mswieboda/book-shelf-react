import { StatusBar } from 'react-native'
import { Navigation } from './src/Navigation'
import { navigationTheme } from './src/theme'

export default function App() {
  return (
    <>
      <StatusBar barStyle="light-content" />
      <Navigation theme={navigationTheme} />
    </>
  )
}
