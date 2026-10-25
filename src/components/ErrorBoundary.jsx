import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null })
    if (this.props.onReset) {
      this.props.onReset()
    } else {
      window.location.reload()
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl border border-red-200 text-center max-w-md mx-auto my-12 animate-fade-in">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-black text-gray-800 mb-2">Terjadi Kendala Tampilan</h2>
          <p className="text-xs text-gray-600 mb-4 leading-relaxed">
            {this.state.error?.message || 'Gagal memuat komponen dokumen.'}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="inline-flex items-center gap-2 bg-[#1A3B2B] hover:bg-[#2D5A46] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Muat Ulang Halaman</span>
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
