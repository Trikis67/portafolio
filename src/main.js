/* Punto de entrada: los módulos se evalúan en el mismo orden en que estaban los <script> del HTML. */
import './app/intro.js';
import './app/principal.js';
import './app/hitrun.js';
import './app/titulos.js';
import './app/doom.js';
import './app/paneles.js';
import './app/guardian.js';
import './app/armario.js';
import './app/sonido.js';
import { cargarTaller } from './taller3d/cargar.js';
import './app/prensa.js';
import './app/proyectos.js';
import './app/visor.js';
import './app/bolsillo.js';
import './app/hora.js';

cargarTaller();
