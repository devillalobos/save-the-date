'use client';
import { useEffect, useState } from 'react';

// Devuelve un elemento de la lista que va cambiando solo (para placeholders). El primero es fijo, así el HTML del servidor y del cliente coinciden.
export function useRotar<T>(lista: readonly T[], ms = 3200, activo = true): T {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!activo || lista.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % lista.length), ms);
    return () => clearInterval(id);
  }, [lista, ms, activo]);
  return lista[i % lista.length];
}
