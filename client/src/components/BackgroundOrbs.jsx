import React from 'react';

const BackgroundOrbs = () => {
    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/20 blur-[120px]" />
            <div className="absolute top-[20%] right-[-5%] w-[30%] h-[40%] rounded-full bg-purple-600/20 blur-[100px]" />
            <div className="absolute bottom-[-10%] left-[20%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[150px]" />
        </div>
    );
};

export default BackgroundOrbs;
