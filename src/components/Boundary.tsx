import { Component, type ReactNode } from 'react'
export default class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <section className="wrap page">
        <h1>This view couldn’t load.</h1>
        <p>Reload the page to try again.</p>
        <button className="btn primary" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </section>
    ) : (
      this.props.children
    )
  }
}
