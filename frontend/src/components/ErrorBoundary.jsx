import React, { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false, error: null }
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }
  componentDidCatch(error, info) {
    // noop
  }
  render() {
    if (this.state.hasError) {
      return <div style={{ padding: 16, color: '#b91c1c' }}>Une erreur est survenue dans cette section.</div>
    }
    return this.props.children
  }
}
