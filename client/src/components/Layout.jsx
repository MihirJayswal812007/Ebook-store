import React from 'react';
import Navbar from './Navbar';
import BackgroundOrbs from './BackgroundOrbs';

const Layout = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col relative selection:bg-primary/30">
            <BackgroundOrbs />
            <Navbar />
            <main className="flex-grow pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
                {children}
            </main>
        </div>
    );
};

export default Layout;
