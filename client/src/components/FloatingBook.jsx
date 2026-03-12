import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, useTexture } from '@react-three/drei';

const FloatingBook = () => {
    const meshRef = useRef();

    useFrame((state) => {
        if (!meshRef.current) return;
        const t = state.clock.getElapsedTime();
        // Floating motion
        meshRef.current.position.y = Math.sin(t * 1.5) * 0.2;
        // Rotation motion
        meshRef.current.rotation.y = Math.sin(t / 2) * 0.3;
        meshRef.current.rotation.x = Math.cos(t / 2) * 0.1;
    });

    return (
        <group ref={meshRef}>
            {/* Book Cover / Box */}
            <mesh castShadow receiveShadow>
                <boxGeometry args={[3, 4, 0.5]} />
                <meshStandardMaterial color="#2d1b69" roughness={0.4} metalness={0.1} />
            </mesh>

            {/* Golden Edge Detailing */}
            <mesh position={[1.51, 0, 0]}>
                <boxGeometry args={[0.02, 3.8, 0.45]} />
                <meshStandardMaterial color="#d4af37" roughness={0.3} metalness={0.8} />
            </mesh>

            {/* Glow effect behind the book */}
            <mesh position={[0, 0, -1]} scale={[1.2, 1.2, 1]}>
                <planeGeometry args={[4, 5]} />
                <meshBasicMaterial color="#8b5cf6" transparent opacity={0.15} />
            </mesh>
        </group>
    );
};

export default FloatingBook;
