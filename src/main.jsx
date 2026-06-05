/* [FILE]: src/main.jsx
   [ROLE]: Punto de Entrada Crítico del Dom de React
   [MODIFIED]: Encapsulamiento del Árbol con el Proveedor Global por [/FRONTEND]
*/
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
);
/* [END OF MODIFICATION]: Inyección perimetral del AuthProvider completada */