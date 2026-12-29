/**
 * @format
 */

import React from 'react'
import ReactTestRenderer from 'react-test-renderer'
import App from '../App'

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(() => {
  jest.useRealTimers()
})

test('opens on the Shelf tab', async () => {
  let app!: ReactTestRenderer.ReactTestRenderer

  await ReactTestRenderer.act(async () => {
    app = ReactTestRenderer.create(<App />)
  })

  // The tab navigator updates state from a short timer after it mounts. Run it
  // inside act so it doesn't fire after the test has finished.
  await ReactTestRenderer.act(async () => {
    jest.runOnlyPendingTimers()
  })

  expect(app.root.findByProps({ children: 'My Shelf' })).toBeTruthy()
  expect(app.root.findByProps({ children: 'Search' })).toBeTruthy()

  await ReactTestRenderer.act(async () => {
    app.unmount()
  })
})
