/* Proyectos como hojas que caen sobre la mesa (solo computadora, con movimiento).
   GSAP ScrollTrigger ata cada hoja al scroll: entra desde abajo grande y girada, se asienta
   derecha y a escala 1 (así el texto queda nítido, sin transformaciones encima) y, cuando la
   siguiente la tapa, se hunde y entra en sombra. Lenis suaviza la rueda del mouse.
   En celular y con "reducir movimiento" no se carga nada de esto. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function iniciarHojas() {
  const html = document.documentElement;

  /* scroll suave con inercia; los enlaces #ancla también lo usan */
  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: { offset: -80 }, prevent: n => !!n.closest?.('dialog') });
  html.classList.add('suave');
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  /* con el visor abierto la página de atrás no se mueve */
  new MutationObserver(() => (document.querySelector('dialog[open]') ? lenis.stop() : lenis.start()))
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const hojas = gsap.utils.toArray('#proyectos .proy[data-papel]');
    html.classList.add('pila-gsap');
    const giro = [-7, 6, -5, 6.5, -6];

    hojas.forEach((h, i) => {
      const media = h.querySelector('.proy-media'), img = h.querySelector('.proy-media :is(img,video)');
      const txt = h.querySelectorAll('.proy-txt > *'), tapa = h.querySelector('.proy-tapa');

      /* 1 · llegada: de abajo, girada y algo más grande, hasta quedar derecha en su sitio */
      if (i > 0) {
        gsap.fromTo(h, { rotation: giro[i], scale: 1.12, yPercent: 8 }, {
          rotation: 0, scale: 1, yPercent: 0, ease: 'none',
          scrollTrigger: { trigger: h, start: 'top bottom', end: 'top 30%', scrub: 0.6 },
        });
      }
      /* la captura se acerca mientras la hoja llega (solo transform: barato para el navegador) */
      if (img) gsap.fromTo(img, { scale: 1.3 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: h, start: 'top bottom', end: 'top top', scrub: 0.6 },
      });
      /* el texto entra en una ola corta cuando la hoja ya casi aterrizó (una vez) */
      gsap.from(txt, {
        y: 34, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: { each: 0.06, ease: 'power1.in' },
        scrollTrigger: { trigger: h, start: 'top 45%', toggleActions: 'play none none none' },
      });

      /* al aterrizar suena un roce de papel (solo bajando, una vez por paso) */
      if (i > 0) ScrollTrigger.create({ trigger: h, start: 'top 32%', onEnter: () => window.SONIDO?.tocar('hoja') });

      /* hoja tapada del todo (ya hay dos encima): se deja de dibujar y su video se pausa */
      const tapadora = hojas[i + 2];
      if (tapadora) ScrollTrigger.create({
        trigger: tapadora, start: 'top 30%',
        onToggle: st => { h.classList.toggle('oculta', st.isActive || st.progress === 1); h.querySelector('video')?.[st.isActive ? 'pause' : 'play']?.()?.catch?.(() => {}); },
        end: () => '+=' + 1e6,
      });

      /* 2 · tapada: la siguiente la cubre, ella se hunde hacia atrás y se oscurece */
      const sig = hojas[i + 1];
      if (sig) {
        gsap.to(h, {
          scale: 0.9, rotation: i % 2 ? 1.5 : -1.5, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: sig, start: 'top bottom', end: 'top 30%', scrub: 0.6 },
        });
        if (tapa) gsap.fromTo(tapa, { opacity: 0 }, {
          opacity: 0.62, ease: 'none',
          scrollTrigger: { trigger: sig, start: 'top bottom', end: 'top 30%', scrub: 0.6 },
        });
      }
    });

    return () => html.classList.remove('pila-gsap');
  });

  /* las fuentes y las imágenes cambian alturas: recalcular cuando todo cargó */
  addEventListener('load', () => ScrollTrigger.refresh());
}
