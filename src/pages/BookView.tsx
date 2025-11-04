import { useState, useEffect, useRef, use } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../layouts/header/Header";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faXmark } from "@fortawesome/free-solid-svg-icons";
import { buscarPatronTexto } from "../algorithms/ZAlgorithm";
import { Trie } from "../algorithms/Trie";

export default function BookView() {
  const [contenido, setContenido] = useState("");
  const [contenidoMarcado, setContenidoMarcado] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [ocurrencia, setOcurrencia] = useState("");
  const [coincidencias, setCoincidencias] = useState<any>([]);
  const [sugerencias, setSugerencia] = useState<[string, number][]>([]);
  const [tiempo, setTiempo] = useState(0)
  const { nombre } = useParams();
  const navigate = useNavigate();

  const trieRef = useRef(new Trie());
  const trieLoadedRef = useRef(false);

  const textoLimpio = contenido
    .toLowerCase()
    .replace(/[^a-záéíóúüñ\s]/gi, "")
    .trim();

  function showResult() {
    const bar = document.querySelector(".search_result");
    bar?.classList.add("visible");
  }

  function insertText() {
    if (!textoLimpio || trieLoadedRef.current) return;
    trieRef.current.insert_text(textoLimpio);
    trieLoadedRef.current = true;
  }

  function showBook(nombre?: string) {
    if (!nombre) {
      setError("No se proporcionó nombre del libro");
      setLoading(false);
      return;
    }

    fetch(`/${nombre}.txt`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((t) => {
        setContenido(t);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }

  function resaltarCoincidencias(texto: string, palabra: string) {
    if (!palabra) return texto;
    const regex = new RegExp(`(${palabra})`, "gi");
    let count = 0;
    return texto.replace(regex, (match) => {
      count++;
      const id = `match-${count}`;
      return `<mark id="${id}" class="match">${match}</mark>`;
    });
  }

  function autocomplete(prefix: string) {
    if (!prefix) {
      setSugerencia([]);
      return;
    }

    const salida = trieRef.current.autocomplete(prefix);

    let resultsArray: [string, number][] = [];

    if (Array.isArray(salida)) {
      resultsArray = salida as [string, number][];
    } else if (salida && Array.isArray((salida as any).results)) {
      resultsArray = (salida as any).results as [string, number][];
    }

    setTiempo(salida.tiempo);

    setSugerencia(resultsArray.slice(0, 5));
  }

  useEffect(() => {
    showBook(nombre);
  }, [nombre]);

  useEffect(() => {
    if (contenido) {
      insertText();
    }
  }, [contenido]);

  useEffect(() => {
    if (coincidencias) {
      showResult();
    }
  }, [coincidencias]);

  if (loading) return <p>Cargando...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

  return (
    <>
      <Header />
      <FontAwesomeIcon
        icon={faArrowLeft}
        className="return"
        onClick={() => navigate("/")}
      />
      <div className="contenido_container">
        <h1>Libro de {nombre}</h1>

        <div className="search_div">
          <div className="input_div">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const ocurrenciaInput = document.getElementById("ocurrencia") as HTMLInputElement;
                const ocurrenciaValue = ocurrenciaInput.value
                  .toLowerCase()
                  .trim();

                if (!ocurrenciaValue) {
                  alert("Por favor llena el campo");
                  return;
                }

                const response = await buscarPatronTexto(ocurrenciaValue,textoLimpio);
                setCoincidencias(response);
                const textoMarcado = resaltarCoincidencias(contenido, ocurrenciaValue);
                setContenidoMarcado(textoMarcado);
              }}
            >
              <input
                id="ocurrencia"
                type="text"
                placeholder="Buscar palabras..."
                onChange={(e) => {
                  const valor = e.target.value.toLowerCase();
                  setOcurrencia(valor);
                  autocomplete(valor);
                }}
              />
              <button type="submit">Buscar</button>
            </form>

            {sugerencias.length > 0 && (
              <div className="sugerencias">
                <p>Encontrado en {tiempo} segundos</p>
                <p>Sugerencias...</p>
                {sugerencias.map(([palabra, frecuencia], index) => (
                  <div key={index} className="sugerencias_container" onClick={async () => {


                    const response = await buscarPatronTexto(palabra,textoLimpio);
                    setCoincidencias(response);
                    const textoMarcado = resaltarCoincidencias(contenido,palabra);
                    setContenidoMarcado(textoMarcado);
                    setOcurrencia(palabra)

                  }}>
                    <p>{palabra}</p>
                    <span>{frecuencia}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <pre
            className="contenido"
            dangerouslySetInnerHTML={{
              __html: contenidoMarcado || contenido,
            }}
          ></pre>
        </div>
      </div>

      <div className="search_result">
        <FontAwesomeIcon
          onClick={() =>
            document.querySelector(".search_result")?.classList.remove("visible")
          }
          icon={faXmark}
          style={{ color: "#fff", fontSize: "18px", cursor: "pointer" }}
        />
        <h2>Resultados para {ocurrencia}</h2>

        {coincidencias ? (
          <div>
            <p
              style={{
                color: "#fff",
                textAlign: "center",
                marginBottom: "10px",
              }}
            >
              Encontrado en: {coincidencias.tiempoEjecucionSeg} segundos
            </p>
            <p style={{ color: "#fff", textAlign: "center" }}>
              Coincidencias: {coincidencias.totalCoincidencias}
            </p>
          </div>
        ) : (
          ""
        )}

        {coincidencias && coincidencias.resultados
          ? coincidencias.resultados.map((resultado: any, index: number) => (
            <a
              key={index}
              onClick={() =>
              document.getElementById(`match-${index + 1}`)?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
            >
              <div className="search_result_container">
                <p style={{ whiteSpace: "pre-line" }}>
                  ...{resultado.fragmento}...
                </p>
                <p>Encontrado en posición: {resultado.posicion}</p>
              </div>
            </a>
          ))
          : ""}
      </div>
    </>
  );
}
