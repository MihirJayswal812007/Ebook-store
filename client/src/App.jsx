import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Layout from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Page Imports
import Landing from './pages/Landing';
import Browse from './pages/Browse';
import BookDetail from './pages/BookDetail';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Reader from './pages/Reader';

// Error Boundary — shows readable error instead of blank page
class ErrorBoundary extends React.Component {
    constructor(props) { super(props); this.state = { hasError: false, error: null }; }
    static getDerivedStateFromError(error) { return { hasError: true, error }; }
    componentDidCatch(error, info) { console.error('ErrorBoundary caught:', error, info); }
    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '2rem', color: 'white', background: '#0a0a1a', minHeight: '100vh' }}>
                    <h2 style={{ color: '#f87171' }}>⚠ Something went wrong</h2>
                    <pre style={{ marginTop: '1rem', fontSize: '0.8rem', color: '#9ca3af', whiteSpace: 'pre-wrap' }}>
                        {this.state.error?.message}
                    </pre>
                    <button onClick={() => this.setState({ hasError: false, error: null })}
                        style={{ marginTop: '1rem', padding: '0.5rem 1.5rem', background: '#6366f1', border: 'none', borderRadius: '0.5rem', color: 'white', cursor: 'pointer' }}>
                        Try Again
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

// Route wrapper without cross-page transition (each page owns its own animation)
const AnimatedRoutes = () => {
    const location = useLocation();
    return (
        <Routes location={location}>
            <Route path="/" element={<Landing />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/book/:id" element={<BookDetail />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/cart" element={<Cart />} />
        </Routes>
    );
};

function App() {
    return (
        <ErrorBoundary>
            <AuthProvider>
                <CartProvider>
                    <Router>
                        {/* Reader is full-screen, rendered OUTSIDE Layout */}
                        <Routes>
                            <Route path="/read/:id" element={<Reader />} />
                            <Route path="/*" element={
                                <Layout>
                                    <AnimatedRoutes />
                                </Layout>
                            } />
                        </Routes>
                    </Router>
                </CartProvider>
            </AuthProvider>
        </ErrorBoundary>
    );
}

export default App;
