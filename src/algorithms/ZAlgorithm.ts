const performance = globalThis.performance;

function zFunction(s: string) {
  const n = s.length;
  const z = new Array(n).fill(0);
  let l = 0, r = 0;

  for (let i = 1; i < n; i++) {
    if (i < r) z[i] = Math.min(r - i, z[i - l]);
    while (i + z[i] < n && s[z[i]] === s[i + z[i]]) z[i]++;
    if (i + z[i] > r) {
      l = i;
      r = i + z[i];
    }
  }
  return z;
}

export async function buscarPatronTexto(patron: string, texto: string) {
  try {
    const combinado = patron + "$" + texto;

    const inicio = performance.now();
    const z = zFunction(combinado);
    const fin = performance.now();

    const posiciones: number[] = [];
    const m = patron.length;

    for (let i = 0; i < z.length; i++) {
      if (z[i] === m) {
        const posReal = i - (m + 1);
        if (posReal >= 0) posiciones.push(posReal);
      }
    }

    const resultados = posiciones.map((p) => ({
      posicion: p,
      fragmento: texto.substring(p, p + 50),
    }));

    return {
      encontrado: resultados.length > 0,
      totalCoincidencias: resultados.length,
      resultados: resultados,
      tiempoEjecucionSeg: ((fin - inicio) / 1000).toFixed(6),
    };
  } catch (error) {
    return {
      encontrado: false,
      totalCoincidencias: 0,
      resultados: [],
      tiempoEjecucionSeg: "0.000000",
    };
  }
}
