import Header from "../layouts/header/Header";
import { useNavigate } from "react-router-dom";

export default function Main() {
  const navigate = useNavigate();

  const libros = [
    {
      id: 1,
      nombre: "frankenstein",
      imagen: "https://i.etsystatic.com/5175241/r/il/eca3cf/794138123/il_570xN.794138123_mlzy.jpg"
    },
    {
      id: 2,
      nombre: "dracula",
      imagen: "https://m.media-amazon.com/images/I/713-Ct8swgL._AC_UF894,1000_QL80_.jpg"
    },

    {
      id: 3,
      nombre: "berenice",
      imagen: "https://m.media-amazon.com/images/I/613UX4hADCL._AC_UF350,350_QL50_.jpg"
    },

    {
      id: 4,
      nombre: "the castle of otranto",
      imagen: "https://m.media-amazon.com/images/I/91nDQ7AoQPL._UF1000,1000_QL80_.jpg"
    }
  ];

  const irAlLibro = (nombre : string) => {
    navigate(`/book/${nombre}`);
  };


  return (
    <>
      <Header />
      <main style={{ padding: "20px" }}>
        <h1>Selecciona un Libro:</h1>
        <div className="mainBooks">
          {libros.map((libro) => (
            <div className="main_books">
                <img src={libro.imagen} alt="" />
                <p>{libro.nombre}</p>
                <button onClick={() => {irAlLibro(libro.nombre)}}>Ir al libro </button>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
