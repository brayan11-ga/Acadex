// src/contexts/ThemeContext.tsx
import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { ThemeContext } from "./useTheme";

// Misma clave y formato que usa el script de index.html y el resto de la app.
const THEME_STORAGE_KEY = 'acadex_dark_mode';

// Sin valor, con localStorage no disponible o con un valor inválido: oscuro.
const readInitialDarkMode = () => {
    try {
        const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === null) return true;
        return JSON.parse(savedTheme) !== false;
    } catch {
        return true;
    }
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    // Inicializamos con la misma lógica que el script anti-parpadeo.
    const [isDarkMode, setIsDarkMode] = useState(readInitialDarkMode);

    const toggleTheme = () => {
        setIsDarkMode((prev: boolean) => {
            const nextMode = !prev;
            try {
                localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(nextMode));
            } catch {
                // Si localStorage falla, el cambio de tema sigue funcionando en memoria.
            }
            return nextMode;
        });
    };

    useEffect(() => {
        document.documentElement.classList.toggle('light-mode', !isDarkMode);
    }, [isDarkMode]);

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};
