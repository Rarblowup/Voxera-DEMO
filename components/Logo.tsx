import React from 'react';

const Logo = ({ className }: { className?: string }) => (
    <svg 
        className={className}
        viewBox="0 0 200 30" 
        xmlns="http://www.w3.org/2000/svg"
        style={{ fontFamily: `'Major Mono Display', monospace`, letterSpacing: '0.1em' }}
    >
        <defs>
            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style={{ stopColor: 'rgb(229, 229, 229)', stopOpacity: 1 }} />
                <stop offset="100%" style={{ stopColor: 'rgb(163, 163, 163)', stopOpacity: 1 }} />
            </linearGradient>
        </defs>
        <text
            x="50%"
            y="50%"
            dominantBaseline="middle"
            textAnchor="middle"
            fontSize="28"
            fill="url(#logoGradient)"
            letterSpacing="4"
        >
            VOXERA
        </text>
    </svg>
);

export default Logo;
