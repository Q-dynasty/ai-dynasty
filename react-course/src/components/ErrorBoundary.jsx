import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <main className="main">
          <section className="card" role="alert">
            <h1>页面暂时遇到问题</h1>
            <p>请刷新后重试。已保存的学习记录会保留。</p>
            <button
              className="primary-button"
              onClick={() => window.location.reload()}
            >
              刷新页面
            </button>
          </section>
        </main>
      );
    return this.props.children;
  }
}
